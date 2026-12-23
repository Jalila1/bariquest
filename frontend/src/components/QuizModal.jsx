import { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Sparkles,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Award,
  Lightbulb,
  UtensilsCrossed
} from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';
import { api } from '../services/api';

function normalizeQuestions(quest) {
  if (!quest) return [];

  if (Array.isArray(quest.questions) && quest.questions.length > 0) {
    return quest.questions;
  }

  if (typeof quest.questions_json === 'string' && quest.questions_json.trim()) {
    try {
      const parsed = JSON.parse(quest.questions_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // Fall back to single-question fields below
    }
  }

  let fallbackOptions = quest.options;
  if (typeof fallbackOptions === 'string') {
    try {
      fallbackOptions = JSON.parse(fallbackOptions);
    } catch {
      fallbackOptions = [];
    }
  }

  return [
    {
      question: quest.question,
      options: Array.isArray(fallbackOptions) ? fallbackOptions : [],
      correct_option_index: Number(quest.correct_option_index ?? 0),
      points: Number(quest.points ?? 100)
    }
  ];
}

function getOrecchietteHint(questionText, isPastaQuest) {
  if (!isPastaQuest) return null;
  const q = (questionText || '').toLowerCase();
  if (q.includes('shape') || q.includes('mean')) {
    return 'Hint: Think of the Italian word "orecchio" (ear) and the curved little dome in the center.';
  }
  if (q.includes('nonnas') || q.includes('thumb') || q.includes('wooden')) {
    return 'Hint: Watch how hands pull the dough toward you and flip the little cap inside out.';
  }
  if (q.includes('ingredients') || q.includes('dough')) {
    return 'Hint: Pure Apulian pasta keeps it humble—no eggs or butter needed here.';
  }
  if (q.includes('dish') || q.includes('iconic')) {
    return 'Hint: A classic Pugliese green vegetable ("cime di rapa") steals the spotlight.';
  }
  return 'Hint: Picture a sunny lane in Bari Vecchia with wooden pasta boards outside.';
}

function getOrecchietteNonnaNote(questionText, isPastaQuest) {
  if (!isPastaQuest) return null;
  const q = (questionText || '').toLowerCase();
  if (q.includes('shape') || q.includes('mean')) {
    return 'Nonna Note: Each little "ear" has a thin center that cooks tender and a thicker rim that stays pleasantly chewy.';
  }
  if (q.includes('nonnas') || q.includes('thumb') || q.includes('wooden')) {
    return 'Nonna Note: That gentle drag across the wooden board gives orecchiette its rough surface so sauce clings to every bite.';
  }
  if (q.includes('ingredients') || q.includes('dough')) {
    return 'Nonna Note: Semola rimacinata and warm water are all it takes—resting the dough makes shaping much easier.';
  }
  if (q.includes('dish') || q.includes('iconic')) {
    return 'Nonna Note: Many cooks blanch the cime di rapa and cook the orecchiette right in the same water!';
  }
  return null;
}

function shuffleQuestionOptions(questions) {
  return questions.map((q, qIdx) => {
    const rawOptions = Array.isArray(q.options) ? q.options : [];
    const correctOrigIdx = Number(q.correct_option_index ?? 0);
    const indexed = rawOptions.map((label, origIdx) => ({
      label,
      origIdx,
      isCorrect: origIdx === correctOrigIdx
    }));

    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }

    const shuffledCorrectIndex = indexed.findIndex((item) => item.isCorrect);

    return {
      ...q,
      id: q.id ?? qIdx,
      options: indexed.map((item) => item.label),
      optionOrigIndices: indexed.map((item) => item.origIdx),
      correct_option_index: shuffledCorrectIndex >= 0 ? shuffledCorrectIndex : 0
    };
  });
}

function getAuthToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('bariquest_token') ||
    localStorage.getItem('authToken') ||
    ''
  );
}

