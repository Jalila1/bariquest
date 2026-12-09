import { createContext, useContext, useState } from 'react';

export const TOURIST_LANGUAGES = [
  { code: 'en', label: 'English', speechLocale: 'en-US', optionWord: 'Option', spokenPrefix: 'Option' },
  { code: 'it', label: 'Italiano', speechLocale: 'it-IT', optionWord: 'Opzione', spokenPrefix: 'Opzione' },
  { code: 'fr', label: 'Français', speechLocale: 'fr-FR', optionWord: 'Option', spokenPrefix: 'Option' },
  { code: 'es', label: 'Español', speechLocale: 'es-ES', optionWord: 'Opción', spokenPrefix: 'Opción' },
  { code: 'de', label: 'Deutsch', speechLocale: 'de-DE', optionWord: 'Option', spokenPrefix: 'Option' },
  { code: 'pt', label: 'Português', speechLocale: 'pt-PT', optionWord: 'Opção', spokenPrefix: 'Opção' },
  { code: 'ar', label: 'العربية', speechLocale: 'ar-SA', optionWord: 'خيار', spokenPrefix: 'الخيار' },
  { code: 'ja', label: '日本語', speechLocale: 'ja-JP', optionWord: '選択肢', spokenPrefix: '選択肢' },
  { code: 'zh', label: '中文', speechLocale: 'zh-CN', optionWord: '选项', spokenPrefix: '选项' }
];

