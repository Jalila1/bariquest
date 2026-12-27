import { useEffect, useState } from 'react';
import {
  Navigation2,
  CheckCircle2,
  Volume2,
  Square,
  Sparkles,
  Coffee,
  ChevronRight,
  Compass
} from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';
import { haversineMeters } from '../hooks/useGeolocation';

const CHAPTER_THEMES = [
  {
    label: 'Chapter 1',
    bg: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
    border: '#fdba74',
    accent: '#c2410c'
  },
  {
    label: 'Chapter 2',
    bg: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
    border: '#7dd3fc',
    accent: '#0369a1'
  },
  {
    label: 'Chapter 3',
    bg: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
    border: '#5eead4',
    accent: '#0f766e'
  }
];

function getCuteTip(poi) {
  const name = (poi?.name || '').toLowerCase();
  if (name.includes('petruzzelli') || name.includes('teatro')) {
    return 'Little tip: Peek up at the ceiling and gold-leaf boxes—even passing by feels like opening night.';
  }
  if (name.includes('orecchiette') || name.includes('pasta')) {
    return 'Little tip: Warm focaccia barese + handmade orecchiette is peak Bari comfort food.';
  }
  if (name.includes('mercantile') || name.includes('ferrarese')) {
    return 'Little tip: Golden hour turns these piazzas into the coziest spot for a slow stroll.';
  }
  if (name.includes('pomodoro') || name.includes('lungomare')) {
    return 'Little tip: Catch the sea breeze along the promenade before tackling the next stamp.';
  }
  if (name.includes('nicola') || name.includes('sabino') || name.includes('russa')) {
    return 'Little tip: Quiet voices and unhurried steps fit these stone courtyards best.';
  }
  return 'Little tip: Take a slow lap around the corner before opening the quiz—details hide in plain sight.';
}

