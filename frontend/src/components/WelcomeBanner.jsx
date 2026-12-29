import { Compass, X } from 'lucide-react';

export default function WelcomeBanner({ user, onStartMissions, onDismiss }) {
  const displayName = user?.username ? `, ${user.username}` : '';

  return (
    <section style={styles.banner} aria-label="Welcome">
      <div style={styles.left}>
        <div style={styles.iconWrap}>
          <Compass size={22} color="#ea580c" />
        </div>
        <div>
          <h2 style={styles.title}>Benvenuto a BariQuest{displayName}!</h2>
          <p style={styles.text}>
            Esplora Bari Vecchia, scopri i monumenti, rispondi ai quiz e raccogli tutti i timbri — anche offline.
          </p>
        </div>
      </div>

      <div style={styles.actions}>
        {onStartMissions && (
          <button type="button" onClick={onStartMissions} style={styles.ctaBtn}>
            Inizia ora
          </button>
        )}
        {onDismiss && (
          <button type="button" onClick={onDismiss} style={styles.closeBtn} aria-label="Close welcome banner">
            <X size={16} />
          </button>
        )}
      </div>
    </section>
  );
}

const styles = {
  banner: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '14px',
    padding: '16px 20px',
    marginBottom: '16px',
    borderRadius: '18px',
    background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
    color: '#fffbeb',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)'
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    flex: '1 1 260px'
  },
  iconWrap: {
    width: '44px',
    height: '44px',
    borderRadius: '14px',
    background: '#ffedd5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  title: {
    margin: '0 0 4px',
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#ffffff'
  },
  text: {
    margin: 0,
    fontSize: '0.9rem',
    color: '#fde68a',
    lineHeight: 1.4
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  ctaBtn: {
    background: '#ea580c',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '9px 16px',
    fontSize: '0.88rem',
    fontWeight: 700,
    cursor: 'pointer'
  },
  closeBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(255, 255, 255, 0.12)',
    color: '#e2e8f0',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  }
};