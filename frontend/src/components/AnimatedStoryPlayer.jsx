import { useEffect, useState } from 'react';
import {
  Volume2,
  Square,
  Sparkles,
  ArrowRight,
  Play,
  Pause,
  SkipForward,
  Coffee
} from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';

const STORY_CHAPTERS = [
  {
    bg: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 55%, #9a3412 100%)',
    chapterLabel: 'Chapter 1 • Origins'
  },
  {
    bg: 'linear-gradient(135deg, #0284c7 0%, #0369a1 55%, #1e293b 100%)',
    chapterLabel: 'Chapter 2 • The Landmark'
  },
  {
    bg: 'linear-gradient(135deg, #0d9488 0%, #0f766e 55%, #134e4a 100%)',
    chapterLabel: 'Chapter 3 • Living Heritage'
  }
];

function getLocalTipForPoi(poi) {
  const name = (poi?.name || '').toLowerCase();
  if (name.includes('orecchiette')) {
    return 'Tip: Pair handmade orecchiette alle cime di rapa with warm focaccia barese from a Bari bakery.';
  }
  if (name.includes('mercantile') || name.includes('ferrarese')) {
    return 'Tip: Piazza Mercantile & Piazza del Ferrarese shine at golden hour for a relaxed sunset aperitivo.';
  }
  if (name.includes('pomodoro') || name.includes('lungomare')) {
    return 'Tip: Walk along the sea breeze or head to Pane e Pomodoro ("Bread and Tomato") beach to cool off.';
  }
  if (name.includes('nicola') || name.includes('sabino') || name.includes('russa')) {
    return 'Tip: Check dress and quiet-hour etiquette before stepping inside churches and chapels.';
  }
  return 'Tip: Stroll Bari Vecchia’s narrow lanes and take your time before opening the arrival quiz.';
}

