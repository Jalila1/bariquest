import { useState } from 'react';
import { Award, CheckCircle, Lock, Printer, LogOut, Compass } from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { useLanguage } from '../providers/LanguageProvider';

export default function UserProfile({
  quests = [],
  progress: propProgress = [],
  onOpenCertificate = null,
  onLogin = null
}) {
  const {
    user,
    badges = [],
    progress: authProgress = [],
    offlinePoints = 0,
    isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true,
    loading = false,
    login,
    register,
    logout
  } = useAuth();
  const { t } = useLanguage();

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [logoBroken, setLogoBroken] = useState(false);

  const activeProgress =
    Array.isArray(authProgress) && authProgress.length > 0 ? authProgress : propProgress;

  const completedCount = activeProgress.filter((p) => p.status === 'completed').length;
  const totalQuests = quests.length;
  const allQuestsCompleted =
    totalQuests > 0
      ? quests.every((q) =>
          activeProgress.some((p) => p.quest_id === q.id && p.status === 'completed')
        )
      : Boolean(user?.allQuestsCompleted);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      let authData = null;
      if (isRegister) {
        authData = await register({
          username: username.trim(),
          email: email.trim(),
          password
        });
      } else {
        authData = await login({
          email: email.trim(),
          password
        });
      }
      const nextUser = authData?.user || authData;
      if (nextUser && typeof nextUser === 'object') {
        onLogin?.(nextUser);
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed.');
    }
  };

  if (!user) {
    return (
      <div className="bq-login-card">
        <div className="bq-login-photo">
          <div style={styles.logoTile} aria-hidden="true">
            {!logoBroken ? (
              <img
                src="/bariquest-logo.png"
                alt="BariQuest"
                className="bq-logo"
                style={styles.logoImg}
                onError={() => setLogoBroken(true)}
              />
            ) : (
              <Compass size={28} color="#c05a37" />
            )}
          </div>
          <div>
            <h2 style={styles.photoTitle}>{t('welcomeTitle')}</h2>
            <p style={styles.photoSubtitle}>{t('welcomeSubtitle')}</p>
          </div>
        </div>

        <form onSubmit={handleAuth} className="bq-login-form-wrap">
          <h2 style={styles.formHeading}>{isRegister ? t('register') : t('login')}</h2>
          {!isOnline && <div style={styles.infoBanner}>{t('offlineBanner')}</div>}
          {error && <div style={styles.error}>{error}</div>}
          {isRegister && (
            <input
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={styles.input}
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />
          <button type="submit" disabled={loading} style={styles.primaryBtn}>
            {loading ? '...' : isRegister ? t('register') : t('login')}
          </button>
          <p style={styles.hint}>{t('loginRequiredForSync')}</p>
          {offlinePoints > 0 && (
            <div style={styles.pointsBox}>
              <strong>{offlinePoints}</strong> {t('points')} ({t('offlineStatus')})
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setError('');
              setIsRegister(!isRegister);
            }}
            style={styles.linkBtn}
          >
            {isRegister ? t('login') : t('register')}
          </button>
        </form>
      </div>
    );
  }

  const displayName = user.username || user.email;

  return (
    <div style={styles.profileWrap}>
      <div style={styles.profileCard}>
        <div style={styles.profileHeader}>
          <div style={styles.identityRow}>
            <div style={styles.avatarBadge} aria-hidden="true">
              {!logoBroken ? (
                <img
                  src="/bariquest-logo.png"
                  alt=""
                  style={styles.avatarImg}
                  onError={() => setLogoBroken(true)}
                />
              ) : (
                <Compass size={20} color="#c05a37" />
              )}
            </div>
            <div>
              <h2 style={{ margin: 0, color: '#2b241d' }}>{displayName}</h2>
              <p style={{ margin: '4px 0 0', color: '#6b5e52', fontSize: '0.9rem' }}>
                {user.email} • {isOnline ? t('onlineStatus') : t('offlineStatus')}
              </p>
            </div>
          </div>
          <button type="button" onClick={logout} style={styles.logoutBtn}>
            <LogOut size={16} />
            {t('logout')}
          </button>
        </div>

        <div style={styles.statsGrid}>
          <div style={styles.statBox}>
            <span style={styles.statLabel}>{t('totalXp')}</span>
            <strong style={styles.statValue}>{user.total_points ?? 0}</strong>
          </div>
          <div style={styles.statBox}>
            <span style={styles.statLabel}>{t('questsCompleted')}</span>
            <strong style={styles.statValue}>
              {completedCount} / {totalQuests || '—'}
            </strong>
          </div>
        </div>

        {badges.length > 0 && (
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>{t('badges')}</h3>
            <div style={styles.badgeGrid}>
              {badges.map((b) => (
                <div key={b.id || b.name} style={styles.badgeItem}>
                  <CheckCircle size={16} color="#1b7f4b" />
                  <span>{b.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bq-certificate-section no-print" style={styles.certCard}>
        <div style={styles.certHeader}>
          <Award size={24} color={allQuestsCompleted ? '#c05a37' : '#6b5e52'} />
          <h3 style={{ margin: 0, color: '#2b241d' }}>{t('certificateTitle')}</h3>
        </div>

        {allQuestsCompleted ? (
          <div className="bq-certificate-printable" style={styles.certBody}>
            <p style={{ margin: '8px 0', color: '#3c3228' }}>
              {t('certificateBody', {
                name: displayName,
                points: user.total_points ?? 0
              })}
            </p>
            <button
              type="button"
              onClick={() => onOpenCertificate?.()}
              style={styles.printBtn}
              className="bq-no-print"
            >
              <Printer size={16} />
              {t('printPdf')}
            </button>
          </div>
        ) : (
          <div style={styles.certLocked}>
            <Lock size={18} color="#6b5e52" />
            <span>
              {t('certificateLocked', {
                completed: completedCount,
                total: totalQuests || '?'
              })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  logoTile: {
    width: '60px',
    height: '60px',
    borderRadius: '16px',
    background: '#fff7ed',
    border: '1px solid #fed7aa',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden'
  },
  logoImg: {
    width: '44px',
    height: '44px',
    objectFit: 'contain'
  },
  identityRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  avatarBadge: {
    width: '44px',
    height: '44px',
    borderRadius: '14px',
    background: '#fff7ed',
    border: '1px solid #fed7aa',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden'
  },
  avatarImg: {
    width: '32px',
    height: '32px',
    objectFit: 'contain'
  },
  photoTitle: { margin: 0, fontSize: '1.6rem', color: '#2b241d' },
  photoSubtitle: { margin: '6px 0 0', fontSize: '0.92rem', color: '#6b5e52' },
  formHeading: { margin: '0 0 12px', color: '#2b241d' },
  infoBanner: {
    background: '#fef3c7',
    color: '#92400e',
    padding: '8px 12px',
    borderRadius: '10px',
    marginBottom: '10px',
    fontSize: '0.85rem',
    fontWeight: 600
  },
  error: {
    background: '#fee2e2',
    color: '#991b1b',
    padding: '8px 12px',
    borderRadius: '10px',
    marginBottom: '10px',
    fontSize: '0.85rem',
    fontWeight: 600
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    marginBottom: '10px',
    borderRadius: '10px',
    border: '1px solid #e6dccb',
    boxSizing: 'border-box'
  },
  primaryBtn: {
    width: '100%',
    padding: '10px 14px',
    background: '#c05a37',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  hint: { fontSize: '0.82rem', color: '#6b5e52', marginTop: '10px' },
  pointsBox: {
    marginTop: '8px',
    padding: '8px 10px',
    background: '#f1ebe1',
    borderRadius: '10px',
    fontSize: '0.85rem'
  },
  linkBtn: {
    marginTop: '10px',
    background: 'transparent',
    border: 'none',
    color: '#c05a37',
    fontWeight: 700,
    cursor: 'pointer',
    padding: 0
  },
  profileWrap: { display: 'flex', flexDirection: 'column', gap: '16px' },
  profileCard: {
    background: '#ffffff',
    border: '1px solid #e6dccb',
    borderRadius: '18px',
    padding: '20px'
  },
  profileHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap'
  },
  logoutBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#f1ebe1',
    border: '1px solid #e6dccb',
    borderRadius: '10px',
    padding: '8px 12px',
    fontWeight: 700,
    color: '#2b241d',
    cursor: 'pointer'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '12px',
    marginTop: '16px'
  },
  statBox: {
    background: '#f8f5f0',
    border: '1px solid #e6dccb',
    borderRadius: '12px',
    padding: '12px'
  },
  statLabel: { fontSize: '0.78rem', color: '#6b5e52', display: 'block' },
  statValue: { fontSize: '1.35rem', color: '#2b241d' },
  section: { marginTop: '16px' },
  sectionTitle: { margin: '0 0 8px', fontSize: '1rem', color: '#2b241d' },
  badgeGrid: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  badgeItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#e7f6ee',
    border: '1px solid #b7e4c7',
    borderRadius: '999px',
    padding: '6px 12px',
    fontSize: '0.84rem',
    fontWeight: 600,
    color: '#1b7f4b'
  },
  certCard: {
    background: '#fffdf9',
    border: '1px solid #e6dccb',
    borderRadius: '18px',
    padding: '20px'
  },
  certHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
  certBody: { marginTop: '8px' },
  certLocked: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#6b5e52',
    fontSize: '0.9rem'
  },
  printBtn: {
    marginTop: '12px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#c05a37',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '10px 16px',
    fontWeight: 700,
    cursor: 'pointer'
  }
};