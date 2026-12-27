import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const API_BASE = 'http://localhost:5000/api';
const HEALTH_URL = 'http://localhost:5000/api/health';
const DB_NAME = 'bariquest-offline';
const STORE_NAME = 'syncQueue';
const AuthContext = createContext(null);

function getQueuedCountFromIndexedDb() {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(0);
      return;
    }

    const req = indexedDB.open(DB_NAME);
    req.onerror = () => resolve(0);
    req.onsuccess = () => {
      const db = req.result;
      const storeName = db.objectStoreNames.contains(STORE_NAME)
        ? STORE_NAME
        : db.objectStoreNames[0];

      if (!storeName) {
        db.close();
        resolve(0);
        return;
      }

      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const countReq = store.count();
      countReq.onsuccess = () => {
        const count = Number(countReq.result) || 0;
        db.close();
        resolve(count);
      };
      countReq.onerror = () => {
        db.close();
        resolve(0);
      };
    };
  });
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('bq_token') || '');
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [queuedCount, setQueuedCount] = useState(0);

  const tokenRef = useRef(token);
  tokenRef.current = token;

  const checkHealth = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOnline(false);
      return false;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(HEALTH_URL, {
        cache: 'no-store',
        signal: controller.signal
      });
      const ok = res.ok;
      setIsOnline(ok);
      return ok;
    } catch {
      setIsOnline(false);
      return false;
    } finally {
      clearTimeout(timer);
    }
  }, []);

  const refreshQueueCount = useCallback(async () => {
    const count = await getQueuedCountFromIndexedDb();
    setQueuedCount(count);
    return count;
  }, []);

  const refreshProfile = useCallback(
    async (activeToken = tokenRef.current) => {
      if (!activeToken) {
        setUser(null);
        setProgress([]);
        setBadges([]);
        return null;
      }

      try {
        const [meRes, progRes] = await Promise.all([
          fetch(`${API_BASE}/auth/me`, {
            cache: 'no-store',
            headers: { Authorization: `Bearer ${activeToken}` }
          }),
          fetch(`${API_BASE}/quests/progress`, {
            cache: 'no-store',
            headers: { Authorization: `Bearer ${activeToken}` }
          })
        ]);

        if (meRes.ok) {
          const meData = await meRes.json().catch(() => ({}));
          const resolvedUser = meData.user || meData;
          setUser((prev) => {
            if (!prev || prev.id !== resolvedUser.id) return resolvedUser;
            const prevPts = Number(prev.total_points ?? 0);
            const nextPts = Number(resolvedUser.total_points ?? 0);
            return {
              ...resolvedUser,
              total_points: Math.max(prevPts, nextPts)
            };
          });
          if (Array.isArray(meData.badges)) {
            setBadges(meData.badges);
          }
          setIsOnline(true);

          if (progRes.ok) {
            const progData = await progRes.json().catch(() => []);
            setProgress(Array.isArray(progData) ? progData : []);
          }
          return resolvedUser;
        }

        if (meRes.status === 401) {
          localStorage.removeItem('bq_token');
          setToken('');
          setUser(null);
          setProgress([]);
          setBadges([]);
          return null;
        }

        await checkHealth();
      } catch (err) {
        console.error('Auth refreshProfile failed:', err);
        await checkHealth();
      }
      return null;
    },
    [checkHealth]
  );

  useEffect(() => {
    let active = true;

    const syncStatus = async () => {
      if (!active) return;
      await Promise.all([checkHealth(), refreshQueueCount()]);
    };

    syncStatus();

    const onOnline = () => {
      syncStatus();
      if (tokenRef.current) {
        refreshProfile(tokenRef.current);
      }
    };
    const onOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    const interval = setInterval(syncStatus, 10000);

    return () => {
      active = false;
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      clearInterval(interval);
    };
  }, [checkHealth, refreshQueueCount, refreshProfile]);

  useEffect(() => {
    if (token) {
      refreshProfile(token);
    } else {
      setUser(null);
      setProgress([]);
      setBadges([]);
    }
  }, [token, refreshProfile]);

  const login = useCallback(
    async (credentialsOrToken, maybeUserOrPassword) => {
      // Support direct session hydration: login(token, userObj)
      if (typeof credentialsOrToken === 'string' && typeof maybeUserOrPassword !== 'string') {
        const newToken = credentialsOrToken;
        if (newToken) {
          localStorage.setItem('bq_token', newToken);
          setToken(newToken);
        }
        if (maybeUserOrPassword) {
          setUser(maybeUserOrPassword);
        }
        if (newToken) {
          await refreshProfile(newToken);
        }
        return maybeUserOrPassword;
      }

      const payload =
        typeof credentialsOrToken === 'object' && credentialsOrToken !== null
          ? credentialsOrToken
          : { email: credentialsOrToken, password: maybeUserOrPassword };

      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Login failed (${res.status})`);
        }

        const newToken = data.token || data.accessToken || '';
        const newUser = data.user || data;

        if (newToken) {
          localStorage.setItem('bq_token', newToken);
          setToken(newToken);
        }
        if (newUser) {
          setUser(newUser);
        }
        if (newToken) {
          await refreshProfile(newToken);
        }

        return data;
      } finally {
        setLoading(false);
      }
    },
    [refreshProfile]
  );

  const register = useCallback(
    async (payloadOrUsername, emailArg, passwordArg) => {
      const payload =
        typeof payloadOrUsername === 'object' && payloadOrUsername !== null
          ? payloadOrUsername
          : {
              username: payloadOrUsername,
              email: emailArg,
              password: passwordArg
            };

      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Registration failed (${res.status})`);
        }

        const newToken = data.token || data.accessToken || '';
        const newUser = data.user || data;

        if (newToken) {
          localStorage.setItem('bq_token', newToken);
          setToken(newToken);
        }
        if (newUser) {
          setUser(newUser);
        }
        if (newToken) {
          await refreshProfile(newToken);
        }

        return data;
      } finally {
        setLoading(false);
      }
    },
    [refreshProfile]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('bq_token');
    setToken('');
    setUser(null);
    setProgress([]);
    setBadges([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        progress,
        badges,
        offlinePoints: 0,
        loading,
        isOnline,
        queuedCount,
        setLoading,
        setUser,
        setProgress,
        login,
        register,
        logout,
        refreshProfile,
        checkHealth,
        refreshQueueCount
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}