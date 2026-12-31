import { useEffect, useState, useCallback, useRef } from 'react';
import './App.css';
import Header from './components/Header';
import Navigation from './components/Navigation';
import WelcomeScreen from './components/WelcomeScreen';
import MapView from './components/MapView';
import LocationCard from './components/LocationCard';
import QuizModal from './components/QuizModal';
import UserProfile from './components/UserProfile';
import BariGuide from './components/BariGuide';
import BariCertificate, { printBariCertificatePdf } from './components/BariCertificate';
import { useGeolocation, haversineMeters } from './hooks/useGeolocation';
import { useVoiceGuide } from './hooks/useVoiceGuide';
import { useLanguage } from './providers/LanguageProvider';
import { useAuth } from './providers/AuthProvider';
import { playArrival, playWin, playWrong } from './utils/sfx';
import WelcomeBanner from './components/WelcomeBanner';

const API_BASE = 'http://localhost:5000/api';
const POINTS_PER_QUESTION = 5;

const RANK_TIERS = [
  { ratio: 1.0, key: 'stella', label: 'Stella del Lungomare', emoji: '✨' },
  { ratio: 0.85, key: 'pasta', label: "Nonno's Pasta Master", emoji: '🍝' },
  { ratio: 0.65, key: 'custode', label: 'Custode di San Nicola', emoji: '⚓' },
  { ratio: 0.4, key: 'chronicler', label: 'Bari Chronicler', emoji: '📜' },
  { ratio: 0.2, key: 'scout', label: 'Vicolo Scout', emoji: '🏘️' },
  { ratio: 0, key: 'visitor', label: 'Visitor', emoji: '🧭' },
];

const TOUR_STEPS = [
  {
    id: 1,
    title: 'Tap a Pin on the Map',
    text: 'Pick any landmark to hear its story and start a 5-question quest.'
  },
  {
    id: 2,
    title: 'Collect Points & Stamps',
    text: 'Each right answer gives 5 pts. Watch your rank and progress grow here.'
  },
  {
    id: 3,
    title: 'Food & Guide + Certificate',
    text: 'Use Food & Guide to discover real Bari spots, and unlock your certificate when done.'
  }
];