function buildStoryChapters(poi) {
  const raw = (poi?.story || poi?.description || '').trim();
  if (!raw) return [];
  const sentences = raw
    .split(/(?<=[.!?…。！？])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const chunks = sentences.length > 0 ? sentences.slice(0, 3) : [raw];
  return chunks.map((text, idx) => ({
    text,
    ...CHAPTER_THEMES[idx % CHAPTER_THEMES.length]
  }));
}

export default function LocationCard({
  poi,
  quest,
  isCompletedOpen,
  userPosition,
  justArrived,
  voice,
  onSimulateArrival,
  onOpenQuiz
}) {
  const { t } = useLanguage();
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    setChapterIdx(0);
    setIsSpeaking(false);
    voice?.stopSpeaking?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poi?.id]);

  if (!poi) return null;

  const distMeters = userPosition
    ? Math.round(
        haversineMeters(
          userPosition.latitude,
          userPosition.longitude,
          poi.latitude,
          poi.longitude
        )
      )
    : null;

  const isNearby = distMeters !== null && distMeters <= 250;
  const chapters = buildStoryChapters(poi);
  const activeChapter = chapters[chapterIdx] || chapters[0];
  const cuteTip = getCuteTip(poi);

  const handleToggleListen = () => {
    if (isSpeaking) {
      voice?.stopSpeaking?.();
      setIsSpeaking(false);
      return;
    }
    const text = activeChapter?.text || poi.story || poi.description || poi.name;
    if (!voice?.speak) return;
    setIsSpeaking(true);
    voice.speak(`${poi.name}. ${text}`, () => setIsSpeaking(false));
  };

  return (
    <section style={styles.card} aria-label={poi.name}>
      {justArrived && (
        <div style={styles.arrivedBanner}>
          <Sparkles size={15} />
          <span>{t('arrivedStoryBanner')}</span>
        </div>
      )}

      <div style={styles.topRow}>
        <div style={styles.titleBlock}>
          <div style={styles.tags}>
            <span style={styles.pillWarm}>
              <Compass size={13} />
              <bdi>{t('questPlaceTag') || poi.category}</bdi>
            </span>
            {isNearby && (
              <span style={styles.pillSoft}>
                {t('nearbyTag')} ({distMeters} m)
              </span>
            )}
            {isCompletedOpen && (
              <span style={styles.pillDone}>
                <CheckCircle2 size={13} />
                {t('completedOpenTag')}
              </span>
            )}
          </div>
          <h2 style={styles.title}><bdi>{poi.name}</bdi></h2>
        </div>

        <div style={styles.actions}>
          <button
            type="button"
            onClick={handleToggleListen}
            style={styles.secondaryBtn}
          >
            {isSpeaking ? <Square size={15} /> : <Volume2 size={15} />}
            {isSpeaking ? 'Stop' : (t('listenStory') || 'Listen')}
          </button>

          <button
            type="button"
            onClick={() => onSimulateArrival?.(poi)}
            style={styles.ghostBtn}
          >
            <Navigation2 size={15} />
            {t('simulateArrival')}
          </button>

          {quest && (
            <button
              type="button"
              onClick={() => onOpenQuiz?.(quest, poi)}
              style={styles.primaryBtn}
            >
              {t('openMissionQuiz') || 'Start Quiz'}
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>

      <div style={styles.storySection}>
        <div style={styles.storyHeader}>
          <span style={styles.sectionLabel}>Story of the place</span>
          {chapters.length > 1 && (
            <div style={styles.chapterDots}>
              {chapters.map((ch, idx) => (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => {
                    voice?.stopSpeaking?.();
                    setIsSpeaking(false);
                    setChapterIdx(idx);
                  }}
                  style={{
                    ...styles.dotBtn,
                    background: idx === chapterIdx ? '#c05a37' : '#fed7aa',
                    color: idx === chapterIdx ? '#ffffff' : '#7c2d12'
                  }}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        <p style={styles.storyText}>
          <bdi>{activeChapter?.text || poi.description}</bdi>
        </p>
      </div>

      <div style={styles.tipBox}>
        <Coffee size={16} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
        <span style={styles.tipText}><bdi>{cuteTip}</bdi></span>
      </div>
    </section>
  );
}

const styles = {
  card: {
    background: '#fffdf9',
    border: '1px solid #fed7aa',
    borderRadius: '22px',
    padding: '20px 22px',
    marginTop: '16px',
    boxShadow: '0 10px 24px rgba(43, 36, 29, 0.06)'
  },
  arrivedBanner: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    background: '#dcfce7',
    color: '#166534',
    padding: '7px 12px',
    borderRadius: '999px',
    fontWeight: 700,
    fontSize: '0.84rem',
    marginBottom: '12px'
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '12px'
  },
  titleBlock: { minWidth: '220px', flex: '1 1 260px' },
  tags: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' },
  pillWarm: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '0.78rem',
    fontWeight: 700,
    background: '#ffedd5',
    color: '#c2410c',
    padding: '4px 10px',
    borderRadius: '999px'
  },
  pillSoft: {
    fontSize: '0.78rem',
    fontWeight: 700,
    background: '#fef9c3',
    color: '#854d0e',
    padding: '4px 10px',
    borderRadius: '999px'
  },
  pillDone: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.78rem',
    fontWeight: 700,
    background: '#dcfce7',
    color: '#166534',
    padding: '4px 10px',
    borderRadius: '999px'
  },
  title: {
    margin: '8px 0 0',
    fontSize: '1.45rem',
    fontWeight: 800,
    color: '#1e293b'
  },
  actions: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  secondaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#ffffff',
    color: '#334155',
    border: '1px solid #cbd5e1',
    borderRadius: '999px',
    padding: '9px 14px',
    fontWeight: 700,
    fontSize: '0.88rem',
    cursor: 'pointer'
  },
  ghostBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#e6f4f1',
    color: '#115e59',
    border: '1px solid #99f6e4',
    borderRadius: '999px',
    padding: '9px 14px',
    fontWeight: 700,
    fontSize: '0.88rem',
    cursor: 'pointer'
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    background: '#c05a37',
    color: '#ffffff',
    border: 'none',
    borderRadius: '999px',
    padding: '9px 16px',
    fontWeight: 800,
    fontSize: '0.88rem',
    cursor: 'pointer'
  },
  storySection: { marginTop: '14px' },
  storyHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    marginBottom: '6px'
  },
  sectionLabel: {
    fontSize: '0.88rem',
    fontWeight: 800,
    color: '#2b241d'
  },
  chapterDots: { display: 'flex', gap: '5px' },
  dotBtn: {
    width: '22px',
    height: '22px',
    borderRadius: '999px',
    border: 'none',
    fontSize: '0.75rem',
    fontWeight: 800,
    cursor: 'pointer'
  },
  storyText: {
    margin: 0,
    color: '#334155',
    lineHeight: 1.58,
    fontSize: '0.98rem'
  },
  tipBox: {
    marginTop: '14px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '9px',
    background: '#fef3c7',
    border: '1px solid #fde68a',
    borderRadius: '14px',
    padding: '10px 13px'
  },
  tipText: {
    fontSize: '0.88rem',
    fontWeight: 600,
    color: '#78350f',
    lineHeight: 1.45
  }
};