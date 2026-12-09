import { useState } from 'react';
import { Award, CheckCircle } from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { useLanguage } from '../providers/LanguageProvider';

export default function UserProfile() {
  const { user, badges, progress, login, register, logout } = useAuth();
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
      <form onSubmit={handleAuth} style={styles.card}>
        <h2>{isRegister ? 'Create Explorer Account' : 'Explorer Sign In'}</h2>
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
          {isRegister ? 'Register' : 'Sign In'}
        </button>
        <button
          type="button"
          onClick={() => setIsRegister(!isRegister)}
          style={styles.linkBtn}
        >
          {isRegister ? 'Already have an account? Sign in' : 'New explorer? Create account'}
        </button>
      </form>
    );
  }

  return (
    <div style={styles.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0 }}>{user.username}</h2>
          <span style={{ color: '#64748b' }}>{user.email}</span>
        </div>
        <button onClick={logout} style={styles.logoutBtn}>Sign Out</button>
      </div>

      <div style={styles.pointsBox}>
        <strong>{user.total_points}</strong> {t('points')}
      </div>

      <h3>{t('badges')}</h3>
      {badges.length === 0 ? (
        <p style={{ color: '#64748b' }}>Complete a quest to earn your first badge!</p>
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

      <h3>Completed & Active Missions</h3>
      {progress.length === 0 ? (
        <p style={{ color: '#64748b' }}>No missions started yet.</p>
      ) : (
        <ul style={{ paddingLeft: '18px' }}>
          {progress.map((p) => (
            <li key={p.quest_id} style={{ marginBottom: '6px' }}>
              <CheckCircle size={14} color="#16a34a" style={{ marginRight: '6px' }} />
              <strong>{p.title}</strong> — {p.status} ({p.score_earned} pts)
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  card: { background: '#fff', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '20px', maxWidth: '520px' },
  input: { display: 'block', width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' },
  primaryBtn: { width: '100%', padding: '10px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' },
  linkBtn: { marginTop: '10px', background: 'none', border: 'none', color: '#0284c7', cursor: 'pointer' },
  logoutBtn: { background: '#f1f5f9', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer' },
  error: { background: '#fee2e2', color: '#991b1b', padding: '8px', borderRadius: '8px', marginBottom: '10px' },
  pointsBox: { margin: '14px 0', padding: '12px', background: '#e0f2fe', borderRadius: '8px', fontSize: '1.1rem', color: '#0369a1' },
  grid: { display: 'flex', flexDirection: 'column', gap: '8px' },
  badgeCard: { display: 'flex', gap: '10px', alignItems: 'center', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px' }
};
