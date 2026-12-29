import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const API_BASE = 'http://localhost:5000/api';
const HEALTH_URL = 'http://localhost:5000/api/health';
const WAN_PROBE_URL = 'https://connectivitycheck.gstatic.com/generate_204';
const DB_NAME = 'bariquest-offline';
const STORE_NAME = 'syncQueue';
const FORCE_OFFLINE_KEY = 'bq_force_offline';
const AuthContext = createContext(null);

function isForcedOffline() {
  return typeof localStorage !== 'undefined' && localStorage.getItem(FORCE_OFFLINE_KEY) === '1';
}

async function probeInternet(timeoutMs = 2500) {
  if (isForcedOffline()) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(`${WAN_PROBE_URL}?t=${Date.now()}`, {
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function openOfflineDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
    req.onsuccess = () => resolve(req.result);
  });
}

function readQueueItems() {
  return new Promise((resolve) => {
    openOfflineDb()
      .then((db) => {
        const storeName = db.objectStoreNames.contains(STORE_NAME)
          ? STORE_NAME
          : db.objectStoreNames[0];
        if (!storeName) {
          db.close();
          resolve([]);
          return;
        }
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const items = [];
        const cursorReq = store.openCursor();
        cursorReq.onsuccess = (event) => {
          const cursor = event.target.result;
          if (cursor) {
            items.push({ key: cursor.key, value: cursor.value });
            cursor.continue();
          } else {
            db.close();
            resolve(items);
          }
        };
        cursorReq.onerror = () => {
          db.close();
          resolve([]);
        };
      })
      .catch(() => resolve([]));
  });
}

function deleteQueueItem(key) {
  return new Promise((resolve) => {
    openOfflineDb()
      .then((db) => {
        const storeName = db.objectStoreNames.contains(STORE_NAME)
          ? STORE_NAME
          : db.objectStoreNames[0];
        if (!storeName) {
          db.close();
          resolve(false);
          return;
        }
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const delReq = store.delete(key);
        delReq.onsuccess = () => {
          db.close();
          resolve(true);
        };
        delReq.onerror = () => {
          db.close();
          resolve(false);
        };
      })
      .catch(() => resolve(false));
  });
}

