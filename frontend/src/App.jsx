import { useEffect, useState, useCallback } from 'react';
import './App.css';
import Header from './components/Header';
import Navigation from './components/Navigation';
import WelcomeScreen from './components/WelcomeScreen';
import MapView from './components/MapView';
import LocationCard from './components/LocationCard';
import QuizModal from './components/QuizModal';
import UserProfile from './components/UserProfile';
import { useGeolocation, haversineMeters } from './hooks/useGeolocation';
import { useVoiceGuide } from './hooks/useVoiceGuide';
import { useLanguage } from './providers/LanguageProvider';
import { useAuth } from './providers/AuthProvider';
import { playArrival, playWin, playWrong } from './utils/sfx';

const API_BASE = 'http://localhost:5000/api';

function getQuestQuestionCount(quest) {
  if (!quest) return 0;
  if (Array.isArray(quest.questions) && quest.questions.length > 0) {
    return quest.questions.length;
  }
  if (typeof quest.questions_json === 'string' && quest.questions_json.trim()) {
    try {
      const parsed = JSON.parse(quest.questions_json);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.length;
    } catch {
      // Fall back below
    }
  }
  return 1;
}

export default function App() {
  const { lang, t } = useLanguage();
  const { user: authUser, progress: authProgress, refreshProfile } = useAuth();
  const voice = useVoiceGuide(lang);

  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState('map');
  const [pois, setPois] = useState([]);
  const [quests, setQuests] = useState([]);
  const [progress, setProgress] = useState([]);
  const [user, setUser] = useState(null);

  const [selectedPoi, setSelectedPoi] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [justArrivedPoiId, setJustArrivedPoiId] = useState(null);
  const [arrivalToast, setArrivalToast] = useState('');
  const [sfxMuted, setSfxMuted] = useState(
    () => localStorage.getItem('bq_sfx_muted') === '1'
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const toggleMute = () => {
    setSfxMuted((prev) => {
      const next = !prev;
      localStorage.setItem('bq_sfx_muted', next ? '1' : '0');
      return next;
    });
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [poisRes, questsRes] = await Promise.all([
        fetch(`${API_BASE}/pois?lang=${encodeURIComponent(lang)}`),
        fetch(`${API_BASE}/quests?lang=${encodeURIComponent(lang)}`)
      ]);

      const poisData = poisRes.ok ? await poisRes.json() : [];
      const questsData = questsRes.ok ? await questsRes.json() : [];

      setPois(Array.isArray(poisData) ? poisData : []);
      setQuests(Array.isArray(questsData) ? questsData : []);

      if (Array.isArray(poisData) && poisData.length > 0) {
        setSelectedPoi((prev) => {
          if (!prev) return poisData[0];
          return poisData.find((p) => p.id === prev.id) || poisData[0];
        });
      }
    } catch {
      setError('Could not load BariQuest data. Make sure the backend is running on http://localhost:5000.');
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (Array.isArray(authProgress) && authProgress.length > 0) {
      setProgress(authProgress);
    }
  }, [authProgress]);

  useEffect(() => {
    if (!justArrivedPoiId) return;
    const poi = pois.find((p) => p.id === justArrivedPoiId);
    if (!poi) return;
    setArrivalToast(poi.name);
    if (!sfxMuted) playArrival();
    const timer = setTimeout(() => setArrivalToast(''), 4000);
    return () => clearTimeout(timer);
  }, [justArrivedPoiId, pois, sfxMuted]);

  const handleEnterPoi = useCallback(
    (poi) => {
      if (!poi) return;
      setSelectedPoi(poi);
      setJustArrivedPoiId(poi.id);
    },
    []
  );

  const { position, simulateMoveTo } = useGeolocation(pois, handleEnterPoi);

  const handleOpenStory = useCallback(
    (poi) => {
      if (!poi) return;
      setSelectedPoi(poi);
      setActiveTab('map');

      const textToSpeak = `${poi.name}. ${poi.story || poi.description || ''}`.trim();
      if (textToSpeak && voice?.speak) {
        voice.stopSpeaking?.();
        voice.speak(textToSpeak);
      }

      setTimeout(() => {
        document.getElementById('location-card-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest'
        });
      }, 80);
    },
    [voice]
  );

  const handleOpenQuiz = useCallback((quest, poi) => {
    if (poi) setSelectedPoi(poi);
    if (quest) setActiveQuiz(quest);
  }, []);

  const handleCloseQuiz = useCallback(() => {
    setActiveQuiz(null);
    setJustArrivedPoiId(null);
    setArrivalToast('');
  }, []);

  const handleSimulateArrival = useCallback(
    (poi) => {
      if (!poi) return;
      simulateMoveTo(poi);
      setSelectedPoi(poi);
      setJustArrivedPoiId(poi.id);
      const textToSpeak = `${poi.name}. ${poi.story || poi.description || ''}`.trim();
      if (textToSpeak && voice?.speak) {
        voice.stopSpeaking?.();
        voice.speak(textToSpeak);
      }
    },
    [simulateMoveTo, voice]
  );

  const handleQuizComplete = useCallback(
    async ({
      quest,
      earnedPoints,
      totalPoints: backendTotalPoints,
      passed,
      correctCount,
      totalQuestions
    }) => {
      if (!quest) return null;

      if (!sfxMuted) {
        if (passed) playWin();
        else playWrong();
      }

      const qTotal = Math.max(1, Number(totalQuestions || getQuestQuestionCount(quest) || 1));
      const qDone = Math.max(0, Number(correctCount || 0));
      const isFullMastery = qDone >= qTotal;

      setProgress((prev) => {
        const existingIdx = prev.findIndex((p) => p.quest_id === quest.id);
        const entry = {
          quest_id: quest.id,
          status: isFullMastery ? 'completed' : 'in_progress',
          answered_count: qDone,
          total_questions: qTotal,
          points_earned: earnedPoints ?? 0
        };
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = entry;
          return updated;
        }
        return [...prev, entry];
      });

      if (typeof backendTotalPoints === 'number') {
        setUser((prev) =>
          prev ? { ...prev, total_points: backendTotalPoints } : prev
        );
      }

      await refreshProfile?.();

      return {
        correct: passed,
        points_earned: earnedPoints ?? 0,
        totalPoints: backendTotalPoints,
        message: isFullMastery
          ? `Bravissimo! ${qDone}/${qTotal} correct!`
          : `Saved ${qDone}/${qTotal} (${Math.round((qDone / qTotal) * 100)}%).`
      };
    },
    [sfxMuted, refreshProfile]
  );

  const getQuestPct = useCallback(
    (quest) => {
      if (!quest) return 0;
      const totalQ = Math.max(1, getQuestQuestionCount(quest));
      const row = progress.find((p) => p.quest_id === quest.id);
      if (!row) return 0;

      if (typeof row.answered_count === 'number') {
        const denom = Math.max(1, Number(row.total_questions || totalQ));
        return Math.min(100, Math.round((Number(row.answered_count) / denom) * 100));
      }
      if (Array.isArray(row.completed_questions)) {
        return Math.min(100, Math.round((row.completed_questions.length / totalQ) * 100));
      }
      return row.status === 'completed' ? 100 : 0;
    },
    [progress]
  );

  const completedQuestIds = new Set(
    quests.filter((q) => getQuestPct(q) >= 100).map((q) => q.id)
  );

  const localPoints = progress.reduce(
    (sum, p) => sum + Number(p.points_earned || 0),
    0
  );
  const totalPoints =
    typeof authUser?.total_points === 'number'
      ? authUser.total_points
      : typeof user?.total_points === 'number'
        ? user.total_points
        : localPoints;

  const completedCount = completedQuestIds.size;
  const totalQuests = quests.length;
  const xpPct = totalQuests > 0 ? Math.round((completedCount / totalQuests) * 100) : 0;

  const rank =
    totalPoints >= 600
      ? 'Custode di San Nicola'
      : totalPoints >= 300
        ? 'Bari Chronicler'
        : totalPoints >= 100
          ? 'Vicolo Scout'
          : 'Visitor';

  const nearestPoi =
    position && pois.length > 0
      ? pois
          .map((p) => ({
            ...p,
            dist: haversineMeters(
              position.latitude,
              position.longitude,
              p.latitude,
              p.longitude
            )
          }))
          .sort((a, b) => a.dist - b.dist)[0]
      : null;

  const selectedQuest = selectedPoi
    ? quests.find((q) => q.poi_id === selectedPoi.id) || null
    : null;

  if (showWelcome) {
    return (
      <WelcomeScreen
        onStartExploring={() => {
          setShowWelcome(false);
          setActiveTab('map');
        }}
        onOpenProfile={() => {
          setShowWelcome(false);
          setActiveTab('profile');
        }}
      />
    );
  }

  return (
    <div className="bq-shell">
      <Header onGoWelcome={() => setShowWelcome(true)} />
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="bq-main">
        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#991b1b',
              padding: '12px 16px',
              borderRadius: '14px',
              marginBottom: '14px',
              fontWeight: 700
            }}
          >
            {error}
          </div>
        )}

        <div className="bq-hud">
          <div className="bq-hud-rank">
            <span className="bq-hud-badge">{rank}</span>
            <span>{totalPoints} XP</span>
          </div>

          <div className="bq-xp-wrap">
            <div className="bq-xp-label">
              <span>Campaign Progress</span>
              <span>
                {completedCount}/{totalQuests} Stamps ({xpPct}%)
              </span>
            </div>
            <div className="bq-xp-track">
              <div className="bq-xp-fill" style={{ width: `${xpPct}%` }} />
            </div>
          </div>

          <div className="bq-hud-stats">
            {nearestPoi && (
              <span>
                Nearest: <bdi>{nearestPoi.name}</bdi> ({Math.round(nearestPoi.dist)}m)
              </span>
            )}
            <button type="button" className="bq-sfx-btn" onClick={toggleMute}>
              {sfxMuted ? 'SFX Off' : 'SFX On'}
            </button>
          </div>
        </div>

        {arrivalToast && (
          <div className="bq-arrival-toast">
            <span>
              Signal locked: <strong><bdi>{arrivalToast}</bdi></strong> — Quest ready!
            </span>
            <button
              type="button"
              className="bq-sfx-btn"
              onClick={() => setArrivalToast('')}
            >
              OK
            </button>
          </div>
        )}

        {activeTab === 'map' && (
          <>
            <MapView
              pois={pois}
              quests={quests}
              progress={progress}
              userPosition={position}
              selectedPoi={selectedPoi}
              onSelectPoi={(poi) => {
                setSelectedPoi(poi);
                setJustArrivedPoiId(null);
              }}
              onOpenStory={handleOpenStory}
              onOpenQuiz={handleOpenQuiz}
            />

            <div className="bq-node-grid">
              {pois.map((poi) => {
                const isSelected = selectedPoi?.id === poi.id;
                const poiQuests = quests.filter((q) => q.poi_id === poi.id);
                const pct =
                  poiQuests.length > 0
                    ? Math.round(
                        poiQuests.reduce((sum, q) => sum + getQuestPct(q), 0) /
                          poiQuests.length
                      )
                    : 0;
                const isStamped = poiQuests.length > 0 && pct >= 100;
                const distMeters = position
                  ? Math.round(
                      haversineMeters(
                        position.latitude,
                        position.longitude,
                        poi.latitude,
                        poi.longitude
                      )
                    )
                  : null;

                return (
                  <button
                    key={poi.id}
                    type="button"
                    onClick={() => {
                      setSelectedPoi(poi);
                      setJustArrivedPoiId(null);
                    }}
                    className={`bq-node-card ${isSelected ? 'is-active' : ''} ${
                      isStamped ? 'is-stamped' : ''
                    }`}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f172a' }}>
                      <bdi>{poi.name}</bdi>
                    </div>
                    {distMeters !== null && (
                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                        {distMeters} m away
                      </div>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                        marginTop: '6px'
                      }}
                    >
                      <span
                        className={`bq-node-tag ${
                          isStamped ? 'stamped' : isSelected ? 'active' : ''
                        }`}
                      >
                        {isStamped ? 'STAMPED' : isSelected ? 'ACTIVE' : 'EXPLORE'}
                      </span>
                      <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#475569' }}>
                        {pct}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {!loading && selectedPoi && (
              <div id="location-card-section">
                <LocationCard
                  poi={selectedPoi}
                  quest={selectedQuest}
                  isCompletedOpen={selectedQuest ? completedQuestIds.has(selectedQuest.id) : false}
                  userPosition={position}
                  justArrived={justArrivedPoiId === selectedPoi.id}
                  voice={voice}
                  onSimulateArrival={handleSimulateArrival}
                  onOpenQuiz={() => {
                    if (selectedQuest) {
                      setActiveQuiz(selectedQuest);
                    }
                  }}
                />
              </div>
            )}
          </>
        )}

        {activeTab === 'missions' && (
          <div>
            <div className="bq-mission-header">
              <div>
                <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>
                  Bari Campaign Board
                </strong>
                <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                  {completedCount} of {totalQuests} missions stamped
                </div>
              </div>
              <span className="bq-xp-pill">{totalPoints} Total XP</span>
            </div>

            {quests.map((quest) => {
              const poi = pois.find((p) => p.id === quest.poi_id);
              const pct = getQuestPct(quest);
              const done = pct >= 100;
              return (
                <div
                  key={quest.id}
                  className={`bq-mission-row ${done ? 'is-done bq-stamp-pop' : ''}`}
                >
                  <div style={{ flex: '1 1 260px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="bq-xp-pill">+{quest.points} XP</span>
                      <span className={`bq-node-tag ${done ? 'stamped' : 'active'}`}>
                        {done ? 'STAMPED • 100%' : `${pct}% DONE`}
                      </span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c2410c' }}>
                        {poi?.name || t('questPlaceTag')}
                      </span>
                    </div>
                    <h3 style={{ margin: '6px 0 4px', fontSize: '1.08rem', color: '#0f172a' }}>
                      <bdi>{quest.title}</bdi>
                    </h3>
                    <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem' }}>
                      <bdi>{quest.description}</bdi>
                    </p>
                  </div>
                  <button
                    type="button"
                    className="bq-btn-game"
                    onClick={() => handleOpenQuiz(quest, poi)}
                    style={{
                      background: done ? '#16a34a' : '#ea580c',
                      color: '#fff',
                      padding: '10px 16px'
                    }}
                  >
                    {done ? 'Replay Quiz' : t('openMissionQuiz') || 'Start Quiz'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'profile' && (
          <UserProfile
            user={authUser || user}
            onLogin={setUser}
            progress={progress}
            quests={quests}
            pois={pois}
          />
        )}
      </main>

      {activeQuiz && (
        <QuizModal
          quest={activeQuiz}
          poi={pois.find((p) => p.id === activeQuiz.poi_id) || selectedPoi}
          voice={voice}
          onClose={handleCloseQuiz}
          onComplete={handleQuizComplete}
          onUserSync={async (patch) => {
            setUser((prev) => (prev ? { ...prev, ...patch } : prev));
            await refreshProfile?.();
          }}
        />
      )}
    </div>
  );
}