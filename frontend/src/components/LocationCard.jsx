import { Navigation2, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';
import { haversineMeters } from '../hooks/useGeolocation';
import AnimatedStoryPlayer from './AnimatedStoryPlayer';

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

  return (
    <div style={styles.card}>
      {justArrived && <div style={styles.arrivedBanner}>{t('arrivedStoryBanner')}</div>}

      <div style={styles.topRow}>
        <div>
          <div style={styles.tags}>
            <span style={styles.category}><bdi>{poi.category}</bdi></span>
            {quest && <span style={styles.questTag}>{t('questPlaceTag')}</span>}
            {isNearby && (
              <span style={styles.nearbyTag}>
                {t('nearbyTag')} ({distMeters} m)
              </span>
            )}
            {isCompletedOpen && (
              <span style={styles.openTag}>
                <CheckCircle2 size={13} />
                {t('completedOpenTag')}
              </span>
            )}
          </div>
          <h2 style={styles.name}><bdi>{poi.name}</bdi></h2>
        </div>

        <button type="button" onClick={() => onSimulateArrival(poi)} style={styles.arriveBtn}>
          <Navigation2 size={16} />
          {t('simulateArrival')}
        </button>
      </div>

      <p style={styles.descText}><bdi>{poi.description}</bdi></p>

      <AnimatedStoryPlayer
        poi={poi}
        voice={voice}
        onOpenQuiz={quest ? onOpenQuiz : null}
      />
    </div>
  );
}

const styles = {
  card: {
    background: '#ffffff',
    border: '1px solid #fed7aa',
    borderRadius: '20px',
    padding: '20px',
    marginTop: '16px',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.05)'
  },
  arrivedBanner: {
    background: '#dcfce7',
    color: '#166534',
    padding: '10px 14px',
    borderRadius: '12px',
    fontWeight: 700,
    fontSize: '0.9rem',
    marginBottom: '14px'
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '12px'
  },
  tags: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' },
  category: {
    fontSize: '0.75rem',
    fontWeight: 700,
    background: '#ffedd5',
    color: '#c2410c',
    padding: '4px 10px',
    borderRadius: '999px'
  },
  questTag: {
    fontSize: '0.75rem',
    fontWeight: 700,
    background: '#e0f2fe',
    color: '#0369a1',
    padding: '4px 10px',
    borderRadius: '999px'
  },
  nearbyTag: {
    fontSize: '0.75rem',
    fontWeight: 700,
    background: '#fef9c3',
    color: '#854d0e',
    padding: '4px 10px',
    borderRadius: '999px'
  },
  openTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.75rem',
    fontWeight: 700,
    background: '#dcfce7',
    color: '#166534',
    padding: '4px 10px',
    borderRadius: '999px'
  },
  name: { margin: '8px 0 0', fontSize: '1.35rem', color: '#0f172a' },
  descText: { margin: '10px 0 0', color: '#475569', lineHeight: 1.5, fontSize: '0.95rem' },
  arriveBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#fff7ed',
    color: '#c2410c',
    border: '1px solid #fdba74',
    borderRadius: '12px',
    padding: '9px 14px',
    cursor: 'pointer',
    fontWeight: 700
  }
};
