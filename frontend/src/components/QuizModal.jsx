import { useEffect, useState } from 'react';
import { Volume2, Mic, CheckCircle2, X, ArrowRight, Trophy } from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';
import { useAuth } from '../providers/AuthProvider';

export default function QuizModal({ quest, voice, onClose, onMoveToNextPlace }) {
  const { t, optionWord, spokenPrefix } = useLanguage();
  const { submitQuestAnswer, user } = useAuth();

  const questions = quest?.questions?.length
    ? quest.questions
    : quest
      ? [
          {
            question: quest.question,
            options: quest.options || [],
            correct_option_index: 0,
            points: quest.points || 100
          }
        ]
      : [];

  const [qIndex, setQIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [finishedAll, setFinishedAll] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setQIndex(0);
    setSelectedIndex(null);
    setSessionPoints(0);
    setCorrectCount(0);
    setFeedback(null);
    setFinishedAll(false);
    return () => voice.stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quest?.id]);

  if (!quest) return null;

  const currentQuestion = questions[qIndex] || questions[0];
  const isLastQuestion = qIndex >= questions.length - 1;

  const readQuizAloud = () => {
    const optionsSpeech = (currentQuestion.options || [])
      .map((opt, idx) => `${optionWord} ${idx + 1}: ${opt}.`)
      .join(' ');
    voice.speak(`${currentQuestion.question} ${optionsSpeech}`);
  };

  const advanceToNextQuestion = () => {
    setSelectedIndex(null);
    setFeedback(null);
    setQIndex((prev) => prev + 1);
  };

  const handleSubmit = async (idxToSubmit = selectedIndex) => {
    if (idxToSubmit === null || idxToSubmit === undefined) return;
    setSubmitting(true);
    setFeedback(null);

    const isCorrect = idxToSubmit === currentQuestion.correct_option_index;
    const ptsForThisQ = isCorrect ? (currentQuestion.points || 50) : 0;
    const nextSessionPoints = sessionPoints + ptsForThisQ;
    const nextCorrectCount = correctCount + (isCorrect ? 1 : 0);

    try {
      let serverRes = null;
      if (isLastQuestion) {
        serverRes = await submitQuestAnswer(
          quest.id,
          idxToSubmit,
          qIndex,
          nextSessionPoints
        );
      }

      setSessionPoints(nextSessionPoints);
      setCorrectCount(nextCorrectCount);
      setFeedback({
        correct: isCorrect,
        ptsForThisQ,
        message: isCorrect
          ? `+${ptsForThisQ} ${t('points')}`
          : `${currentQuestion.options?.[currentQuestion.correct_option_index] || ''}`,
        newBadges: serverRes?.newBadges || []
      });

      if (isLastQuestion) {
        setFinishedAll(true);
      } else if (isCorrect) {
        setTimeout(() => {
          advanceToNextQuestion();
        }, 700);
      }
    } catch (err) {
      setFeedback({ correct: false, ptsForThisQ: 0, message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVoiceAnswer = () => {
    voice.listenForOption(currentQuestion.options || [], (matchedIdx) => {
      setSelectedIndex(matchedIdx);
      voice.speak(`${spokenPrefix} ${matchedIdx + 1}: ${currentQuestion.options[matchedIdx]}`);
      handleSubmit(matchedIdx);
    });
  };

  return (
    <div style={styles.backdrop}>
      <div style={styles.modal} role="dialog" aria-modal="true">
        <div style={styles.header}>
          <div>
            <span style={styles.stepPill}>
              {qIndex + 1} / {questions.length}
            </span>
            <h2 style={styles.title}><bdi>{quest.title}</bdi></h2>
            <span style={styles.meta}>
              <bdi>{quest.poi_name}</bdi> • +{quest.points} {t('points')}
            </span>
          </div>
          <button type="button" onClick={onClose} aria-label="Close quiz" style={styles.closeBtn}>
            <X size={18} />
          </button>
        </div>

        {!finishedAll ? (
          <>
            <p style={styles.question}>
              <bdi>{currentQuestion.question}</bdi>
            </p>

            <div style={styles.voiceBar}>
              <button type="button" onClick={readQuizAloud} style={styles.voiceBtn}>
                <Volume2 size={16} />
                {t('listenQuiz')}
              </button>

              <button
                type="button"
                onClick={handleVoiceAnswer}
                style={{
                  ...styles.voiceBtn,
                  background: voice.isListening ? '#dc2626' : '#0284c7'
                }}
              >
                <Mic size={16} />
                {voice.isListening ? t('listening') : t('voiceAnswer')}
              </button>
            </div>

            {voice.lastTranscript && (
              <div style={styles.transcript}>
                <bdi>"{voice.lastTranscript}"</bdi>
              </div>
            )}

            <div style={styles.options}>
              {(currentQuestion.options || []).map((opt, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setSelectedIndex(idx)}
                  style={{
                    ...styles.optionBtn,
                    borderColor: selectedIndex === idx ? '#ea580c' : '#cbd5e1',
                    background: selectedIndex === idx ? '#ffedd5' : '#f8fafc'
                  }}
                >
                  <strong>{idx + 1}.</strong> <bdi>{opt}</bdi>
                </button>
              ))}
            </div>

            {!feedback ? (
              <button
                type="button"
                disabled={selectedIndex === null || submitting}
                onClick={() => handleSubmit(selectedIndex)}
                style={styles.submitBtn}
              >
                {submitting ? '...' : t('submitAnswer')}
              </button>
            ) : (
              <div style={{ marginTop: '12px' }}>
                <div
                  style={{
                    ...styles.feedback,
                    background: feedback.correct ? '#dcfce7' : '#fee2e2',
                    color: feedback.correct ? '#166534' : '#991b1b'
                  }}
                >
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>
                      <bdi>{feedback.message}</bdi>
                    </strong>
                  </div>
                </div>

                {!isLastQuestion && !feedback.correct && (
                  <button type="button" onClick={advanceToNextQuestion} style={styles.nextQBtn}>
                    <bdi>
                      {qIndex + 2} / {questions.length}
                    </bdi>
                    <ArrowRight size={17} />
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <div style={styles.finalBox}>
            <Trophy size={34} color="#ea580c" />
            <h3 style={{ margin: '8px 0 4px' }}>
              <bdi>{quest.poi_name}</bdi>
            </h3>
            <div style={styles.scoreLine}>
              +{sessionPoints} {t('points')} ({correctCount}/{questions.length})
            </div>
            {user && (
              <div style={styles.totalLine}>
                {t('points')}: <strong>{user.total_points}</strong>
              </div>
            )}
            {feedback?.newBadges?.length > 0 && (
              <div style={styles.badgeNote}>
                {feedback.newBadges.map((b) => b.name).join(', ')}
              </div>
            )}

            <div style={styles.finalActions}>
              {onMoveToNextPlace && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onMoveToNextPlace();
                  }}
                  style={styles.nextPlaceBtn}
                >
                  <ArrowRight size={17} />
                  <bdi>{t('simulateArrival')}</bdi>
                </button>
              )}
              <button type="button" onClick={onClose} style={styles.doneBtn}>
                {t('mapTab')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.65)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    zIndex: 1000
  },
  modal: {
    background: '#fff',
    borderRadius: '22px',
    maxWidth: '540px',
    width: '100%',
    padding: '22px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.22)'
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' },
  stepPill: {
    display: 'inline-block',
    background: '#ffedd5',
    color: '#c2410c',
    fontWeight: 800,
    fontSize: '0.78rem',
    padding: '3px 10px',
    borderRadius: '999px',
    marginBottom: '6px'
  },
  title: { margin: 0, fontSize: '1.25rem' },
  meta: { fontSize: '0.85rem', color: '#64748b' },
  closeBtn: { border: 'none', background: '#f1f5f9', borderRadius: '10px', padding: '6px', cursor: 'pointer' },
  question: { fontSize: '1.05rem', fontWeight: 700, margin: '16px 0 12px', color: '#0f172a' },
  voiceBar: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' },
  voiceBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#0f172a',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600
  },
  transcript: { fontSize: '0.85rem', color: '#475569', marginBottom: '8px', fontStyle: 'italic' },
  options: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' },
  optionBtn: {
    textAlign: 'left',
    padding: '12px',
    borderRadius: '12px',
    border: '2px solid #cbd5e1',
    cursor: 'pointer',
    fontSize: '0.95rem'
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    background: '#0284c7',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer'
  },
  feedback: {
    padding: '12px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  nextQBtn: {
    marginTop: '10px',
    width: '100%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '11px',
    background: '#ea580c',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  finalBox: {
    textAlign: 'center',
    padding: '16px 6px'
  },
  scoreLine: { fontSize: '1.35rem', fontWeight: 800, color: '#0284c7', marginTop: '6px' },
  totalLine: { fontSize: '1rem', color: '#0f172a', marginTop: '6px' },
  badgeNote: {
    marginTop: '10px',
    background: '#fef3c7',
    color: '#92400e',
    padding: '8px 12px',
    borderRadius: '10px',
    fontWeight: 700
  },
  finalActions: { display: 'flex', gap: '10px', marginTop: '18px', flexWrap: 'wrap' },
  nextPlaceBtn: {
    flex: '1 1 200px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    background: '#ea580c',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '12px 16px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  doneBtn: {
    background: '#e2e8f0',
    color: '#0f172a',
    border: 'none',
    borderRadius: '12px',
    padding: '12px 16px',
    fontWeight: 700,
    cursor: 'pointer'
  }
};