const POI_STORY_LOCALIZATION = {
  it: {
    'basilica-di-san-nicola':
      'Cuore spirituale di Bari Vecchia, la Basilica di San Nicola unisce architettura romanica pugliese e secoli di pellegrinaggi sul mare.',
    'castello-normanno-svevo':
      'Costruito in epoca normanna e trasformato da Federico II, il Castello Svevo sorveglia il confine tra il borgo antico e la città moderna.',
    'teatro-petruzzelli':
      'Uno dei teatri più celebri del Sud Italia, il Petruzzelli incarna l’eleganza musicale e la rinascita culturale di Bari.',
    'chiesa-russa-di-san-nicola':
      'Con le sue cupole e il legame con i pellegrini orientali, la Chiesa Russa racconta l’antica vocazione di Bari come ponte tra Oriente e Occidente.',
    'piazza-del-ferrarese':
      'Tra le mura antiche e il Lungomare, Piazza del Ferrarese è il punto d’incontro dove storia, aperitivi e vita quotidiana si intrecciano.',
    'lungomare-nazario-sauro':
      'Affacciato sull’Adriatico, il Lungomare di Bari accompagna lo sguardo dai lampioni storici fino all’orizzonte aperto.',
    'cattedrale-di-san-sabino':
      'Nascosta tra i vicoli di Bari Vecchia, la Cattedrale di San Sabino unisce geometrie romaniche in pietra a secoli di storia locale: una pausa tranquilla tra vicoli vivaci e piazze sul mare.',
    'piazza-mercantile':
      'Antica sede del potere cittadino con la Colonna della Giustizia, Piazza Mercantile conserva il ritmo vivo delle piazze pugliesi.'
  },
  fr: {
    'basilica-di-san-nicola':
      'Cœur spirituel de Bari Vecchia, la basilique Saint-Nicolas réunit architecture romane des Pouilles et siècles de pèlerinages maritimes.',
    'castello-normanno-svevo':
      'Édifié à l’époque normande puis remanié par Frédéric II, le château souabe veille à la frontière entre la vieille ville et Bari moderne.',
    'teatro-petruzzelli':
      'L’un des opéras les plus célèbres du sud de l’Italie, le Petruzzelli incarne l’élégance musicale et le renouveau culturel de Bari.',
    'chiesa-russa-di-san-nicola':
      'Avec ses coupoles et son lien avec les pèlerins d’Orient, l’église russe témoigne du rôle historique de Bari entre Orient et Occident.',
    'piazza-del-ferrarese':
      'Entre remparts anciens et front de mer, la Piazza del Ferrarese est le carrefour vivant où histoire et soirées se rejoignent.',
    'lungomare-nazario-sauro':
      'Face à l’Adriatique, le Lungomare de Bari prolonge la promenade des lampadaires historiques jusqu’au grand large.',
    'cattedrale-di-san-sabino':
      'Nichée dans les ruelles de Bari Vecchia, la cathédrale Saint-Sabin associe géométrie romane en pierre et siècles d’histoire locale : une pause paisible entre allées animées et places maritimes.',
    'piazza-mercantile':
      'Ancien centre du pouvoir municipal avec sa colonne de justice, la Piazza Mercantile garde l’énergie authentique des places des Pouilles.'
  },
  es: {
    'basilica-di-san-nicola':
      'Corazón espiritual de Bari Vecchia, la Basílica de San Nicolás reúne arquitectura románica apuliana y siglos de peregrinaciones junto al mar.',
    'castello-normanno-svevo':
      'Construido en época normanda y transformado por Federico II, el Castillo Suevo vigila el límite entre el casco antiguo y la ciudad moderna.',
    'teatro-petruzzelli':
      'Uno de los teatros más célebres del sur de Italia, el Petruzzelli encarna la elegancia musical y el renacimiento cultural de Bari.',
    'chiesa-russa-di-san-nicola':
      'Con sus cúpulas y su vínculo con los peregrinos orientales, la Iglesia Rusa cuenta el antiguo papel de Bari entre Oriente y Occidente.',
    'piazza-del-ferrarese':
      'Entre las murallas antiguas y el paseo marítimo, la Piazza del Ferrarese es el punto de encuentro donde historia y vida diaria se entrelazan.',
    'lungomare-nazario-sauro':
      'Frente al Adriático, el Lungomare de Bari acompaña la mirada desde las farolas históricas hasta el horizonte abierto.',
    'cattedrale-di-san-sabino':
      'Escondida entre las callejuelas de Bari Vecchia, la Catedral de San Sabino combina geometría románica en piedra con siglos de historia local: una pausa tranquila entre callejones vivos y plazas junto al mar.',
    'piazza-mercantile':
      'Antigua sede del poder municipal con su columna de justicia, la Piazza Mercantile conserva el pulso auténtico de las plazas de Apulia.'
  }
};

const NODE_STATUS_LABELS = {
  en: { stamped: 'STAMPED', active: 'ACTIVE', explore: 'EXPLORE' },
  it: { stamped: 'TIMBRATO', active: 'ATTIVO', explore: 'ESPLORA' },
  fr: { stamped: 'TAMPONNÉ', active: 'ACTIF', explore: 'EXPLORER' },
  es: { stamped: 'SELLADO', active: 'ACTIVO', explore: 'EXPLORAR' },
};

function getNodeStatusLabel(lang, state) {
  const shortLang = String(lang || 'en').split('-')[0].toLowerCase();
  const bucket = NODE_STATUS_LABELS[shortLang] || NODE_STATUS_LABELS.en;
  return bucket[state] || NODE_STATUS_LABELS.en[state];
}

