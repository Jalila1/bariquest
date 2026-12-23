import db from '../db/database.js';
import { getTranslationMap, getSingleTranslation } from './translationHelper.js';

export const questRepository = {findQuestionProgress(userId, questId, questionIndex) {
    return db
      .prepare(`
        SELECT * FROM user_question_progress
        WHERE user_id = ? AND quest_id = ? AND question_index = ?
      `)
      .get(userId, questId, questionIndex);
  },

  recordQuestionCorrect(userId, questId, questionIndex) {
    db.prepare(`
      INSERT INTO user_question_progress (user_id, quest_id, question_index, is_correct)
      VALUES (?, ?, ?, 1)
      ON CONFLICT(user_id, quest_id, question_index) DO UPDATE SET
        is_correct = 1,
        answered_at = CURRENT_TIMESTAMP
    `).run(userId, questId, questionIndex);
  },

  getCorrectQuestionIndices(userId, questId) {
    return db
      .prepare(`
        SELECT question_index FROM user_question_progress
        WHERE user_id = ? AND quest_id = ? AND is_correct = 1
        ORDER BY question_index ASC
      `)
      .all(userId, questId)
      .map((r) => r.question_index);
  },

  countAllQuests() {
    return db.prepare('SELECT COUNT(*) AS count FROM quests').get().count;
  },

  countCompletedQuests(userId) {
    return db
      .prepare(`
        SELECT COUNT(*) AS count FROM user_progress
        WHERE user_id = ? AND status = 'completed'
      `)
      .get(userId).count;
  },
  findAllWithPoi(lang = 'en') {
    const rows = db
      .prepare(`
        SELECT q.*, p.name AS poi_name, p.latitude, p.longitude, p.unlock_radius_meters
        FROM quests q
        JOIN pois p ON q.poi_id = p.id
      `)
      
      .all();

    const questTranslations = getTranslationMap('quest', lang);
    const poiTranslations = getTranslationMap('poi', lang);

    return rows.map((row) => {
      const qOverride = questTranslations.get(row.id);
      const pOverride = poiTranslations.get(row.poi_id);
      return {
        ...row,
        ...(qOverride || {}),
        poi_name: pOverride?.name || row.poi_name,
        lang: qOverride ? lang : 'en'
      };
    });
  },

  findById(id, lang = 'en') {
    const quest = db.prepare('SELECT * FROM quests WHERE id = ?').get(id);
    if (!quest) return null;
    const override = getSingleTranslation('quest', quest.id, lang);
    return override ? { ...quest, ...override, lang } : { ...quest, lang: 'en' };
  },

  findUserCompletion(userId, questId) {
    return db
      .prepare(`
        SELECT * FROM user_progress
        WHERE user_id = ? AND quest_id = ? AND status = 'completed'
      `)
      .get(userId, questId);
  },

  startQuest(userId, questId) {
    db.prepare(`
      INSERT INTO user_progress (user_id, quest_id, status, score_earned)
      VALUES (?, ?, 'in_progress', 0)
      ON CONFLICT(user_id, quest_id) DO NOTHING
    `).run(userId, questId);

    return db
      .prepare(`
        SELECT up.quest_id, up.status, up.score_earned, up.completed_at, q.title
        FROM user_progress up
        JOIN quests q ON up.quest_id = q.id
        WHERE up.user_id = ? AND up.quest_id = ?
      `)
      .get(userId, questId);
  },

  getUserProgress(userId) {
    const quests = db
      .prepare('SELECT id, title, points, questions_json FROM quests')
      .all();

    const upRows = db
      .prepare(`
        SELECT quest_id, status, score_earned, completed_at
        FROM user_progress
        WHERE user_id = ?
      `)
      .all(userId);
    const upMap = new Map(upRows.map((r) => [r.quest_id, r]));

    const qRows = db
      .prepare(`
        SELECT quest_id, COUNT(*) AS answered_count
        FROM user_question_progress
        WHERE user_id = ? AND is_correct = 1
        GROUP BY quest_id
      `)
      .all(userId);
    const answeredMap = new Map(qRows.map((r) => [r.quest_id, Number(r.answered_count)]));

    return quests.map((q) => {
      let totalQuestions = 1;
      try {
        const parsed = JSON.parse(q.questions_json || '[]');
        if (Array.isArray(parsed) && parsed.length > 0) {
          totalQuestions = parsed.length;
        }
      } catch {
        totalQuestions = 1;
      }

      const up = upMap.get(q.id);
      const answeredCount = answeredMap.get(q.id) || 0;
      const isCompleted = answeredCount >= totalQuestions || up?.status === 'completed';

      return {
        quest_id: q.id,
        title: q.title,
        answered_count: isCompleted ? Math.max(answeredCount, totalQuestions) : answeredCount,
        total_questions: totalQuestions,
        status: isCompleted ? 'completed' : answeredCount > 0 ? 'in_progress' : 'not_started',
        score_earned: up?.score_earned ?? 0,
        points_earned: up?.score_earned ?? 0,
        completed_at: up?.completed_at ?? null
      };
    });
  },

  recordCompletion({ userId, questId, scoreEarned, completedAt }) {
    db.prepare(`
      INSERT INTO user_progress (user_id, quest_id, status, score_earned, completed_at)
      VALUES (?, ?, 'completed', ?, COALESCE(?, CURRENT_TIMESTAMP))
      ON CONFLICT(user_id, quest_id) DO UPDATE SET
        status = 'completed',
        score_earned = excluded.score_earned,
        completed_at = excluded.completed_at
    `).run(userId, questId, scoreEarned, completedAt || null);
  }
};
