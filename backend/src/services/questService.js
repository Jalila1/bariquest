import db from '../db/database.js';
import { questRepository } from '../repositories/questRepository.js';
import { userRepository } from '../repositories/userRepository.js';

function normalizeQuestions(row) {
  let parsed = [];
  if (row.questions_json) {
    try {
      parsed = JSON.parse(row.questions_json);
    } catch {
      parsed = [];
    }
  }
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed.map((item, idx) => ({
      id: idx,
      question: item.question,
      options: Array.isArray(item.options) ? item.options : [],
      correct_option_index: Number(item.correct_option_index ?? 0),
      points: Number(item.points ?? Math.round((row.points || 100) / parsed.length))
    }));
  }

  let fallbackOptions = [];
  try {
    fallbackOptions = JSON.parse(row.options_json || '[]');
  } catch {
    fallbackOptions = [];
  }

  return [
    {
      id: 0,
      question: row.question,
      options: fallbackOptions,
      correct_option_index: Number(row.correct_option_index ?? 0),
      points: Number(row.points || 100)
    }
  ];
}

export const questService = {
  getAllQuests(lang = 'en') {
    const rows = questRepository.findAllWithPoi(lang);
    return rows.map(({ options_json, correct_option_index, questions_json, ...rest }) => {
      const questions = normalizeQuestions({
        ...rest,
        options_json,
        correct_option_index,
        questions_json
      });
      return {
        ...rest,
        options: questions[0]?.options || [],
        questions
      };
    });
  },

  startQuest({ userId, questId }) {
    const quest = questRepository.findById(questId);
    if (!quest) {
      throw Object.assign(new Error('Quest not found'), { status: 404 });
    }
    return questRepository.startQuest(userId, questId);
  },

  completeQuest({
    userId,
    questId,
    selectedOptionIndex,
    questionIndex = 0,
    earnedPointsOverride = null,
    completedAt = null,
    lang = 'en'
  }) {
    const quest = questRepository.findById(questId, lang);
    if (!quest) {
      throw Object.assign(new Error('Quest not found'), { status: 404 });
    }

    const questions = normalizeQuestions(quest);
    const qIdx = Number(questionIndex);
    const activeQ = questions[qIdx] || questions[0];

    if (typeof selectedOptionIndex !== 'number') {
      throw Object.assign(new Error('selectedOptionIndex must be a number'), { status: 400 });
    }

    const isCorrect = selectedOptionIndex === activeQ.correct_option_index;
    const rewardPoints =
      typeof earnedPointsOverride === 'number' ? earnedPointsOverride : (activeQ.points || 25);

    if (!isCorrect) {
      const correctIndices = questRepository.getCorrectQuestionIndices(userId, questId);
      const user = userRepository.findById(userId);
      return {
        correct: false,
        alreadyAnsweredCorrectly: false,
        pointsEarned: 0,
        totalPoints: user.total_points,
        correctQuestionIndices: correctIndices,
        questCorrectCount: correctIndices.length,
        questTotalQuestions: questions.length,
        questCompleted: correctIndices.length >= questions.length,
        allQuestsCompleted:
          questRepository.countCompletedQuests(userId) >= questRepository.countAllQuests(),
        newBadges: [],
        message: 'Incorrect answer. Try again!'
      };
    }

    const runCompletion = db.transaction(() => {
      const existingQ = questRepository.findQuestionProgress(userId, questId, qIdx);

      // Already answered this specific question correctly before
      if (existingQ && existingQ.is_correct === 1) {
        const correctIndices = questRepository.getCorrectQuestionIndices(userId, questId);
        const user = userRepository.findById(userId);
        return {
          correct: true,
          alreadyAnsweredCorrectly: true,
          pointsEarned: 0,
          totalPoints: user.total_points,
          correctQuestionIndices: correctIndices,
          questCorrectCount: correctIndices.length,
          questTotalQuestions: questions.length,
          questCompleted: correctIndices.length >= questions.length,
          allQuestsCompleted:
            questRepository.countCompletedQuests(userId) >= questRepository.countAllQuests(),
          newBadges: [],
          message: 'Question already answered correctly!'
        };
      }

      // First time answering this question correctly
      questRepository.recordQuestionCorrect(userId, questId, qIdx);

      const updatedUser = userRepository.addPoints(userId, rewardPoints);
      const correctIndices = questRepository.getCorrectQuestionIndices(userId, questId);
      const questCompleted = correctIndices.length >= questions.length;

      if (questCompleted) {
        questRepository.recordCompletion({
          userId,
          questId,
          scoreEarned: questions.reduce((sum, q) => sum + (q.points || 0), 0),
          completedAt
        });
      }

      const newBadges = userRepository.awardEligibleBadges(userId, updatedUser.total_points, lang);
      const allQuestsCompleted =
        questRepository.countCompletedQuests(userId) >= questRepository.countAllQuests();

      return {
        correct: true,
        alreadyAnsweredCorrectly: false,
        pointsEarned: rewardPoints,
        totalPoints: updatedUser.total_points,
        correctQuestionIndices: correctIndices,
        questCorrectCount: correctIndices.length,
        questTotalQuestions: questions.length,
        questCompleted,
        allQuestsCompleted,
        newBadges,
        message: questCompleted ? 'Quest completed!' : 'Correct! Keep going!'
      };
    });

    return runCompletion();
  },

  syncOfflineActions(userId, actions, lang = 'en') {
    if (!Array.isArray(actions)) {
      throw Object.assign(new Error('actions must be an array'), { status: 400 });
    }

    const results = [];
    for (const action of actions) {
      if (action.type === 'START_QUEST') {
        try {
          const progress = this.startQuest({ userId, questId: Number(action.questId) });
          results.push({
            clientActionId: action.id ?? null,
            questId: action.questId,
            status: 'synced',
            progress
          });
        } catch (err) {
          results.push({
            clientActionId: action.id ?? null,
            questId: action.questId,
            status: 'error',
            error: err.message
          });
        }
      } else if (action.type === 'COMPLETE_QUEST') {
        try {
          const outcome = this.completeQuest({
            userId,
            questId: Number(action.questId),
            selectedOptionIndex: Number(action.selectedOptionIndex),
            questionIndex: Number(action.questionIndex ?? 0),
            earnedPointsOverride:
              typeof action.earnedPointsOverride === 'number'
                ? action.earnedPointsOverride
                : typeof action.earnedPoints === 'number'
                  ? action.earnedPoints
                  : null,
            completedAt: action.timestamp || null,
            lang
          });
          results.push({
            clientActionId: action.id ?? null,
            questId: action.questId,
            status: 'synced',
            ...outcome
          });
        } catch (err) {
          results.push({
            clientActionId: action.id ?? null,
            questId: action.questId,
            status: 'error',
            error: err.message
          });
        }
      }
    }

    const profile = {
      user: userRepository.findById(userId),
      progress: questRepository.getUserProgress(userId),
      badges: userRepository.getBadges(userId, lang)
    };

    return { results, profile };
  }
};