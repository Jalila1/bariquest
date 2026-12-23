import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API_BASE = 'http://localhost:5000/api';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('bq_token') || '');
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshProfile = useCallback(async (activeToken = token) => {
    if (!activeToken) {
      setUser(null);
      setProgress([]);
      return null;
    }

    try {
      const [meRes, progRes] = await Promise.all([
        fetch(`${API_BASE}/auth/me`, {
          headers: { Authorization: `Bearer ${activeToken}` }
        }),
        fetch(`${API_BASE}/quests/progress`, {
          headers: { Authorization: `Bearer ${activeToken}` }
        })
      ]);

      if (meRes.ok) {
        const meData = await meRes.json();
        setUser(meData.user || meData);
      } else if (meRes.status === 401) {
        localStorage.removeItem('bq_token');
        setToken('');
        setUser(null);
        setProgress([]);
        return null;
      }

      if (progRes.ok) {
        const progData = await progRes.json();
        setProgress(Array.isArray(progData) ? progData : []);
      }
    } catch (err) {
      console.error('Auth refreshProfile failed:', err);
    }
    return null;
  }, [token]);

  useEffect(() => {
    if (token) {
      refreshProfile(token);
    }
  }, [token, refreshProfile]);

  const login = useCallback((newToken, newUser) => {
    if (newToken) {
      localStorage.setItem('bq_token', newToken);
      setToken(newToken);
    }
    if (newUser) {
      setUser(newUser);
    }
    if (newToken) {
      refreshProfile(newToken);
    }
  }, [refreshProfile]);

  const logout = useCallback(() => {
    localStorage.removeItem('bq_token');
    setToken('');
    setUser(null);
    setProgress([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        progress,
        loading,
        setLoading,
        setUser,
        setProgress,
        login,
        logout,
        refreshProfile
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