const UI_STRINGS = {
  en: {
    welcomeBadge: 'Welcome to Bari',
    welcomeTitle: 'Walk, listen, and uncover Bari’s stories',
    welcomeSubtitle:
      'Every landmark holds a tale. Arrive near a place to hear its story, listen with audio narration, answer quizzes by voice, and collect badges.',
    startExploring: 'Start Exploring Bari',
    signInOrProfile: 'Sign In / Explorer Profile',
    mapTab: 'Quest Map',
    questsTab: 'Missions',
    profileTab: 'Profile',
    listenStory: 'Listen to Story',
    listenPlace: 'Listen to Place',
    listenQuiz: 'Read Quiz Aloud',
    voiceAnswer: 'Voice Reply',
    listening: 'Listening... say Option 1, 2, or 3',
    simulateArrival: 'Arrive & Hear Story',
    openMissionQuiz: 'Open Mission & Quiz',
    storyHeading: 'Place Story',
    arrivedStoryBanner: 'You arrived! Enjoy the story first, then open the mission quiz.',
    nearbyTag: 'Nearby',
    completedOpenTag: 'Completed • Open',
    questPlaceTag: 'Quest Spot',
    submitAnswer: 'Submit Answer',
    points: 'Points',
    badges: 'Earned Badges',
    offlineBanner: 'Offline mode: progress is saved locally and syncs automatically when back online.'
  },
  fr: {
    welcomeBadge: 'Bienvenue à Bari',
    welcomeTitle: 'Marchez, écoutez et découvrez les histoires de Bari',
    welcomeSubtitle:
      'Chaque lieu cache un récit. Approchez-vous d’un monument pour écouter son histoire, profiter de l’audio, répondre à la voix et gagner des badges.',
    startExploring: 'Commencer l’exploration',
    signInOrProfile: 'Connexion / Profil',
    mapTab: 'Carte des quêtes',
    questsTab: 'Missions',
    profileTab: 'Profil',
    listenStory: 'Écouter l’histoire',
    listenPlace: 'Écouter le lieu',
    listenQuiz: 'Lire le quiz',
    voiceAnswer: 'Réponse vocale',
    listening: 'Écoute... dites Option 1, 2 ou 3',
    simulateArrival: 'Arriver et écouter l’histoire',
    openMissionQuiz: 'Ouvrir la mission et le quiz',
    storyHeading: 'Histoire du lieu',
    arrivedStoryBanner: 'Vous êtes arrivé ! Écoutez l’histoire puis lancez le quiz.',
    nearbyTag: 'À proximité',
    completedOpenTag: 'Terminé • Ouvert',
    questPlaceTag: 'Lieu de quête',
    submitAnswer: 'Valider',
    points: 'Points',
    badges: 'Badges obtenus',
    offlineBanner: 'Mode hors ligne : progression enregistrée et synchronisée au retour réseau.'
  },
  it: {
    welcomeBadge: 'Benvenuti a Bari',
    welcomeTitle: 'Cammina, ascolta e scopri le storie di Bari',
    welcomeSubtitle:
      'Ogni luogo custodisce un racconto. Raggiungi una tappa per ascoltare la storia, usare l’audio, rispondere a voce e sbloccare badge.',
    startExploring: 'Inizia a esplorare Bari',
    signInOrProfile: 'Accedi / Profilo',
    mapTab: 'Mappa Missioni',
    questsTab: 'Missioni',
    profileTab: 'Profilo',
    listenStory: 'Ascolta la storia',
    listenPlace: 'Ascolta il luogo',
    listenQuiz: 'Leggi il quiz',
    voiceAnswer: 'Risposta vocale',
    listening: 'In ascolto... dì Opzione 1, 2 o 3',
    simulateArrival: 'Arriva e ascolta la storia',
    openMissionQuiz: 'Apri missione e quiz',
    storyHeading: 'Storia del luogo',
    arrivedStoryBanner: 'Sei arrivato! Ascolta prima la storia e poi apri il quiz.',
    nearbyTag: 'Vicino',
    completedOpenTag: 'Completato • Aperto',
    questPlaceTag: 'Tappa Missione',
    submitAnswer: 'Invia risposta',
    points: 'Punti',
    badges: 'Badge ottenuti',
    offlineBanner: 'Modalità offline: progressi salvati e sincronizzati appena torni online.'
  },
  es: {
    welcomeBadge: 'Bienvenido a Bari',
    welcomeTitle: 'Camina, escucha y descubre las historias de Bari',
    welcomeSubtitle:
      'Cada lugar guarda una historia. Acércate a un monumento para escuchar su relato, usar audio, responder por voz y ganar insignias.',
    startExploring: 'Empezar a explorar Bari',
    signInOrProfile: 'Iniciar sesión / Perfil',
    mapTab: 'Mapa de misiones',
    questsTab: 'Misiones',
    profileTab: 'Perfil',
    listenStory: 'Escuchar historia',
    listenPlace: 'Escuchar lugar',
    listenQuiz: 'Leer quiz',
    voiceAnswer: 'Responder por voz',
    listening: 'Escuchando... di Opción 1, 2 o 3',
    simulateArrival: 'Llegar y oír historia',
    openMissionQuiz: 'Abrir misión y quiz',
    storyHeading: 'Historia del lugar',
    arrivedStoryBanner: '¡Llegaste! Escucha primero la historia y luego abre el quiz.',
    nearbyTag: 'Cerca',
    completedOpenTag: 'Completado • Abierto',
    questPlaceTag: 'Lugar de misión',
    submitAnswer: 'Enviar respuesta',
    points: 'Puntos',
    badges: 'Insignias ganadas',
    offlineBanner: 'Modo sin conexión: tu progreso se sincronizará al volver la conexión.'
  },
  de: {
    welcomeBadge: 'Willkommen in Bari',
    welcomeTitle: 'Spazieren, hören und Baris Geschichten entdecken',
    welcomeSubtitle:
      'Jeder Ort hat seine eigene Geschichte. Erreiche einen Ort für die Story, Audio-Vorlesen, Sprachantworten und Abzeichen.',
    startExploring: 'Bari entdecken',
    signInOrProfile: 'Anmelden / Profil',
    mapTab: 'Quest-Karte',
    questsTab: 'Missionen',
    profileTab: 'Profil',
    listenStory: 'Geschichte hören',
    listenPlace: 'Ort anhören',
    listenQuiz: 'Quiz vorlesen',
    voiceAnswer: 'Sprachantwort',
    listening: 'Hört zu... sage Option 1, 2 oder 3',
    simulateArrival: 'Ankommen & Story hören',
    openMissionQuiz: 'Mission & Quiz öffnen',
    storyHeading: 'Ortsgeschichte',
    arrivedStoryBanner: 'Angekommen! Erst die Geschichte hören, dann das Quiz starten.',
    nearbyTag: 'In der Nähe',
    completedOpenTag: 'Erledigt • Offen',
    questPlaceTag: 'Quest-Ort',
    submitAnswer: 'Antwort senden',
    points: 'Punkte',
    badges: 'Verdiente Abzeichen',
    offlineBanner: 'Offline-Modus: Fortschritt wird lokal gespeichert und später synchronisiert.'
  },
  pt: {
    welcomeBadge: 'Bem-vindo a Bari',
    welcomeTitle: 'Caminhe, ouça e descubra as histórias de Bari',
    welcomeSubtitle:
      'Cada lugar tem uma história. Chegue a um ponto para ouvir o relato, usar áudio, responder por voz e conquistar medalhas.',
    startExploring: 'Começar a explorar Bari',
    signInOrProfile: 'Entrar / Perfil',
    mapTab: 'Mapa de missões',
    questsTab: 'Missões',
    profileTab: 'Perfil',
    listenStory: 'Ouvir história',
    listenPlace: 'Ouvir local',
    listenQuiz: 'Ler quiz',
    voiceAnswer: 'Resposta por voz',
    listening: 'A ouvir... diga Opção 1, 2 ou 3',
    simulateArrival: 'Chegar e ouvir história',
    openMissionQuiz: 'Abrir missão e quiz',
    storyHeading: 'História do local',
    arrivedStoryBanner: 'Chegou! Ouça primeiro a história e depois abra o quiz.',
    nearbyTag: 'Por perto',
    completedOpenTag: 'Concluído • Aberto',
    questPlaceTag: 'Local da missão',
    submitAnswer: 'Enviar resposta',
    points: 'Pontos',
    badges: 'Medalhas conquistadas',
    offlineBanner: 'Modo offline: progresso guardado e sincronizado quando voltar a ficar online.'
  },
  ar: {
    welcomeBadge: 'مرحباً بك في باري',
    welcomeTitle: 'تجوّل واستمع واكتشف حكايات باري',
    welcomeSubtitle:
      'لكل معلم قصة. اقترب من المكان للاستماع إلى قصته والاختبار الصوتي والإجابة بالصوت وجمع الشارات.',
    startExploring: 'ابدأ استكشاف باري',
    signInOrProfile: 'تسجيل الدخول / الملف',
    mapTab: 'خريطة المهام',
    questsTab: 'المهام',
    profileTab: 'الملف الشخصي',
    listenStory: 'استمع للقصة',
    listenPlace: 'استمع للمكان',
    listenQuiz: 'اقرأ الاختبار صوتياً',
    voiceAnswer: 'إجابة صوتية',
    listening: 'جارٍ الاستماع... قل الخيار ١ أو ٢ أو ٣',
    simulateArrival: 'الوصول وسماع القصة',
    openMissionQuiz: 'فتح المهمة والاختبار',
    storyHeading: 'قصة المكان',
    arrivedStoryBanner: 'لقد وصلت! استمع إلى القصة أولاً ثم افتح الاختبار.',
    nearbyTag: 'قريب',
    completedOpenTag: 'مكتمل • مفتوح',
    questPlaceTag: 'موقع مهمة',
    submitAnswer: 'إرسال الإجابة',
    points: 'نقاط',
    badges: 'الشارات المكتسبة',
    offlineBanner: 'وضع عدم الاتصال: يتم حفظ التقدم ومزامنته تلقائياً عند عودة الإنترنت.'
  },
  ja: {
    welcomeBadge: 'バーリへようこそ',
    welcomeTitle: '歩いて、聴いて、バーリの物語を見つけよう',
    welcomeSubtitle:
      'すべての名所に物語があります。到着したらストーリーや音声ガイドを聴き、音声でクイズに答えてバッジを集めましょう。',
    startExploring: 'バーリ探索を始める',
    signInOrProfile: 'ログイン / プロフィール',
    mapTab: 'クエストマップ',
    questsTab: 'ミッション',
    profileTab: 'プロフィール',
    listenStory: 'ストーリーを聴く',
    listenPlace: '場所の説明を聴く',
    listenQuiz: 'クイズを読み上げる',
    voiceAnswer: '音声で回答',
    listening: '聞き取り中... 選択肢1・2・3を言ってください',
    simulateArrival: '到着してストーリーを聴く',
    openMissionQuiz: 'ミッションとクイズを開く',
    storyHeading: '場所の物語',
    arrivedStoryBanner: '到着しました！まずストーリーを聴いてからクイズを開きましょう。',
    nearbyTag: '近く',
    completedOpenTag: '完了・オープン',
    questPlaceTag: 'クエスト地点',
    submitAnswer: '回答を送信',
    points: 'ポイント',
    badges: '獲得バッジ',
    offlineBanner: 'オフラインモード：進捗は保存され、再接続時に自動同期されます。'
  },
  zh: {
    welcomeBadge: '欢迎来到巴里',
    welcomeTitle: '漫步、聆听，探索巴里的城市故事',
    welcomeSubtitle:
      '每个地标都有一段故事。抵达景点即可聆听故事与语音导览、语音作答并赢取徽章。',
    startExploring: '开始探索巴里',
    signInOrProfile: '登录 / 个人档案',
    mapTab: '任务地图',
    questsTab: '任务',
    profileTab: '个人档案',
    listenStory: '聆听故事',
    listenPlace: '聆听景点介绍',
    listenQuiz: '朗读测验',
    voiceAnswer: '语音作答',
    listening: '正在聆听... 请说选项 1、2 或 3',
    simulateArrival: '抵达并聆听故事',
    openMissionQuiz: '打开任务与测验',
    storyHeading: '景点故事',
    arrivedStoryBanner: '已抵达景点！先聆听故事，再打开测验。',
    nearbyTag: '附近',
    completedOpenTag: '已完成 • 已解锁',
    questPlaceTag: '任务点',
    submitAnswer: '提交答案',
    points: '积分',
    badges: '已获徽章',
    offlineBanner: '离线模式：进度已本地保存，联网后将自动同步。'
  }
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const browserLang = (navigator.language || 'en').slice(0, 2).toLowerCase();
  const initial = TOURIST_LANGUAGES.some((l) => l.code === browserLang) ? browserLang : 'en';
  const [lang, setLang] = useState(initial);

  const currentLangObj =
    TOURIST_LANGUAGES.find((l) => l.code === lang) || TOURIST_LANGUAGES[0];

  const t = (key) => UI_STRINGS[lang]?.[key] || UI_STRINGS.en[key] || key;

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        speechLocale: currentLangObj.speechLocale,
        optionWord: currentLangObj.optionWord,
        spokenPrefix: currentLangObj.spokenPrefix,
        isRtl: lang === 'ar',
        languages: TOURIST_LANGUAGES,
        t
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