export default function QuizModal({ quest, poi, onClose, onComplete, onUserSync, voice }) {
  const { t, lang } = useLanguage();
  const rawQuestions = normalizeQuestions(quest);
  const [shuffleNonce, setShuffleNonce] = useState(0);
  const [questions, setQuestions] = useState(() => shuffleQuestionOptions(rawQuestions));
  const isPastaQuest =
    (poi?.name || '').toLowerCase().includes('orecchiette') ||
    (quest?.title || '').toLowerCase().includes('orecchiette') ||
    (quest?.title || '').toLowerCase().includes('pasta');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [questionResults, setQuestionResults] = useState({});
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finalResult, setFinalResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setQuestions(shuffleQuestionOptions(normalizeQuestions(quest)));
    setCurrentIndex(0);
    setAnswers({});
    setQuestionResults({});
    setShowHint(false);
    setSubmitting(false);
    setFinalResult(null);
    setError('');
  }, [quest?.id, shuffleNonce]);

  if (!quest || questions.length === 0) return null;

  const activeQuestion = questions[currentIndex] || questions[0];
  const selectedOption = answers[currentIndex];
  const hasAnsweredCurrent = selectedOption !== undefined;
  const isCorrectCurrent =
    hasAnsweredCurrent && Number(selectedOption) === Number(activeQuestion.correct_option_index);

  const totalQuestions = questions.length;
  const isLastQuestion = currentIndex === totalQuestions - 1;
  const allAnswered = questions.every((_, idx) => answers[idx] !== undefined);
  const hintText = getOrecchietteHint(activeQuestion.question, isPastaQuest);
  const nonnaNote = getOrecchietteNonnaNote(activeQuestion.question, isPastaQuest);

  const submitQuestionToBackend = async (qIdx, shuffledOptionIdx) => {
    const q = questions[qIdx];
    const origOptionIndex = Array.isArray(q?.optionOrigIndices)
      ? q.optionOrigIndices[shuffledOptionIdx]
      : shuffledOptionIdx;
    const token = getAuthToken();

    if (!token || !quest?.id) return null;

    const result = await api.completeQuest(
      Number(quest.id),
      Number(origOptionIndex),
      token,
      lang || 'en',
      Number(qIdx),
      null
    );

    setQuestionResults((prev) => ({ ...prev, [qIdx]: result }));
    if (typeof result?.totalPoints === 'number') {
      onUserSync?.({ total_points: result.totalPoints, allQuestsCompleted: result.allQuestsCompleted });
    }
    return result;
  };

  const handleSelectOption = async (idx) => {
    if (finalResult || submitting) return;
    setError('');
    setAnswers((prev) => ({ ...prev, [currentIndex]: idx }));

    try {
      await submitQuestionToBackend(currentIndex, idx);
    } catch (err) {
      setError(err?.message || 'Could not save answer to server.');
    }
  };

  const handleGoToQuestion = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= totalQuestions || submitting) return;
    setError('');
    setShowHint(false);
    setCurrentIndex(nextIdx);
  };

  const handleFinishQuiz = async () => {
    if (finalResult) {
      onClose?.();
      return;
    }

    if (!allAnswered) {
      const missingIdx = questions.findIndex((_, idx) => answers[idx] === undefined);
      if (missingIdx !== -1) {
        setCurrentIndex(missingIdx);
      }
      setError(t('selectAnswerFirst') || 'Please answer every question before finishing.');
      return;
    }

    setSubmitting(true);
    setError('');

    const totalPoints =
      questions.reduce((sum, q) => sum + Number(q.points ?? 0), 0) ||
      Number(quest?.points ?? 100);
    const correctCount = questions.reduce((acc, q, idx) => {
      return acc + (Number(answers[idx]) === Number(q.correct_option_index) ? 1 : 0);
    }, 0);
    const earnedFromBackend = Object.values(questionResults).reduce(
      (sum, r) => sum + Number(r?.pointsEarned ?? 0),
      0
    );
    const latestTotalPoints = Object.values(questionResults).reduce(
      (latest, r) => (typeof r?.totalPoints === 'number' ? r.totalPoints : latest),
      null
    );
    const passed = correctCount > 0;

    const origAnswers = questions.map((q, idx) =>
      Array.isArray(q.optionOrigIndices) ? q.optionOrigIndices[answers[idx]] : answers[idx]
    );

    try {
      const response = await onComplete?.({
        quest,
        poi,
        selectedOption: origAnswers[0] ?? 0,
        answers: origAnswers,
        questionResults,
        correctCount,
        totalQuestions,
        earnedPoints: earnedFromBackend,
        totalPoints: latestTotalPoints,
        passed
      });

      const resolvedEarned =
        typeof response?.pointsEarned === 'number'
          ? response.pointsEarned
          : response?.points_earned ?? earnedFromBackend;

      const resolvedMessage =
        response?.message ||
        (correctCount === totalQuestions
          ? `Perfect score! ${correctCount}/${totalQuestions} correct.`
          : passed
            ? `You answered ${correctCount} of ${totalQuestions} correctly.`
            : `You answered 0 of ${totalQuestions} correctly — review and try again!`);

      setFinalResult({
        correct: response?.correct ?? passed,
        correctCount,
        totalQuestions,
        points_earned: resolvedEarned,
        totalPoints: response?.totalPoints ?? latestTotalPoints,
        allQuestsCompleted: Boolean(response?.allQuestsCompleted),
        message: resolvedMessage
      });
    } catch (err) {
      console.error('Quiz completion error:', err);
      setFinalResult({
        correct: passed,
        correctCount,
        totalQuestions,
        points_earned: earnedFromBackend,
        totalPoints: latestTotalPoints,
        message: err?.message || 'Saved locally.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const theme = isPastaQuest
    ? {
        modalBorder: '2px solid #f59e0b',
        modalBg: 'linear-gradient(180deg, #fffbeb 0%, #ffffff 34%)',
        badgeBg: '#fef3c7',
        badgeColor: '#92400e',
        accent: '#d97706',
        accentSoft: '#fffbeb',
        accentBorder: '#f59e0b'
      }
    : {
        modalBorder: '1px solid #fed7aa',
        modalBg: '#ffffff',
        badgeBg: '#ffedd5',
        badgeColor: '#c2410c',
        accent: '#ea580c',
        accentSoft: '#fff7ed',
        accentBorder: '#fdba74'
      };

  const currentBackendResult = questionResults[currentIndex];

  return (
    <div style={styles.backdrop} role="dialog" aria-modal="true" aria-label={quest.title}>
      <div
        style={{
          ...styles.modal,
          border: theme.modalBorder,
          background: theme.modalBg
        }}
      >
        <div style={styles.header}>
          <div>
            <div style={styles.eyebrowRow}>
              <span
                style={{
                  ...styles.badge,
                  background: theme.badgeBg,
                  color: theme.badgeColor
                }}
              >
                {isPastaQuest ? <UtensilsCrossed size={14} /> : <Sparkles size={14} />}
                <bdi>
                  {isPastaQuest
                    ? 'Nonna’s Pasta Kitchen • Bari Vecchia'
                    : poi?.name || t('questPlaceTag')}
                </bdi>
              </span>
              <span style={styles.pointsPill}>+{quest.points} pts</span>
            </div>
            <h2 style={styles.title}><bdi>{quest.title}</bdi></h2>
            {quest.description && (
              <p style={styles.subtitle}><bdi>{quest.description}</bdi></p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            style={styles.closeBtn}
            aria-label="Close quiz"
          >
            <X size={18} />
          </button>
        </div>

        <div style={styles.stepperRow}>
          <div style={styles.stepPills}>
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[idx] !== undefined;
              const isRight =
                isAnswered && Number(answers[idx]) === Number(q.correct_option_index);

              let pillStyle = styles.stepPillIdle;
              if (isCurrent) {
                pillStyle = {
                  ...styles.stepPillActive,
                  background: theme.accent,
                  borderColor: theme.accent
                };
              } else if (isAnswered) {
                pillStyle = isRight ? styles.stepPillRight : styles.stepPillWrong;
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleGoToQuestion(idx)}
                  style={{ ...styles.stepPill, ...pillStyle }}
                >
                  Q{idx + 1}
                </button>
              );
            })}
          </div>

          <span style={styles.counterText}>
            {currentIndex + 1} / {totalQuestions}
          </span>
        </div>

        <div style={styles.questionCard}>
          <div style={styles.questionTop}>
            <span style={styles.qLabel}>
              {isPastaQuest ? `Pasta Bite ${currentIndex + 1}` : `Question ${currentIndex + 1}`}
            </span>
            <div style={styles.questionTools}>
              {hintText && !hasAnsweredCurrent && !finalResult && (
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  style={styles.hintBtn}
                >
                  <Lightbulb size={14} />
                  {showHint ? 'Hide Hint' : 'Hint'}
                </button>
              )}
              {voice?.speak && (
                <button
                  type="button"
                  onClick={() => voice.speak(activeQuestion.question)}
                  style={styles.listenBtn}
                >
                  <Volume2 size={14} />
                  {t('listenStory') || 'Listen'}
                </button>
              )}
            </div>
          </div>

          <p style={styles.questionText}><bdi>{activeQuestion.question}</bdi></p>

          {showHint && hintText && !hasAnsweredCurrent && !finalResult && (
            <div style={styles.hintBox}>
              <Lightbulb size={15} color="#b45309" />
              <span><bdi>{hintText}</bdi></span>
            </div>
          )}

          <div style={styles.optionsList}>
            {(activeQuestion.options || []).map((option, idx) => {
              const isSelected = Number(selectedOption) === idx;
              const isRightOption = idx === Number(activeQuestion.correct_option_index);

              let optionStyle = styles.optionBtn;
              if (hasAnsweredCurrent) {
                if (isRightOption) {
                  optionStyle = { ...styles.optionBtn, ...styles.optionCorrect };
                } else if (isSelected) {
                  optionStyle = { ...styles.optionBtn, ...styles.optionWrong };
                }
              } else if (isSelected) {
                optionStyle = {
                  ...styles.optionBtn,
                  borderColor: theme.accent,
                  background: theme.accentSoft
                };
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  style={optionStyle}
                >
                  <span style={styles.optionLetter}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span style={styles.optionLabel}><bdi>{option}</bdi></span>
                  {hasAnsweredCurrent && isRightOption && (
                    <CheckCircle2 size={18} color="#16a34a" />
                  )}
                  {hasAnsweredCurrent && isSelected && !isRightOption && (
                    <XCircle size={18} color="#dc2626" />
                  )}
                </button>
              );
            })}
          </div>

          {hasAnsweredCurrent && !finalResult && (
            <div
              style={{
                ...styles.instantFeedback,
                background: isCorrectCurrent ? '#dcfce7' : '#fef3c7',
                color: isCorrectCurrent ? '#166534' : '#92400e'
              }}
            >
              <div>
                <strong>
                  {isCorrectCurrent
                    ? isPastaQuest
                      ? 'Buonissimo! Spot on!'
                      : 'Correct!'
                    : 'Not quite — check the highlighted right answer.'}
                </strong>
                {typeof currentBackendResult?.pointsEarned === 'number' && (
                  <div style={styles.nonnaNoteText}>
                    {currentBackendResult.alreadyAnsweredCorrectly
                      ? 'Already mastered (+0 pts)'
                      : `+${currentBackendResult.pointsEarned} pts saved (Total: ${currentBackendResult.totalPoints})`}
                  </div>
                )}
                {nonnaNote && <div style={styles.nonnaNoteText}><bdi>{nonnaNote}</bdi></div>}
              </div>
            </div>
          )}
        </div>

        {error && <div style={styles.errorBox}><bdi>{error}</bdi></div>}

        {finalResult && (
          <div
            style={{
              ...styles.resultBox,
              background: finalResult.correct ? '#ecfdf5' : '#fffbeb',
              borderColor: finalResult.correct ? '#6ee7b7' : '#fcd34d'
            }}
          >
            <div style={styles.resultHeader}>
              <Award
                size={20}
                color={finalResult.correct ? '#059669' : '#d97706'}
              />
              <strong><bdi>{finalResult.message}</bdi></strong>
            </div>
            <div style={styles.resultMeta}>
              Score: {finalResult.correctCount} / {finalResult.totalQuestions} • Earned:{' '}
              <strong>+{finalResult.points_earned} pts</strong>
              {typeof finalResult.totalPoints === 'number' && (
                <> • Total: <strong>{finalResult.totalPoints} pts</strong></>
              )}
            </div>
          </div>
        )}

        <div style={styles.footer}>
          <button
            type="button"
            onClick={() => handleGoToQuestion(currentIndex - 1)}
            disabled={currentIndex === 0 || submitting}
            style={{
              ...styles.navBtn,
              opacity: currentIndex === 0 || submitting ? 0.45 : 1
            }}
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <div style={styles.rightFooterActions}>
            {!isLastQuestion ? (
              <button
                type="button"
                onClick={() => handleGoToQuestion(currentIndex + 1)}
                disabled={submitting}
                style={{
                  ...styles.primaryBtn,
                  background: theme.accent
                }}
              >
                Next
                <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishQuiz}
                disabled={submitting}
                style={{
                  ...styles.finishBtn,
                  opacity: submitting ? 0.7 : 1
                }}
              >
                {submitting ? 'Saving...' : finalResult ? 'Done' : 'Finish'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    zIndex: 2000
  },
  modal: {
    width: '100%',
    maxWidth: '580px',
    maxHeight: '90vh',
    overflowY: 'auto',
    borderRadius: '24px',
    padding: '22px',
    boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px'
  },
  eyebrowRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '8px'
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '0.78rem',
    fontWeight: 700
  },
  pointsPill: {
    background: '#e0f2fe',
    color: '#0369a1',
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '0.78rem',
    fontWeight: 800
  },
  title: {
    margin: 0,
    fontSize: '1.35rem',
    color: '#0f172a'
  },
  subtitle: {
    margin: '6px 0 0',
    fontSize: '0.9rem',
    color: '#475569',
    lineHeight: 1.45
  },
  closeBtn: {
    background: '#f1f5f9',
    color: '#334155',
    border: '1px solid #cbd5e1',
    borderRadius: '12px',
    padding: '8px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepperRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    marginTop: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid #f1f5f9',
    flexWrap: 'wrap'
  },
  stepPills: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap'
  },
  stepPill: {
    padding: '5px 10px',
    borderRadius: '999px',
    fontSize: '0.78rem',
    fontWeight: 800,
    border: '1px solid #cbd5e1',
    cursor: 'pointer'
  },
  stepPillIdle: {
    background: '#f8fafc',
    color: '#475569'
  },
  stepPillActive: {
    color: '#ffffff'
  },
  stepPillRight: {
    background: '#dcfce7',
    borderColor: '#86efac',
    color: '#166534'
  },
  stepPillWrong: {
    background: '#fee2e2',
    borderColor: '#fca5a5',
    color: '#991b1b'
  },
  counterText: {
    fontSize: '0.82rem',
    fontWeight: 700,
    color: '#64748b'
  },
  questionCard: {
    marginTop: '14px',
    background: '#fffdf9',
    border: '1px solid #fde68a',
    borderRadius: '18px',
    padding: '16px'
  },
  questionTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
    flexWrap: 'wrap'
  },
  qLabel: {
    fontSize: '0.78rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    color: '#b45309'
  },
  questionTools: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  hintBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    background: '#fef3c7',
    color: '#92400e',
    border: '1px solid #fcd34d',
    borderRadius: '999px',
    padding: '4px 10px',
    fontSize: '0.76rem',
    fontWeight: 700,
    cursor: 'pointer'
  },
  listenBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    background: '#fff7ed',
    color: '#c2410c',
    border: '1px solid #fdba74',
    borderRadius: '999px',
    padding: '4px 10px',
    fontSize: '0.76rem',
    fontWeight: 700,
    cursor: 'pointer'
  },
  questionText: {
    margin: '0 0 14px',
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#0f172a',
    lineHeight: 1.45
  },
  hintBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
    padding: '9px 12px',
    borderRadius: '12px',
    background: '#fef9c3',
    border: '1px solid #fde047',
    color: '#713f12',
    fontSize: '0.84rem',
    fontWeight: 600
  },
  optionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  optionBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textAlign: 'left',
    padding: '11px 13px',
    borderRadius: '14px',
    border: '1px solid #e2e8f0',
    background: '#ffffff',
    color: '#0f172a',
    fontWeight: 600,
    cursor: 'pointer'
  },
  optionCorrect: {
    background: '#dcfce7',
    borderColor: '#22c55e',
    color: '#14532d'
  },
  optionWrong: {
    background: '#fee2e2',
    borderColor: '#ef4444',
    color: '#7f1d1d'
  },
  optionLetter: {
    width: '24px',
    height: '24px',
    borderRadius: '999px',
    background: '#f1f5f9',
    color: '#334155',
    fontSize: '0.78rem',
    fontWeight: 800,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  optionLabel: {
    flex: 1,
    fontSize: '0.94rem',
    lineHeight: 1.35
  },
  instantFeedback: {
    marginTop: '12px',
    padding: '10px 12px',
    borderRadius: '12px',
    fontSize: '0.86rem'
  },
  nonnaNoteText: {
    marginTop: '4px',
    fontSize: '0.82rem',
    fontWeight: 600,
    lineHeight: 1.4
  },
  errorBox: {
    marginTop: '12px',
    padding: '10px 12px',
    borderRadius: '12px',
    background: '#fee2e2',
    color: '#991b1b',
    fontSize: '0.86rem',
    fontWeight: 700
  },
  resultBox: {
    marginTop: '14px',
    padding: '14px',
    borderRadius: '16px',
    border: '1px solid #cbd5e1'
  },
  resultHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.98rem',
    color: '#0f172a'
  },
  resultMeta: {
    marginTop: '6px',
    fontSize: '0.88rem',
    color: '#334155',
    fontWeight: 600
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    marginTop: '18px',
    paddingTop: '14px',
    borderTop: '1px solid #f1f5f9'
  },
  rightFooterActions: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center'
  },
  navBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    background: '#ffffff',
    color: '#0f172a',
    border: '1px solid #cbd5e1',
    borderRadius: '12px',
    padding: '10px 14px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 16px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  finishBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#16a34a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 18px',
    fontWeight: 800,
    cursor: 'pointer'
  }
};