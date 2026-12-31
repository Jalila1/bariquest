import { useEffect, useState } from 'react';
import {
  Navigation2,
  CheckCircle2,
  Volume2,
  Square,
  Sparkles,
  Coffee,
  ChevronRight,
  Compass,
  Lock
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

const STORY_HEADINGS = {
  en: 'Story of the place',
  it: 'Storia del luogo',
  fr: 'Histoire du lieu',
  es: 'Historia del lugar'
};

const STOP_LABELS = {
  en: 'Stop',
  it: 'Ferma',
  fr: 'Arrêter',
  es: 'Detener'
};

const TIP_TRANSLATIONS = {
  en: {
    theater: 'Little tip: Peek up at the ceiling and gold-leaf boxes—even passing by feels like opening night.',
    pasta: 'Little tip: Warm focaccia barese + handmade orecchiette is peak Bari comfort food.',
    square: 'Little tip: Golden hour turns these piazzas into the coziest spot for a slow stroll.',
    sea: 'Little tip: Catch the sea breeze along the promenade before tackling the next stamp.',
    sacred: 'Little tip: Quiet voices and unhurried steps fit these stone courtyards best.',
    default: 'Little tip: Take a slow lap around the corner before opening the quiz—details hide in plain sight.'
  },
  it: {
    theater: 'Consiglio: alza lo sguardo verso il soffitto e i palchi dorati: anche solo passare davanti sembra una prima.',
    pasta: 'Consiglio: focaccia barese calda + orecchiette fatte a mano sono il massimo del comfort a Bari.',
    square: 'Consiglio: l’ora d’oro rende queste piazze perfette per una passeggiata lenta.',
    sea: 'Consiglio: goditi la brezza sul lungomare prima di affrontare il prossimo timbro.',
    sacred: 'Consiglio: voci basse e passi tranquilli si adattano meglio a questi chiostri in pietra.',
    default: 'Consiglio: fai un giro lento dietro l’angolo prima di aprire il quiz: i dettagli sono lì.'
  },
  fr: {
    theater: 'Astuce : levez les yeux vers le plafond et les loges dorées, même en passant on dirait une soirée d’ouverture.',
    pasta: 'Astuce : focaccia barese tiède + orecchiette maison, c’est le meilleur réconfort de Bari.',
    square: 'Astuce : l’heure dorée transforme ces places en décor idéal pour flâner.',
    sea: 'Astuce : profitez de la brise marine le long de la promenade avant le prochain tampon.',
    sacred: 'Astuce : voix douces et pas posés conviennent le mieux à ces cours de pierre.',
    default: 'Astuce : faites un petit tour au coin de la rue avant le quiz, les détails sautent aux yeux.'
  },
  es: {
    theater: 'Consejo: mira hacia el techo y los palcos dorados; incluso al pasar parece noche de estreno.',
    pasta: 'Consejo: focaccia barese tibia + orecchiette caseros son lo mejor de Bari.',
    square: 'Consejo: la hora dorada convierte estas plazas en el rincón ideal para pasear sin prisa.',
    sea: 'Consejo: disfruta de la brisa del paseo marítimo antes del siguiente sello.',
    sacred: 'Consejo: las voces suaves y los pasos tranquilos sientan mejor en estos patios de piedra.',
    default: 'Consejo: da una vuelta tranquila por la esquina antes de abrir el quiz; los detalles están a la vista.'
  }
};

function getTipKey(poi) {
  const name = (poi?.name || '').toLowerCase();
  if (name.includes('petruzzelli') || name.includes('teatro')) return 'theater';
  if (name.includes('orecchiette') || name.includes('pasta')) return 'pasta';
  if (name.includes('mercantile') || name.includes('ferrarese')) return 'square';
  if (name.includes('pomodoro') || name.includes('lungomare')) return 'sea';
  if (name.includes('nicola') || name.includes('sabino') || name.includes('russa')) return 'sacred';
  return 'default';
}

function getCuteTip(poi, lang) {
  const shortLang = String(lang || 'en').split('-')[0].toLowerCase();
  const bucket = TIP_TRANSLATIONS[shortLang] || TIP_TRANSLATIONS.en;
  return bucket[getTipKey(poi)] || bucket.default;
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

function formatDistance(meters) {
  if (meters === null || meters === undefined) return null;
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${meters} m`;
}

export default function LocationCard({
  poi,
  quest,
  isCompletedOpen,
  userPosition,
  geoStatus = 'default',
  strictGeofence = true,
  isUnlocked = false,
  justArrived,
  voice,
  onSimulateArrival,
  onOpenQuiz
}) {
  const { lang, t } = useLanguage();
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    setChapterIdx(0);
    setIsSpeaking(false);
    voice?.stopSpeaking?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poi?.id]);

  if (!poi) return null;

  const shortLang = String(lang || 'en').split('-')[0].toLowerCase();
  const storyHeading =
    t('storyHeading') && t('storyHeading') !== 'storyHeading'
      ? t('storyHeading')
      : STORY_HEADINGS[shortLang] || STORY_HEADINGS.en;
  const stopLabel = STOP_LABELS[shortLang] || STOP_LABELS.en;

  const unlockRadius = poi.unlock_radius_meters || 60;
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

  const isNearby = distMeters !== null && distMeters <= unlockRadius;
  const canOpenQuiz = Boolean(quest) && (isUnlocked || isCompletedOpen);
  const chapters = buildStoryChapters(poi);
  const activeChapter = chapters[chapterIdx] || chapters[0];
  const cuteTip = getCuteTip(poi, shortLang);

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
            {distMeters !== null && (
              <span style={isNearby ? styles.pillSoft : styles.pillLocked}>
                {formatDistance(distMeters)} ({unlockRadius} m)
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
            {isSpeaking ? stopLabel : (t('listenStory') || 'Listen')}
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
              disabled={!canOpenQuiz}
              onClick={() => canOpenQuiz && onOpenQuiz?.(quest, poi)}
              style={{
                ...styles.primaryBtn,
                opacity: canOpenQuiz ? 1 : 0.55,
                cursor: canOpenQuiz ? 'pointer' : 'not-allowed'
              }}
              title={
                canOpenQuiz
                  ? undefined
                  : `Move within ${unlockRadius} m (or simulate arrival) to unlock`
              }
            >
              {canOpenQuiz ? <ChevronRight size={16} /> : <Lock size={15} />}
              {canOpenQuiz
                ? (t('openMissionQuiz') || 'Start Quiz')
                : `Locked (${formatDistance(distMeters) ?? 'No GPS'})`}
            </button>
          )}
        </div>
      </div>

      {strictGeofence && !canOpenQuiz && (
        <div style={styles.lockNotice}>
          {geoStatus === 'default'
            ? `Waiting for GPS fix. Move within ${unlockRadius} m of ${poi.name} or use Simulate Arrival for the demo.`
            : `You are ${formatDistance(distMeters) ?? 'outside range'} from ${poi.name} (unlock radius: ${unlockRadius} m). Quiz stays locked until you arrive or simulate arrival.`}
        </div>
      )}

      <div style={styles.storySection}>
        <div style={styles.storyHeader}>
          <span style={styles.sectionLabel}><bdi>{storyHeading}</bdi></span>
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
  pillLocked: {
    fontSize: '0.78rem',
    fontWeight: 700,
    background: '#fee2e2',
    color: '#991b1b',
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
    fontSize: '0.88rem'
  },
  lockNotice: {
    marginTop: '12px',
    background: '#fff1f2',
    border: '1px solid #fecdd3',
    color: '#9f1239',
    borderRadius: '12px',
    padding: '9px 12px',
    fontSize: '0.86rem',
    fontWeight: 600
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