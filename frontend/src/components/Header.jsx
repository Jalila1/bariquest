import { Compass, Wifi, WifiOff, Globe, Home } from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';
import { useAuth } from '../providers/AuthProvider';

export default function Header({ onGoWelcome }) {
  const { lang, setLang, languages, t } = useLanguage();
  const {
    user,
    isOnline,
    backendReachable,
    forceOffline,
    setForceOffline,
    queuedCount
  } = useAuth();
  const pendingCount = Number.isFinite(queuedCount) ? queuedCount : 0;

  const handleToggleOffline = () => {
    setForceOffline?.(!forceOffline);
  };

  return (
    <header style={styles.header}>
      <div style={styles.brand}>
        <div style={styles.logoBadge}>
          <Compass size={22} color="#ea580c" />
        </div>
        <div>
          <h1 style={styles.title}>BariQuest</h1>
          <span style={styles.subtitle}>{t('welcomeBadge')}</span>
        </div>
      </div>

      <div style={styles.controls}>
        <button type="button" onClick={onGoWelcome} style={styles.homeBtn} title={t('welcomeBadge')}>
          <Home size={15} />
        </button>

        <div style={styles.langBox}>
          <Globe size={15} />
          <select
            aria-label="Select language"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            style={styles.select}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} style={{ color: '#0f172a' }}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleToggleOffline}
          title={
            forceOffline
              ? 'Forced offline (click to restore)'
              : 'Click to toggle offline simulation'
          }
          style={{
            ...styles.badge,
            background: isOnline ? '#dcfce7' : '#fee2e2',
            color: isOnline ? '#166534' : '#991b1b'
          }}
        >
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          {isOnline
            ? backendReachable === false
              ? `${t('onlineStatus')} (Local)`
              : t('onlineStatus')
            : `${t('offlineStatus')} (${pendingCount})`}
        </button>

        {user && (
          <span style={styles.pointsPill}>
            {user.username} • {user.total_points} {t('points')}
          </span>
        )}
      </div>
    </header>
  );
}

const styles = {
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 20px',
    background: '#1e293b',
    color: '#fffbeb'
  },
  brand: { display: 'flex', alignItems: 'center', gap: '12px' },
  logoBadge: {
    width: '40px',
    height: '40px',
    borderRadius: '14px',
    background: '#ffedd5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: { margin: 0, fontSize: '1.25rem', fontWeight: 800 },
  subtitle: { fontSize: '0.78rem', color: '#fde68a', fontWeight: 600 },
  controls: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  homeBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#334155',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    padding: '8px',
    cursor: 'pointer'
  },
  langBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: '#334155',
    padding: '6px 10px',
    borderRadius: '10px'
  },
  select: {
    background: 'transparent',
    color: '#fff',
    border: 'none',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer'
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 10px',
    borderRadius: '999px',
    fontSize: '0.8rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer'
  },
  pointsPill: {
    background: '#ea580c',
    color: '#fff',
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '0.85rem',
    fontWeight: 700
  }
};