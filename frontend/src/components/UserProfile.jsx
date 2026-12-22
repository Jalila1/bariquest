import { useState } from 'react';
import { Award, CheckCircle } from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { useLanguage } from '../providers/LanguageProvider';

export default function UserProfile() {
  const { user, badges, progress, offlinePoints, isOnline, login, register, logout } = useAuth();
  const { t } = useLanguage();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await register(username, email, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (!user) {
    return (
      <div className="bq-login-card">
        <div className="bq-login-photo">
          <img
            src="/bariquest-logo.png"
            alt="BariQuest"
            className="bq-logo"
          />
          <div>
            <h2 style={styles.photoTitle}>{t('welcomeTitle') || 'BariQuest'}</h2>
            <p style={styles.photoSubtitle}>
              {t('welcomeSubtitle') || 'Basilica trails, lungomare views, and local bites.'}
            </p>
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
          <button type="submit" style={styles.primaryBtn}>
            {isRegister ? t('register') : t('login')}
          </button>
          <p style={styles.hint}>{t('loginRequiredForSync')}</p>
          {offlinePoints > 0 && (
            <div style={styles.pointsBox}>
              <strong>{offlinePoints}</strong> {t('points')} ({t('offlineStatus')})
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            style={styles.linkBtn}
          >
            {isRegister ? t('login') : t('register')}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0 }}>{user.username}</h2>
          <span style={{ color: '#64748b' }}>{user.email}</span>
        </div>
        <button onClick={logout} style={styles.logoutBtn}>{t('logout')}</button>
      </div>

      <div style={styles.pointsBox}>
        <strong>{user.total_points}</strong> {t('points')}
      </div>

      <h3>{t('badges')}</h3>
      {badges.length === 0 ? (
        <p style={{ color: '#64748b' }}>{t('questsTab')} • 0 {t('badges')}</p>
      ) : (
        <div style={styles.grid}>
          {badges.map((b) => (
            <div key={b.id} style={styles.badgeCard}>
              <Award size={20} color="#0284c7" />
              <div>
                <strong>{b.name}</strong>
                <div style={{ fontSize: '0.85rem', color: '#475569' }}>{b.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <h3>{t('questsTab')}</h3>
      {progress.length === 0 ? (
        <p style={{ color: '#64748b' }}>{t('mapTab')}</p>
      ) : (
        <ul style={{ paddingLeft: '18px' }}>
          {progress.map((p) => (
            <li key={p.quest_id} style={{ marginBottom: '6px' }}>
              <CheckCircle size={14} color="#16a34a" style={{ marginInlineEnd: '6px' }} />
              <strong>{p.title}</strong> — {p.status} ({p.score_earned} {t('points')})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: 'rgba(255, 255, 255, 0.96)',
    border: '1px solid #fed7aa',
    borderRadius: '20px',
    padding: '24px',
    maxWidth: '580px',
    margin: '0 auto',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)'
  },
  photoTitle: { margin: '0 0 8px', fontSize: '1.5rem', color: '#ffffff' },
  photoSubtitle: { margin: 0, fontSize: '0.92rem', color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.5 },
  formHeading: { margin: '0 0 16px', fontSize: '1.5rem', color: '#0f172a' },
  input: {
    display: 'block',
    width: '100%',
    padding: '12px 14px',
    marginBottom: '12px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    boxSizing: 'border-box',
    fontSize: '0.95rem'
  },
  primaryBtn: {
    width: '100%',
    padding: '12px',
    background: '#ea580c',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer'
  },
  linkBtn: {
    marginTop: '12px',
    background: 'none',
    border: 'none',
    color: '#0284c7',
    fontWeight: 600,
    cursor: 'pointer',
    alignSelf: 'flex-start',
    padding: 0
  },
  logoutBtn: { background: '#f1f5f9', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 },
  error: { background: '#fee2e2', color: '#991b1b', padding: '8px 12px', borderRadius: '8px', marginBottom: '12px' },
  infoBanner: { background: '#fef3c7', color: '#92400e', padding: '8px 12px', borderRadius: '8px', marginBottom: '12px', fontSize: '0.9rem' },
  hint: { fontSize: '0.82rem', color: '#64748b', marginTop: '10px', marginBottom: 0 },
  pointsBox: { margin: '14px 0', padding: '12px', background: '#e0f2fe', borderRadius: '10px', fontSize: '1.1rem', color: '#0369a1' },
  grid: { display: 'flex', flexDirection: 'column', gap: '8px' },
  badgeCard: { display: 'flex', gap: '10px', alignItems: 'center', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '10px' }
};