function computeOfflinePoints(items) {
  return items.reduce((sum, { value }) => {
    if (!value || typeof value !== 'object') return sum;
    const pts = Number(
      value.points ??
        value.points_earned ??
        value.payload?.points ??
        value.payload?.points_earned ??
        0
    );
    return sum + (Number.isFinite(pts) ? pts : 0);
  }, 0);
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('bq_token') || '');
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [forceOffline, setForceOfflineState] = useState(() => isForcedOffline());
  const [isOnline, setIsOnline] = useState(() =>
    !isForcedOffline() && (typeof navigator !== 'undefined' ? navigator.onLine : true)
  );
  const [backendReachable, setBackendReachable] = useState(false);
  const [queuedCount, setQueuedCount] = useState(0);
  const [offlinePoints, setOfflinePoints] = useState(0);

  const tokenRef = useRef(token);
  tokenRef.current = token;
  const flushingRef = useRef(false);

  const refreshQueueCount = useCallback(async () => {
    const items = await readQueueItems();
    setQueuedCount(items.length);
    setOfflinePoints(computeOfflinePoints(items));
    return items.length;
  }, []);

  const checkHealth = useCallback(async () => {
    if (isForcedOffline()) {
      setBackendReachable(false);
      setIsOnline(false);
      return false;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    let apiOk = false;
    try {
      const res = await fetch(HEALTH_URL, { cache: 'no-store', signal: controller.signal });
      apiOk = res.ok;
    } catch {
      apiOk = false;
    } finally {
      clearTimeout(timer);
    }

    setBackendReachable(apiOk);
    const wanOk = await probeInternet();
    setIsOnline(wanOk);
    return apiOk;
  }, []);

  const refreshProfile = useCallback(
    async (activeToken = tokenRef.current) => {
      if (!activeToken) {
        setUser(null);
        setProgress([]);
        setBadges([]);
        return null;
      }
      if (isForcedOffline()) {
        setIsOnline(false);
        return null;
      }

      try {
        const headers = { Authorization: `Bearer ${activeToken}` };
        const [meRes, progRes] = await Promise.all([
          fetch(`${API_BASE}/auth/me`, { cache: 'no-store', headers }),
          fetch(`${API_BASE}/quests/progress`, { cache: 'no-store', headers })
        ]);

        if (meRes.ok) {
          const meData = await meRes.json().catch(() => ({}));
          const resolvedUser = meData.user || meData;
          setUser((prev) => {
            if (!prev || prev.id !== resolvedUser.id) return resolvedUser;
            return {
              ...resolvedUser,
              total_points: Math.max(Number(prev.total_points ?? 0), Number(resolvedUser.total_points ?? 0))
            };
          });
          if (Array.isArray(meData.badges)) setBadges(meData.badges);
          if (progRes.ok) {
            const progData = await progRes.json().catch(() => []);
            setProgress(Array.isArray(progData) ? progData : []);
          }
          setBackendReachable(true);
          return resolvedUser;
        }

        if (meRes.status === 401) {
          localStorage.removeItem('bq_token');
          setToken('');
          setUser(null);
          setProgress([]);
          setBadges([]);
        }
      } catch {
        setBackendReachable(false);
      }
      return null;
    },
    []
  );

  const flushSyncQueue = useCallback(async () => {
    if (flushingRef.current || isForcedOffline()) return 0;
    const wanOk = await probeInternet();
    setIsOnline(wanOk);
    if (!wanOk) return 0;

    flushingRef.current = true;
    let synced = 0;
    try {
      const items = await readQueueItems();
      if (!items.length) {
        await refreshQueueCount();
        return 0;
      }
      const activeToken = tokenRef.current;

      for (const { key, value } of items) {
        if (isForcedOffline() || !(await probeInternet(1500))) break;
        const endpoint = value?.endpoint || value?.url;
        if (!endpoint) {
          await deleteQueueItem(key);
          continue;
        }
        const fullUrl = endpoint.startsWith('http')
          ? endpoint
          : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
        try {
          const res = await fetch(fullUrl, {
            method: value?.method || 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(value?.headers || {}),
              ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {})
            },
            body:
              value?.body !== undefined
                ? typeof value.body === 'string'
                  ? value.body
                  : JSON.stringify(value.body)
                : value?.payload !== undefined
                  ? JSON.stringify(value.payload)
                  : undefined
          });
          if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429)) {
            await deleteQueueItem(key);
            synced += 1;
          } else {
            break;
          }
        } catch {
          break;
        }
      }

      await refreshQueueCount();
      if (synced > 0 && activeToken) await refreshProfile(activeToken);
    } finally {
      flushingRef.current = false;
    }
    return synced;
  }, [refreshQueueCount, refreshProfile]);

  const setForceOffline = useCallback(
    async (enabled) => {
      const next = Boolean(enabled);
      if (typeof localStorage !== 'undefined') {
        if (next) localStorage.setItem(FORCE_OFFLINE_KEY, '1');
        else localStorage.removeItem(FORCE_OFFLINE_KEY);
      }
      setForceOfflineState(next);
      if (next) {
        setIsOnline(false);
        await refreshQueueCount();
        return false;
      }
      const apiOk = await checkHealth();
      await refreshQueueCount();
      if (apiOk) await flushSyncQueue();
      return apiOk;
    },
    [checkHealth, refreshQueueCount, flushSyncQueue]
  );

  useEffect(() => {
    let active = true;

    const tick = async () => {
      if (!active) return;
      if (isForcedOffline()) {
        setIsOnline(false);
        await refreshQueueCount();
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setIsOnline(false);
        await refreshQueueCount();
        return;
      }
      const [apiOk] = await Promise.all([checkHealth(), refreshQueueCount()]);
      if (apiOk && active) await flushSyncQueue();
    };

    const onOffline = () => setIsOnline(false);
    const onOnline = () => {
      tick();
      if (tokenRef.current) refreshProfile(tokenRef.current);
    };

    tick();
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    const interval = setInterval(tick, 5000);

    return () => {
      active = false;
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      clearInterval(interval);
    };
  }, [checkHealth, refreshQueueCount, flushSyncQueue, refreshProfile]);

  useEffect(() => {
    if (token) refreshProfile(token);
  }, [token, refreshProfile]);

  const login = useCallback(
    async (credentialsOrToken, maybeUserOrPassword) => {
      if (typeof credentialsOrToken === 'string' && typeof maybeUserOrPassword !== 'string') {
        if (credentialsOrToken) {
          localStorage.setItem('bq_token', credentialsOrToken);
          setToken(credentialsOrToken);
        }
        if (maybeUserOrPassword) setUser(maybeUserOrPassword);
        if (credentialsOrToken) await refreshProfile(credentialsOrToken);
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
        if (!res.ok) throw new Error(data.error || `Login failed (${res.status})`);
        const newToken = data.token || data.accessToken || '';
        if (newToken) {
          localStorage.setItem('bq_token', newToken);
          setToken(newToken);
        }
        if (data.user || data) setUser(data.user || data);
        if (newToken) await refreshProfile(newToken);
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
          : { username: payloadOrUsername, email: emailArg, password: passwordArg };
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Registration failed (${res.status})`);
        const newToken = data.token || data.accessToken || '';
        if (newToken) {
          localStorage.setItem('bq_token', newToken);
          setToken(newToken);
        }
        if (data.user || data) setUser(data.user || data);
        if (newToken) await refreshProfile(newToken);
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
        offlinePoints,
        loading,
        isOnline,
        backendReachable,
        forceOffline,
        queuedCount,
        setLoading,
        setUser,
        setProgress,
        login,
        register,
        logout,
        refreshProfile,
        checkHealth,
        refreshQueueCount,
        flushSyncQueue,
        setForceOffline
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}