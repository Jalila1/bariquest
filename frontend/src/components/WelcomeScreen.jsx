import { Compass, Sparkles, Volume2, MapPin, User, Utensils } from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';

export default function WelcomeScreen({ onStartExploring, onOpenProfile }) {
  const { lang, setLang, languages, t } = useLanguage();

  return (
    <div style={styles.page}>
      <div style={styles.heroCard}>
        <div style={styles.topBar}>
          <span style={styles.pill}>
            <Sparkles size={14} />
            {t('welcomeBadge')}
          </span>
          <select
            aria-label="Choose welcome language"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            style={styles.langSelect}
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.visualBanner}>
          <div style={styles.sunOrb} />
          <div style={styles.archGroup}>
            <Compass size={34} color="#c2410c" />
            <div>
              <div style={styles.bannerTitle}>
                <bdi>{t('bariVecchiaLabel')} • Piazza Mercantile • Lungomare</bdi>
              </div>
              <div style={styles.bannerSub}>
                <Volume2 size={14} /> <bdi>{t('listenStory')}</bdi> •{' '}
                <MapPin size={14} /> <bdi>{t('mapTab')}</bdi> •{' '}
                <Utensils size={14} /> <bdi>Orecchiette &amp; Focaccia</bdi>
              </div>
            </div>
          </div>
        </div>

        <h1 style={styles.title}><bdi>{t('welcomeTitle')}</bdi></h1>
        <p style={styles.subtitle}><bdi>{t('welcomeSubtitle')}</bdi></p>

        <div style={styles.ctaRow}>
          <button type="button" onClick={onStartExploring} style={styles.primaryBtn}>
            <Compass size={18} />
            <bdi>{t('startExploring')}</bdi>
          </button>
          <button type="button" onClick={onOpenProfile} style={styles.secondaryBtn}>
            <User size={18} />
            <bdi>{t('signInOrProfile')}</bdi>
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #fff7ed 0%, #f0f9ff 55%, #fefce8 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  },
  heroCard: {
    maxWidth: '640px',
    width: '100%',
    background: '#ffffff',
    borderRadius: '24px',
    padding: '26px',
    boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
    border: '1px solid #fed7aa'
  },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '18px'
  },
  pill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#ffedd5',
    color: '#c2410c',
    padding: '6px 12px',
    borderRadius: '999px',
    fontWeight: 700,
    fontSize: '0.85rem'
  },
  langSelect: {
    padding: '8px 12px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    background: '#fffbeb',
    color: '#1e293b',
    fontWeight: 600,
    cursor: 'pointer'
  },
  visualBanner: {
    position: 'relative',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, #fde68a 0%, #bae6fd 100%)',
    borderRadius: '18px',
    padding: '20px',
    marginBottom: '20px',
    border: '1px solid #f59e0b33'
  },
  sunOrb: {
    position: 'absolute',
    right: '-18px',
    top: '-18px',
    width: '86px',
    height: '86px',
    borderRadius: '50%',
    background: 'rgba(251, 146, 60, 0.35)'
  },
  archGroup: { display: 'flex', alignItems: 'center', gap: '14px', position: 'relative' },
  bannerTitle: { fontWeight: 800, color: '#0f172a', fontSize: '1rem' },
  bannerSub: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
    color: '#334155',
    fontSize: '0.85rem',
    marginTop: '6px',
    fontWeight: 600
  },
  title: { margin: '0 0 10px', fontSize: '1.8rem', color: '#0f172a', lineHeight: 1.2 },
  subtitle: { margin: '0 0 22px', color: '#475569', fontSize: '1rem', lineHeight: 1.6 },
  ctaRow: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  primaryBtn: {
    flex: '1 1 220px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    background: '#ea580c',
    color: '#fff',
    border: 'none',
    borderRadius: '14px',
    padding: '14px 18px',
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 8px 18px rgba(234, 88, 12, 0.25)'
  },
  secondaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    background: '#f1f5f9',
    color: '#0f172a',
    border: '1px solid #cbd5e1',
    borderRadius: '14px',
    padding: '14px 18px',
    fontSize: '0.95rem',
    fontWeight: 700,
    cursor: 'pointer'
  }
};