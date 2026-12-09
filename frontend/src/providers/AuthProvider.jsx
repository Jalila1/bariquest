import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, enqueueOfflineAction, getQueuedActions, clearQueuedActions } from '../services/api';
import { useLanguage } from './LanguageProvider';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { lang } = useLanguage();
  const [token, setToken] = useState(() => localStorage.getItem('bariquest_token') || '');
  const [user, setUser] = useState(null);
  const [badges, setBadges] = useState([]);
  const [progress, setProgress] = useState([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queuedCount, setQueuedCount] = useState(0);

  const refreshQueueCount = useCallback(async () => {
    const items = await getQueuedActions();
    setQueuedCount(items.length);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    try {
      const [profile, prog] = await Promise.all([
        api.getProfile(token),
        api.getProgress(token)
      ]);
      setUser(profile);
      setBadges(profile.badges || []);
      setProgress(prog || []);
    } catch {
      // Offline or expired token
    }
  }, [token]);

  const flushOfflineQueue = useCallback(async () => {
    if (!token || !navigator.onLine) return;
    const queued = await getQueuedActions();
    if (queued.length === 0) return;

    const report = await api.syncActions(queued, token, lang);
    await clearQueuedActions();
    setQueuedCount(0);
    if (report?.profile) {
      setUser(report.profile.user);
      setBadges(report.profile.badges || []);
      setProgress(report.profile.progress || []);
    }
  }, [token, lang]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      flushOfflineQueue();
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    refreshQueueCount();
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [flushOfflineQueue, refreshQueueCount]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('bariquest_token', token);
      refreshProfile();
      flushOfflineQueue();
    } else {
      localStorage.removeItem('bariquest_token');
      setUser(null);
      setBadges([]);
      setProgress([]);
    }
  }, [token, refreshProfile, flushOfflineQueue]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (username, email, password) => {
    const res = await api.register({ username, email, password });
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => setToken('');

  const submitQuestAnswer = async (
    questId,
    selectedOptionIndex,
    questionIndex = 0,
    earnedPointsOverride = null
  ) => {
    if (!token) {
      throw new Error('Please sign in first to record quest points.');
    }

    if (!navigator.onLine) {
      await enqueueOfflineAction({
        type: 'COMPLETE_QUEST',
        questId,
        selectedOptionIndex,
        questionIndex,
        earnedPoints: earnedPointsOverride
      });
      await refreshQueueCount();
      return {
        correct: true,
        offlineQueued: true,
        pointsEarned: earnedPointsOverride || 0,
        message: 'Saved offline! Will sync automatically when reconnected.'
      };
    }

    const result = await api.completeQuest(
      questId,
      selectedOptionIndex,
      token,
      lang,
      questionIndex,
      earnedPointsOverride
    );
    if (result.correct) {
      await refreshProfile();
    }
    return result;
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        badges,
        progress,
        isOnline,
        queuedCount,
        login,
        register,
        logout,
        submitQuestAnswer,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