function slugifyPoi(poi) {
  return String(poi?.slug || poi?.name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function localizePois(poisList, lang) {
  if (!Array.isArray(poisList)) return [];
  const shortLang = String(lang || 'en').split('-')[0].toLowerCase();
  if (shortLang === 'en') return poisList;

  const map = POI_STORY_LOCALIZATION[shortLang] || {};
  return poisList.map((poi) => {
    const slug = slugifyPoi(poi);
    const localizedStory =
      poi[`story_${shortLang}`] ||
      poi.translations?.[shortLang]?.story ||
      map[poi.id] ||
      map[slug] ||
      poi.story;

    const localizedDescription =
      poi[`description_${shortLang}`] ||
      poi.translations?.[shortLang]?.description ||
      poi.description;

    return {
      ...poi,
      story: localizedStory,
      description: localizedDescription
    };
  });
}

function getRankInfo(points, maxGamePoints) {
  const safe = Number(points || 0);
  const cap = Math.max(POINTS_PER_QUESTION, Number(maxGamePoints || 0));
  return (
    RANK_TIERS.find((tier) => safe >= Math.ceil(cap * tier.ratio)) ||
    RANK_TIERS[RANK_TIERS.length - 1]
  );
}

function formatDistance(meters) {
  if (meters === null || meters === undefined || Number.isNaN(Number(meters))) {
    return '';
  }
  const m = Number(meters);
  if (m >= 1000) {
    return `${(m / 1000).toFixed(1)} km`;
  }
  return `${Math.round(m)} m`;
}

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
  const {
    user: authUser,
    setUser: setAuthUser,
    progress: authProgress,
    refreshProfile
  } = useAuth();
  const voice = useVoiceGuide(lang);

  const certificateRef = useRef(null);
  const prevRankKeyRef = useRef(null);
  const prevAuthUserIdRef = useRef(null);

  const [showWelcome, setShowWelcome] = useState(true);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(true);
  const [activeTab, setActiveTab] = useState('map');
  const [showCertificate, setShowCertificate] = useState(false);
  const [strictGeofence, setStrictGeofence] = useState(true);
  const [pois, setPois] = useState([]);
  const [quests, setQuests] = useState([]);
  const [progress, setProgress] = useState([]);
  const [user, setUser] = useState(null);

  const [selectedPoi, setSelectedPoi] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [justArrivedPoiId, setJustArrivedPoiId] = useState(null);
  const [arrivalToast, setArrivalToast] = useState('');
  const [rankUpToast, setRankUpToast] = useState('');
  const [rankPop, setRankPop] = useState(false);
  const sfxMuted = localStorage.getItem('bq_sfx_muted') === '1';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // First-time onboarding walkthrough (auto-runs once on first visit to map)
  const [tourStep, setTourStep] = useState(() =>
    localStorage.getItem('bariquest_tour_seen') === 'true' ? 0 : 1
  );
  const [tourPaused, setTourPaused] = useState(false);

  const stopTour = useCallback((markSeen = true) => {
    if (markSeen) {
      localStorage.setItem('bariquest_tour_seen', 'true');
    }
    setTourStep(0);
    setTourPaused(false);
  }, []);

  useEffect(() => {
    if (activeTab !== 'map' || showWelcome || tourStep === 0 || tourPaused) return;

    const timer = setTimeout(() => {
      setTourStep((prev) => {
        if (prev >= TOUR_STEPS.length) {
          localStorage.setItem('bariquest_tour_seen', 'true');
          return 0;
        }
        return prev + 1;
      });
    }, 5000);

    return () => clearTimeout(timer);
  }, [activeTab, showWelcome, tourStep, tourPaused]);

  // Stop any in-progress speech when switching language
  useEffect(() => {
    voice?.stopSpeaking?.();
  }, [lang, voice]);

  const syncUserPatch = useCallback(
    (patch) => {
      if (!patch) return;
      setUser((prev) => (prev ? { ...prev, ...patch } : { ...patch }));
      setAuthUser?.((prev) => (prev ? { ...prev, ...patch } : { ...patch }));
    },
    [setAuthUser]
  );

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

      const localizedPois = localizePois(Array.isArray(poisData) ? poisData : [], lang);
      setPois(localizedPois);
      setQuests(Array.isArray(questsData) ? questsData : []);

      if (localizedPois.length > 0) {
        setSelectedPoi((prev) => {
          if (!prev) return localizedPois[0];
          return localizedPois.find((p) => p.id === prev.id) || localizedPois[0];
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

  // Reset certificate & stale progress when switching accounts
  useEffect(() => {
    const currentId = authUser?.id ?? authUser?.email ?? null;
    if (prevAuthUserIdRef.current !== currentId) {
      prevAuthUserIdRef.current = currentId;
      setShowCertificate(false);
      setRankUpToast('');
      prevRankKeyRef.current = null;
      if (!authUser) {
        setProgress([]);
      }
    }
  }, [authUser]);

  useEffect(() => {
    if (Array.isArray(authProgress)) {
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

  const handleEnterPoi = useCallback((poi) => {
    if (!poi) return;
    setSelectedPoi(poi);
    setJustArrivedPoiId(poi.id);
  }, []);

  const {
    position,
    geoStatus,
    isSimulated,
    isPoiUnlocked,
    simulateMoveTo,
    useRealGps
  } = useGeolocation(pois, handleEnterPoi, { strictGeofence });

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

  const totalQuestionsInCampaign = quests.reduce(
    (sum, q) => sum + Math.max(1, getQuestQuestionCount(q)),
    0
  );
  const maxGamePoints = Math.max(
    POINTS_PER_QUESTION,
    totalQuestionsInCampaign * POINTS_PER_QUESTION
  );
  const certificatePointThreshold = Math.max(
    POINTS_PER_QUESTION,
    Math.ceil(maxGamePoints * 0.6)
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
  const completedCount = completedQuestIds.size;
  const totalQuests = quests.length;
  const xpPct = totalQuests > 0 ? Math.round((completedCount / totalQuests) * 100) : 0;

  // Certificate requires full campaign completion OR 60% of the 5-pt/question cap
  const hasCompletedCampaign = totalQuests > 0 && completedCount >= totalQuests;
  const isCertificateUnlocked =
    hasCompletedCampaign || totalPoints >= certificatePointThreshold;

  useEffect(() => {
    if (!isCertificateUnlocked && showCertificate) {
      setShowCertificate(false);
    }
  }, [isCertificateUnlocked, showCertificate]);

  const rankInfo = getRankInfo(totalPoints, maxGamePoints);
  const rank = rankInfo.label;

  useEffect(() => {
    const prevKey = prevRankKeyRef.current;
    if (prevKey && prevKey !== rankInfo.key) {
      const prevIdx = RANK_TIERS.findIndex((tItem) => tItem.key === prevKey);
      const nextIdx = RANK_TIERS.findIndex((tItem) => tItem.key === rankInfo.key);
      if (nextIdx !== -1 && prevIdx !== -1 && nextIdx < prevIdx) {
        setRankUpToast(`${rankInfo.emoji} Rank up! You are now ${rankInfo.label}`);
        setRankPop(true);
        const popTimer = setTimeout(() => setRankPop(false), 700);
        const toastTimer = setTimeout(() => setRankUpToast(''), 4500);
        prevRankKeyRef.current = rankInfo.key;
        return () => {
          clearTimeout(popTimer);
          clearTimeout(toastTimer);
        };
      }
    }
    prevRankKeyRef.current = rankInfo.key;
  }, [rankInfo.key, rankInfo.label, rankInfo.emoji]);

  const activeUser = authUser || user;
  const certificateUserName =
    activeUser?.name || activeUser?.email?.split('@')[0] || 'Explorer';

  const handleOpenCertificate = useCallback(() => {
    if (!isCertificateUnlocked) {
      setShowCertificate(false);
      setError(
        `Complete all ${totalQuests || 10} stamps (or earn ${certificatePointThreshold} pts) to unlock your certificate.`
      );
      return;
    }
    setError('');
    setShowCertificate(true);
    setTimeout(() => {
      document.getElementById('bari-certificate-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 60);
  }, [isCertificateUnlocked, totalQuests, certificatePointThreshold]);

  const handlePrintCertificateFromProfile = useCallback(() => {
    if (!isCertificateUnlocked) {
      setShowCertificate(false);
      setError(
        `Complete all ${totalQuests || 10} stamps (or earn ${certificatePointThreshold} pts) to unlock your certificate.`
      );
      return;
    }
    setError('');
    setShowCertificate(true);
    if (certificateRef.current?.printPdf) {
      certificateRef.current.printPdf();
      return;
    }
    printBariCertificatePdf({
      userName: certificateUserName,
      totalPoints,
      completedCount,
      totalQuests,
      rank,
      lang,
      labels: {
        kicker: t('certificateKicker'),
        title: t('certificateTitle'),
        body: t('certificateBody', {
          name: certificateUserName,
          points: totalPoints,
          completed: completedCount,
          total: totalQuests,
          rank
        }),
        signature: t('certificateSignature')
      }
    });
  }, [
    isCertificateUnlocked,
    totalQuests,
    certificatePointThreshold,
    certificateUserName,
    totalPoints,
    completedCount,
    rank,
    lang,
    t
  ]);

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

  const handleOpenQuiz = useCallback(
    (quest, poi) => {
      if (!quest) return;
      const targetPoi = poi || pois.find((p) => p.id === quest.poi_id) || selectedPoi;
      const alreadyDone = completedQuestIds.has(quest.id);
      const unlocked = targetPoi ? isPoiUnlocked(targetPoi) : !strictGeofence;

      if (strictGeofence && !alreadyDone && !unlocked) {
        const radius = targetPoi?.unlock_radius_meters || 60;
        setError(
          `Move within ${radius} m of ${targetPoi?.name || 'this landmark'} (or click Simulate Arrival / switch to Demo mode) to unlock the quiz.`
        );
        return;
      }

      setError('');
      if (targetPoi) setSelectedPoi(targetPoi);
      setActiveQuiz(quest);
    },
    [pois, selectedPoi, completedQuestIds, isPoiUnlocked, strictGeofence]
  );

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
      setError('');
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
      const resolvedEarned = Number(earnedPoints ?? 0);

      setProgress((prev) => {
        const existingIdx = prev.findIndex((p) => p.quest_id === quest.id);
        const entry = {
          quest_id: quest.id,
          status: isFullMastery ? 'completed' : 'in_progress',
          answered_count: qDone,
          total_questions: qTotal,
          points_earned: resolvedEarned
        };
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = entry;
          return updated;
        }
        return [...prev, entry];
      });

      if (typeof backendTotalPoints === 'number') {
        syncUserPatch({ total_points: backendTotalPoints });
      }

      await refreshProfile?.();

      return {
        correct: passed,
        pointsEarned: resolvedEarned,
        points_earned: resolvedEarned,
        totalPoints: backendTotalPoints,
        message: isFullMastery
          ? `Bravissimo! ${qDone}/${qTotal} correct!`
          : `Saved ${qDone}/${qTotal} (${Math.round((qDone / qTotal) * 100)}%).`
      };
    },
    [sfxMuted, refreshProfile, syncUserPatch]
  );

  const poisWithDistance = pois.map((p) => ({
    ...p,
    distanceMeters: position
      ? haversineMeters(
          position.latitude,
          position.longitude,
          p.latitude,
          p.longitude
        )
      : null
  }));

  const nearestPoi =
    position && poisWithDistance.length > 0
      ? [...poisWithDistance]
          .filter((p) => p.distanceMeters !== null)
          .sort((a, b) => a.distanceMeters - b.distanceMeters)[0] || null
      : null;

  const selectedQuest = selectedPoi
    ? quests.find((q) => q.poi_id === selectedPoi.id) || null
    : null;

  const activeTourItem = TOUR_STEPS.find((s) => s.id === tourStep) || null;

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
        {showWelcomeBanner && activeTab === 'map' && (
          <WelcomeBanner
            user={activeUser}
            onStartMissions={() => setActiveTab('missions')}
            onDismiss={() => setShowWelcomeBanner(false)}
          />
        )}

        <div className={`bq-hud ${tourStep === 2 ? 'bq-tour-spotlight' : ''}`}>
          <div className="bq-hud-rank">
            <span
              className={`bq-hud-badge bq-rank--${rankInfo.key} ${rankPop ? 'is-rank-up' : ''}`}
            >
              <span className="bq-rank-emoji" aria-hidden="true">
                {rankInfo.emoji}
              </span>
              {rankInfo.label}
            </span>
            <span>
              {totalPoints} / {maxGamePoints} pts
            </span>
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
            {nearestPoi && Number(nearestPoi.distanceMeters) <= 50000 && (
              <span className="bq-hud-nearest">
                Nearest: <bdi>{nearestPoi.name}</bdi> ({formatDistance(nearestPoi.distanceMeters)})
              </span>
            )}
            <button
              type="button"
              className={`bq-sfx-btn ${strictGeofence ? '' : 'bq-sfx-btn--primary'}`}
              onClick={() => {
                setStrictGeofence((prev) => !prev);
                setError('');
              }}
              title="Toggle strict GPS geofence locking vs Demo mode"
            >
              {strictGeofence ? 'Geofence: Strict' : 'Geofence: Demo'}
            </button>
            {isSimulated && (
              <button
                type="button"
                className="bq-sfx-btn"
                onClick={() => {
                  useRealGps();
                  setJustArrivedPoiId(null);
                  setArrivalToast('');
                }}
              >
                Use Real GPS
              </button>
            )}
            <button
              type="button"
              className={`bq-sfx-btn ${activeTab === 'guide' ? 'bq-sfx-btn--primary' : ''} ${
                tourStep === 3 ? 'bq-tour-spotlight' : ''
              }`}
              onClick={() => setActiveTab(activeTab === 'guide' ? 'map' : 'guide')}
            >
              {activeTab === 'guide' ? 'Back to Map' : 'Food & Guide'}
            </button>
            {isCertificateUnlocked && (
              <button
                type="button"
                className="bq-sfx-btn bq-sfx-btn--teal"
                onClick={() =>
                  showCertificate ? setShowCertificate(false) : handleOpenCertificate()
                }
              >
                {showCertificate ? 'Hide Certificate' : 'Certificate'}
              </button>
            )}
          </div>
        </div>

        {rankUpToast && (
          <div className="bq-rank-toast">
            <span>{rankUpToast}</span>
            <button
              type="button"
              className="bq-sfx-btn"
              onClick={() => setRankUpToast('')}
            >
              OK
            </button>
          </div>
        )}

        {showCertificate && isCertificateUnlocked && (
          <BariCertificate
            ref={certificateRef}
            userName={certificateUserName}
            totalPoints={totalPoints}
            completedCount={completedCount}
            totalQuests={totalQuests}
            rank={rank}
            onClose={() => setShowCertificate(false)}
          />
        )}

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
            <div className={tourStep === 1 ? 'bq-tour-spotlight' : ''}>
              <MapView
                pois={pois}
                quests={quests}
                progress={progress}
                userPosition={position}
                selectedPoi={selectedPoi}
                onSelectPoi={(poi) => {
                  setSelectedPoi(poi);
                  setJustArrivedPoiId(null);
                  stopTour(true);
                }}
                onOpenStory={handleOpenStory}
                onOpenQuiz={handleOpenQuiz}
              />
            </div>

            <div className="bq-node-grid">
              {poisWithDistance.map((poi) => {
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
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#2b241d' }}>
                      <bdi>{poi.name}</bdi>
                    </div>
                    {poi.distanceMeters !== null && (
                      <div style={{ fontSize: '0.78rem', color: '#6b5e52', marginTop: '2px' }}>
                        {formatDistance(poi.distanceMeters)} away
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
                        {getNodeStatusLabel(
                          lang,
                          isStamped ? 'stamped' : isSelected ? 'active' : 'explore'
                        )}
                      </span>
                      <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#6b5e52' }}>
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
                  geoStatus={geoStatus}
                  strictGeofence={strictGeofence}
                  isUnlocked={isPoiUnlocked(selectedPoi)}
                  justArrived={justArrivedPoiId === selectedPoi.id}
                  voice={voice}
                  onSimulateArrival={handleSimulateArrival}
                  onOpenQuiz={handleOpenQuiz}
                />
              </div>
            )}
          </>
        )}

        {activeTab === 'missions' && (
          <div>
            <div className="bq-mission-header">
              <div>
                <strong style={{ fontSize: '1.05rem', color: '#2b241d' }}>
                  Bari Campaign Board
                </strong>
                <div style={{ fontSize: '0.85rem', color: '#6b5e52' }}>
                  {completedCount} of {totalQuests} missions stamped
                </div>
              </div>
              <span className="bq-xp-pill">
                {totalPoints} / {maxGamePoints} Total pts
              </span>
            </div>

            {quests.map((quest) => {
              const poi = pois.find((p) => p.id === quest.poi_id);
              const pct = getQuestPct(quest);
              const done = pct >= 100;
              const unlocked = poi ? isPoiUnlocked(poi) : !strictGeofence;
              const canStart = done || unlocked;
              const questMaxPoints =
                Math.max(1, getQuestQuestionCount(quest)) * POINTS_PER_QUESTION;

              return (
                <div
                  key={quest.id}
                  className={`bq-mission-row ${done ? 'is-done bq-stamp-pop' : ''}`}
                >
                  <div style={{ flex: '1 1 260px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="bq-xp-pill">+{questMaxPoints} pts</span>
                      <span className={`bq-node-tag ${done ? 'stamped' : 'active'}`}>
                        {done ? 'STAMPED • 100%' : `${pct}% DONE`}
                      </span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c05a37' }}>
                        {poi?.name || t('questPlaceTag')}
                      </span>
                    </div>
                    <h3 style={{ margin: '6px 0 4px', fontSize: '1.08rem', color: '#2b241d' }}>
                      <bdi>{quest.title}</bdi>
                    </h3>
                    <p style={{ margin: 0, color: '#6b5e52', fontSize: '0.9rem' }}>
                      <bdi>{quest.description}</bdi>
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {poi && (
                      <button
                        type="button"
                        className="bq-sfx-btn"
                        onClick={() => handleSimulateArrival(poi)}
                      >
                        Simulate Arrival
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!canStart}
                      className="bq-btn-game"
                      onClick={() => handleOpenQuiz(quest, poi)}
                      style={{
                        background: done ? '#1b7f4b' : '#c05a37',
                        color: '#fff',
                        padding: '10px 16px',
                        opacity: canStart ? 1 : 0.55,
                        cursor: canStart ? 'pointer' : 'not-allowed'
                      }}
                    >
                      {done
                        ? 'Replay Quiz'
                        : canStart
                          ? (t('openMissionQuiz') || 'Start Quiz')
                          : 'Locked'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'guide' && (
          <BariGuide
            userLocation={position}
            onBack={() => setActiveTab('map')}
          />
        )}

        {activeTab === 'profile' && (
          <UserProfile
            user={activeUser}
            onLogin={(loggedInUser) => {
              setUser(loggedInUser);
              setAuthUser?.(loggedInUser);
            }}
            progress={progress}
            quests={quests}
            pois={pois}
            onOpenCertificate={handlePrintCertificateFromProfile}
          />
        )}
      </main>

      {activeTab === 'map' && activeTourItem && (
        <div className="bq-tour-card" role="dialog" aria-label="BariQuest First-Time Guide">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <strong style={{ fontSize: '0.95rem' }}>
              {activeTourItem.id}/{TOUR_STEPS.length} • {activeTourItem.title}
            </strong>
            <button
              type="button"
              className="bq-tour-btn"
              onClick={() => stopTour(true)}
            >
              Skip
            </button>
          </div>

          <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: '#e2e8f0', lineHeight: 1.4 }}>
            {activeTourItem.text}
          </p>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              {TOUR_STEPS.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  aria-label={`Go to step ${step.id}`}
                  onClick={() => setTourStep(step.id)}
                  style={{
                    width: step.id === tourStep ? '18px' : '8px',
                    height: '8px',
                    borderRadius: '999px',
                    border: 'none',
                    background: step.id === tourStep ? '#c05a37' : 'rgba(255,255,255,0.35)',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'all 0.2s ease'
                  }}
                />
              ))}
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                className="bq-tour-btn"
                onClick={() => setTourPaused((p) => !p)}
              >
                {tourPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                className="bq-tour-btn"
                disabled={tourStep <= 1}
                style={{ opacity: tourStep <= 1 ? 0.45 : 1 }}
                onClick={() => setTourStep((prev) => Math.max(1, prev - 1))}
              >
                Prev
              </button>
              <button
                type="button"
                className="bq-tour-btn bq-tour-btn--accent"
                onClick={() => {
                  if (tourStep >= TOUR_STEPS.length) {
                    stopTour(true);
                  } else {
                    setTourStep((prev) => prev + 1);
                  }
                }}
              >
                {tourStep >= TOUR_STEPS.length ? 'Got it' : 'Next'}
              </button>
            </div>
          </div>

          <div className="bq-tour-progress-track">
            <div
              key={`${tourStep}-${tourPaused ? 'paused' : 'run'}`}
              className={`bq-tour-progress-fill ${tourPaused ? 'is-paused' : ''}`}
            />
          </div>
        </div>
      )}

      {activeQuiz && (
        <QuizModal
          quest={activeQuiz}
          poi={pois.find((p) => p.id === activeQuiz.poi_id) || selectedPoi}
          voice={voice}
          onClose={handleCloseQuiz}
          onComplete={handleQuizComplete}
          onUserSync={async (patch) => {
            syncUserPatch(patch);
            await refreshProfile?.();
          }}
        />
      )}
    </div>
  );
}