function buildChapters(poi) {
  if (!poi) return [];
  const rawStory = (poi.story || '').trim();
  const desc = (poi.description || '').trim();

  const parts = rawStory
    .split(/(?<=[.!?…。！？])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const combined = [...parts];
  if (desc && !rawStory.includes(desc)) {
    combined.push(desc);
  }

  const chosen = combined.length > 0 ? combined.slice(0, 3) : [poi.name];

  return chosen.map((caption, idx) => ({
    caption,
    ...STORY_CHAPTERS[idx % STORY_CHAPTERS.length]
  }));
}

export default function AnimatedStoryPlayer({ poi, voice, onOpenQuiz }) {
  const { t } = useLanguage();
  const chapters = buildChapters(poi);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setChapterIdx(0);
    setIsPlaying(false);
    return () => {
      voice?.stopSpeaking?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poi?.id]);

  useEffect(() => {
    if (!isPlaying || chapters.length === 0) return;

    const current = chapters[chapterIdx] || chapters[0];
    const spokenText =
      chapterIdx === 0 ? `${poi.name}. ${current.caption}` : current.caption;

    let timer = null;
    if (voice?.speak) {
      voice.speak(spokenText, () => {
        timer = setTimeout(() => {
          setChapterIdx((prev) => {
            if (prev + 1 < chapters.length) {
              return prev + 1;
            }
            setIsPlaying(false);
            return 0;
          });
        }, 500);
      });
    } else {
      timer = setTimeout(() => {
        setChapterIdx((prev) => {
          if (prev + 1 < chapters.length) {
            return prev + 1;
          }
          setIsPlaying(false);
          return 0;
        });
      }, 4500);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, chapterIdx, poi?.id]);

  if (!poi || chapters.length === 0) return null;

  const active = chapters[chapterIdx] || chapters[0];
  const localTip = getLocalTipForPoi(poi);

  const handlePlayStory = () => {
    setChapterIdx(0);
    setIsPlaying(true);
  };

  const handleStopStory = () => {
    setIsPlaying(false);
    voice?.stopSpeaking?.();
  };

  const handleNextChapter = () => {
    voice?.stopSpeaking?.();
    const nextIdx = (chapterIdx + 1) % chapters.length;
    setChapterIdx(nextIdx);
    if (isPlaying) {
      voice?.speak?.(chapters[nextIdx].caption);
    }
  };

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes bariStoryPan {
          0% { transform: scale(1) translate3d(0, 0, 0); }
          50% { transform: scale(1.08) translate3d(-1.5%, -1%, 0); }
          100% { transform: scale(1.02) translate3d(1%, 0.5%, 0); }
        }
        @keyframes bariPulseGlow {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.65; transform: scale(1.08); }
        }
      `}</style>

      <div style={{ ...styles.stage, background: active.bg }}>
        <div
          style={{
            ...styles.backdropMotion,
            animation: isPlaying ? 'bariStoryPan 10s ease-in-out infinite' : 'none'
          }}
        >
          <div
            style={{
              ...styles.glowCircle,
              animation: isPlaying ? 'bariPulseGlow 4s ease-in-out infinite' : 'none'
            }}
          />
          <div style={styles.pillarLeft} />
          <div style={styles.pillarRight} />
          <div style={styles.domeArch} />
        </div>

        <div style={styles.contentLayer}>
          <div style={styles.topRow}>
            <span style={styles.chapterTag}>
              <Sparkles size={13} />
              <bdi>{active.chapterLabel}</bdi>
            </span>
            <span style={styles.progressTag}>
              {chapterIdx + 1} / {chapters.length}
            </span>
          </div>

          <div style={styles.narrationBox}>
            <div style={styles.placeTitle}>
              <bdi>{poi.name}</bdi>
            </div>
            <p style={styles.narrationText}>
              <bdi>{active.caption}</bdi>
            </p>
          </div>
        </div>
      </div>

      <div style={styles.tipBar}>
        <Coffee size={15} color="#b45309" />
        <span>
          <bdi>{localTip}</bdi>
        </span>
      </div>

      <div style={styles.chapterBar}>
        {chapters.map((ch, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              voice?.stopSpeaking?.();
              setChapterIdx(idx);
              if (isPlaying) {
                voice?.speak?.(ch.caption);
              }
            }}
            style={{
              ...styles.chapterChip,
              background: idx === chapterIdx ? '#ffedd5' : '#ffffff',
              borderColor: idx === chapterIdx ? '#ea580c' : '#fed7aa',
              color: idx === chapterIdx ? '#9a3412' : '#475569'
            }}
          >
            {idx + 1}. <bdi>{ch.chapterLabel.split('•')[1]?.trim() || ch.chapterLabel}</bdi>
          </button>
        ))}
      </div>

      <div style={styles.actionRow}>
        {!isPlaying ? (
          <button type="button" onClick={handlePlayStory} style={styles.playBtn}>
            <Play size={16} />
            <Volume2 size={16} />
            <bdi>{t('listenStory')}</bdi>
          </button>
        ) : (
          <button type="button" onClick={handleStopStory} style={styles.stopBtn}>
            <Square size={16} />
            <Pause size={16} />
            <bdi>Stop</bdi>
          </button>
        )}

        <button type="button" onClick={handleNextChapter} style={styles.nextChapterBtn}>
          <SkipForward size={16} />
          <bdi>Next</bdi>
        </button>

        {onOpenQuiz && (
          <button type="button" onClick={onOpenQuiz} style={styles.quizBtn}>
            <bdi>{t('openMissionQuiz')}</bdi>
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    margin: '16px 0',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '1px solid #fed7aa',
    background: '#fffbeb'
  },
  stage: {
    position: 'relative',
    minHeight: '225px',
    overflow: 'hidden',
    display: 'flex'
  },
  backdropMotion: {
    position: 'absolute',
    inset: '-12px',
    pointerEvents: 'none'
  },
  glowCircle: {
    position: 'absolute',
    top: '18px',
    right: '28px',
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.25)'
  },
  pillarLeft: {
    position: 'absolute',
    left: '8%',
    bottom: 0,
    width: '26px',
    height: '110px',
    borderTopLeftRadius: '10px',
    borderTopRightRadius: '10px',
    background: 'rgba(255, 255, 255, 0.14)'
  },
  pillarRight: {
    position: 'absolute',
    right: '8%',
    bottom: 0,
    width: '26px',
    height: '110px',
    borderTopLeftRadius: '10px',
    borderTopRightRadius: '10px',
    background: 'rgba(255, 255, 255, 0.14)'
  },
  domeArch: {
    position: 'absolute',
    left: '50%',
    transform: 'translateX(-50%)',
    bottom: 0,
    width: '190px',
    height: '95px',
    borderTopLeftRadius: '95px',
    borderTopRightRadius: '95px',
    background: 'rgba(255, 255, 255, 0.12)'
  },
  contentLayer: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '14px'
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px'
  },
  chapterTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(15, 23, 42, 0.72)',
    color: '#fff',
    padding: '5px 11px',
    borderRadius: '999px',
    fontSize: '0.78rem',
    fontWeight: 700
  },
  progressTag: {
    background: 'rgba(255, 255, 255, 0.9)',
    color: '#0f172a',
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '0.78rem',
    fontWeight: 800
  },
  narrationBox: {
    background: 'rgba(255, 255, 255, 0.94)',
    borderRadius: '15px',
    padding: '13px 15px',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.14)'
  },
  placeTitle: {
    fontSize: '0.76rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    color: '#c2410c',
    marginBottom: '4px'
  },
  narrationText: {
    margin: 0,
    color: '#0f172a',
    fontSize: '0.98rem',
    lineHeight: 1.55,
    fontWeight: 600
  },
  tipBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: '10px 14px 0',
    padding: '8px 12px',
    borderRadius: '12px',
    background: '#fef3c7',
    color: '#78350f',
    fontSize: '0.84rem',
    fontWeight: 600
  },
  chapterBar: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    padding: '10px 14px 0'
  },
  chapterChip: {
    padding: '5px 10px',
    borderRadius: '10px',
    border: '1px solid #fed7aa',
    fontSize: '0.78rem',
    fontWeight: 700,
    cursor: 'pointer'
  },
  actionRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    padding: '12px 14px 14px'
  },
  playBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#ea580c',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 14px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  stopBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#dc2626',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 14px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  nextChapterBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#ffffff',
    color: '#0f172a',
    border: '1px solid #cbd5e1',
    borderRadius: '12px',
    padding: '10px 12px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  quizBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#0284c7',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 14px',
    fontWeight: 700,
    cursor: 'pointer'
  }
};