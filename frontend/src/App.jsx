import { useEffect, useState, useCallback } from 'react';
import { LanguageProvider, useLanguage } from './providers/LanguageProvider';
import { AuthProvider, useAuth } from './providers/AuthProvider';
import { api } from './services/api';
import { useGeolocation, haversineMeters } from './hooks/useGeolocation';
import { useVoiceGuide } from './hooks/useVoiceGuide';
import WelcomeScreen from './components/WelcomeScreen';
import Header from './components/Header';
import Navigation from './components/Navigation';
import MapView from './components/MapView';
import LocationCard from './components/LocationCard';
import QuizModal from './components/QuizModal';
import UserProfile from './components/UserProfile';

function BariQuestApp() {
  const { lang, isRtl, t } = useLanguage();
  const { token, progress, isOnline } = useAuth();
  const voice = useVoiceGuide();

  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState('map');
  const [pois, setPois] = useState([]);
  const [quests, setQuests] = useState([]);
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [justArrivedPoiId, setJustArrivedPoiId] = useState(null);

  useEffect(() => {
    Promise.all([api.getPois(lang), api.getQuests(lang)])
      .then(([poisData, questsData]) => {
        setPois(poisData);
        setQuests(questsData);
        setSelectedPoi((prev) =>
          prev ? poisData.find((p) => p.id === prev.id) || poisData[0] : poisData[0]
        );
      })
      .catch(console.error);
  }, [lang]);

  const handleArriveAtPoi = useCallback(
    (poi) => {
      setShowWelcome(false);
      setActiveTab('map');
      setSelectedPoi(poi);
      setJustArrivedPoiId(poi.id);

      const linkedQuest = quests.find((q) => q.poi_id === poi.id);
      if (linkedQuest && token && navigator.onLine) {
        api.startQuest(linkedQuest.id, token).catch(() => {});
      }

      const storyText = poi.story || poi.description;
      if (storyText) {
        voice.speak(`${poi.name}. ${storyText}`);
      }
    },
    [quests, token, voice]
  );

  const { position, simulateMoveTo } = useGeolocation(pois, handleArriveAtPoi);

  const handleMoveToNextPlace = () => {
    if (!pois.length) return;
    const currentIdx = pois.findIndex((p) => p.id === selectedPoi?.id);
    const nextPoi = pois[(currentIdx + 1) % pois.length];
    simulateMoveTo(nextPoi);
    handleArriveAtPoi(nextPoi);
  };

  const completedQuestIds = new Set(
    (progress || []).filter((p) => p.status === 'completed').map((p) => p.quest_id)
  );

  const selectedPoiQuest = selectedPoi
    ? quests.find((q) => q.poi_id === selectedPoi.id)
    : null;

  const isSelectedCompletedOpen = Boolean(
    selectedPoiQuest && completedQuestIds.has(selectedPoiQuest.id)
  );

  if (showWelcome) {
    return (
      <div dir={isRtl ? 'rtl' : 'ltr'} style={{ fontFamily: 'system-ui, sans-serif' }}>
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
      </div>
    );
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{ minHeight: '100vh', background: '#fffbf5', fontFamily: 'system-ui, sans-serif' }}
    >
      <Header onGoWelcome={() => setShowWelcome(true)} />
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

      {!isOnline && (
        <div style={{ background: '#fef3c7', color: '#92400e', padding: '10px 20px', fontWeight: 700 }}>
          {t('offlineBanner')}
        </div>
      )}

      <main style={{ maxWidth: '960px', margin: '0 auto', padding: '20px' }}>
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
            />

            <div style={styles.quickPlaces}>
              {pois.map((poi) => {
                const linkedQuest = quests.find((q) => q.poi_id === poi.id);
                const isOpen = linkedQuest && completedQuestIds.has(linkedQuest.id);
                const dist = position
                  ? Math.round(
                      haversineMeters(
                        position.latitude,
                        position.longitude,
                        poi.latitude,
                        poi.longitude
                      )
                    )
                  : null;
                const active = selectedPoi?.id === poi.id;

                return (
                  <button
                    key={poi.id}
                    onClick={() => {
                      setSelectedPoi(poi);
                      setJustArrivedPoiId(null);
                    }}
                    style={{
                      ...styles.placeChip,
                      borderColor: active ? '#ea580c' : '#fed7aa',
                      background: active ? '#ffedd5' : '#ffffff'
                    }}
                  >
                    <strong>
                      <bdi>{poi.name}</bdi>
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: '#475569' }}>
                      {dist !== null ? `${dist} m` : ''}
                      {isOpen ? ` • ${t('completedOpenTag')}` : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            <LocationCard
              poi={selectedPoi}
              quest={selectedPoiQuest}
              isCompletedOpen={isSelectedCompletedOpen}
              userPosition={position}
              justArrived={justArrivedPoiId === selectedPoi?.id}
              voice={voice}
              onSimulateArrival={simulateMoveTo}
              onOpenQuiz={() => setActiveQuiz(selectedPoiQuest)}
            />
          </>
        )}

        {activeTab === 'missions' && (
          <div style={{ display: 'grid', gap: '12px' }}>
            {quests.map((q) => {
              const isOpen = completedQuestIds.has(q.id);
              const qCount = q.questions?.length || 1;
              return (
                <div key={q.id} style={styles.missionCard}>
                  <div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.8rem', color: '#ea580c', fontWeight: 700 }}>
                        <bdi>{q.poi_name}</bdi> • {qCount} Q • +{q.points} {t('points')}
                      </span>
                      {isOpen && (
                        <span style={{ fontSize: '0.8rem', color: '#166534', fontWeight: 700 }}>
                          • {t('completedOpenTag')}
                        </span>
                      )}
                    </div>
                    <h3 style={{ margin: '4px 0' }}>
                      <bdi>{q.title}</bdi>
                    </h3>
                    <p style={{ margin: 0, color: '#475569' }}>
                      <bdi>{q.description}</bdi>
                    </p>
                  </div>
                  <button onClick={() => setActiveQuiz(q)} style={styles.missionBtn}>
                    {t('openMissionQuiz')}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'profile' && <UserProfile />}
      </main>

      <QuizModal
        quest={activeQuiz}
        voice={voice}
        onClose={() => setActiveQuiz(null)}
        onMoveToNextPlace={handleMoveToNextPlace}
      />
    </div>
  );
}

const styles = {
  quickPlaces: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginTop: '12px'
  },
  placeChip: {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '2px',
    padding: '10px 14px',
    borderRadius: '14px',
    border: '2px solid #fed7aa',
    cursor: 'pointer',
    color: '#0f172a'
  },
  missionCard: {
    background: '#fff',
    border: '1px solid #fed7aa',
    borderRadius: '18px',
    padding: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px'
  },
  missionBtn: {
    background: '#0284c7',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 16px',
    fontWeight: 700,
    cursor: 'pointer'
  }
};

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BariQuestApp />
      </AuthProvider>
    </LanguageProvider>
  );
}
