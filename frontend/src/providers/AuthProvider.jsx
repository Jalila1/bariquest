import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, enqueueOfflineAction, getQueuedActions, clearQueuedActions } from '../services/api';
import { useLanguage } from './LanguageProvider';

const AuthContext = createContext(null);

const OFFLINE_POINTS_KEY = 'bariquest_offline_points';

export function AuthProvider({ children }) {
  const { lang } = useLanguage();
  const [token, setToken] = useState(() => localStorage.getItem('bariquest_token') || '');
  const [user, setUser] = useState(null);
  const [badges, setBadges] = useState([]);
  const [progress, setProgress] = useState([]);
  const [offlinePoints, setOfflinePoints] = useState(() =>
    Number(localStorage.getItem(OFFLINE_POINTS_KEY) || 0)
  );
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queuedCount, setQueuedCount] = useState(0);

  const refreshQueueCount = useCallback(async () => {
    const items = await getQueuedActions();
    setQueuedCount(items.length);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token || !navigator.onLine) return;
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

    try {
      const report = await api.syncActions(queued, token, lang);
      await clearQueuedActions();
      setQueuedCount(0);
      localStorage.removeItem(OFFLINE_POINTS_KEY);
      setOfflinePoints(0);
      if (report?.profile) {
        setUser(report.profile.user);
        setBadges(report.profile.badges || []);
        setProgress(report.profile.progress || []);
      }
    } catch {
      // Keep queued actions if sync fails temporarily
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
      if (navigator.onLine) {
        refreshProfile();
        flushOfflineQueue();
      }
    } else {
      localStorage.removeItem('bariquest_token');
      setUser(null);
      setBadges([]);
      setProgress([]);
    }
  }, [token, refreshProfile, flushOfflineQueue]);

  const login = async (email, password) => {
    if (!navigator.onLine) {
      throw new Error('You are offline. You can continue playing offline and sign in when reconnected.');
    }
    const res = await api.login({ email, password });
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (username, email, password) => {
    if (!navigator.onLine) {
      throw new Error('You are offline. Connect to the internet to create an account.');
    }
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
    const fallbackPoints = earnedPointsOverride ?? 10;

    if (!navigator.onLine) {
      await enqueueOfflineAction({
        type: 'COMPLETE_QUEST',
        questId,
        selectedOptionIndex,
        questionIndex,
        earnedPoints: fallbackPoints
      });
      await refreshQueueCount();
      const nextOfflinePts = offlinePoints + fallbackPoints;
      setOfflinePoints(nextOfflinePts);
      localStorage.setItem(OFFLINE_POINTS_KEY, String(nextOfflinePts));

      return {
        correct: true,
        offlineQueued: true,
        pointsEarned: fallbackPoints,
        message: token
          ? 'Saved offline! Will sync automatically when reconnected.'
          : 'Saved offline in guest mode! Sign in when online to sync your cloud profile.'
      };
    }

    if (!token) {
      return {
        correct: true,
        guestOnly: true,
        pointsEarned: 0,
        message: 'Answered in guest mode. Sign in to save points to your profile.'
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
        offlinePoints,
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