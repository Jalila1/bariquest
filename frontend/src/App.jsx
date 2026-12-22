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
import { playArrival, playWin, playWrong } from './utils/sfx';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const { lang, t } = useLanguage();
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
    } catch (err) {
      setError('Could not load BariQuest data. Make sure the backend is running on http://localhost:5000.');
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
      const linkedQuest = quests.find((q) => q.poi_id === poi.id);
      if (linkedQuest) {
        setActiveQuiz(linkedQuest);
      }
    },
    [quests]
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
    async ({ quest, earnedPoints, passed, correctCount, totalQuestions }) => {
      if (!quest) return null;

      if (!sfxMuted) {
        if (passed) playWin();
        else playWrong();
      }

      setProgress((prev) => {
        const existingIdx = prev.findIndex((p) => p.quest_id === quest.id);
        const entry = {
          quest_id: quest.id,
          status: passed ? 'completed' : 'attempted',
          points_earned: passed ? earnedPoints : 0
        };
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = entry;
          return updated;
        }
        return [...prev, entry];
      });

      return {
        correct: passed,
        points_earned: passed ? earnedPoints : 0,
        message:
          correctCount === totalQuestions
            ? `Bravissimo! ${correctCount}/${totalQuestions} correct!`
            : passed
              ? `Great job! You got ${correctCount}/${totalQuestions} right!`
              : `You got 0/${totalQuestions} right — try again!`
      };
    },
    [sfxMuted]
  );

  const completedQuestIds = new Set(
    progress.filter((p) => p.status === 'completed').map((p) => p.quest_id)
  );

  const totalPoints = progress.reduce(
    (sum, p) => sum + (p.status === 'completed' ? Number(p.points_earned || 0) : 0),
    0
  );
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
                const isArrived = justArrivedPoiId === poi.id;
                const poiQuests = quests.filter((q) => q.poi_id === poi.id);
                const isStamped =
                  poiQuests.length > 0 &&
                  poiQuests.every((q) => completedQuestIds.has(q.id));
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
                    } ${isArrived ? 'is-arrived' : ''}`}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f172a' }}>
                      <bdi>{poi.name}</bdi>
                    </div>
                    {distMeters !== null && (
                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                        {distMeters} m away
                      </div>
                    )}
                    <span
                      className={`bq-node-tag ${
                        isStamped ? 'stamped' : isSelected ? 'active' : ''
                      }`}
                    >
                      {isStamped
                        ? 'STAMPED'
                        : isArrived
                          ? 'SIGNAL LOCKED'
                          : isSelected
                            ? 'ACTIVE'
                            : 'EXPLORE'}
                    </span>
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
              const done = completedQuestIds.has(quest.id);
              return (
                <div
                  key={quest.id}
                  className={`bq-mission-row ${done ? 'is-done bq-stamp-pop' : ''}`}
                >
                  <div style={{ flex: '1 1 260px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="bq-xp-pill">+{quest.points} XP</span>
                      <span className={`bq-node-tag ${done ? 'stamped' : 'active'}`}>
                        {done ? 'STAMPED • Replay for Mastery' : 'AVAILABLE'}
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
            user={user}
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
          onClose={() => setActiveQuiz(null)}
          onComplete={handleQuizComplete}
        />
      )}
    </div>
  );
}
