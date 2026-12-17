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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    []
  );

  const completedQuestIds = new Set(
    progress.filter((p) => p.status === 'completed').map((p) => p.quest_id)
  );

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
      <Header />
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

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                gap: '10px',
                marginTop: '14px'
              }}
            >
              {pois.map((poi) => {
                const isSelected = selectedPoi?.id === poi.id;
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
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: '14px',
                      border: isSelected ? '2px solid #ea580c' : '1px solid #fed7aa',
                      background: isSelected ? '#fff7ed' : '#ffffff',
                      cursor: 'pointer',
                      boxShadow: isSelected ? '0 4px 12px rgba(234, 88, 12, 0.14)' : 'none'
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>
                      <bdi>{poi.name}</bdi>
                    </div>
                    {distMeters !== null && (
                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                        {distMeters} m
                      </div>
                    )}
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {quests.map((quest) => {
              const poi = pois.find((p) => p.id === quest.poi_id);
              const done = completedQuestIds.has(quest.id);
              return (
                <div key={quest.id} className="bq-card" style={{ padding: '16px 18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c2410c' }}>
                        {poi?.name || t('questPlaceTag')} • +{quest.points} pts
                      </div>
                      <h3 style={{ margin: '4px 0 6px', fontSize: '1.1rem' }}>
                        <bdi>{quest.title}</bdi>
                      </h3>
                      <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem' }}>
                        <bdi>{quest.description}</bdi>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenQuiz(quest, poi)}
                      style={{
                        alignSelf: 'center',
                        background: done ? '#16a34a' : '#0284c7',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {done ? 'Replay Quiz' : t('openMissionQuiz') || 'Start Quiz'}
                    </button>
                  </div>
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