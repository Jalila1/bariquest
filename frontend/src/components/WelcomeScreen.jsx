import { Compass, MapPin, Volume2, Award, Sparkles, User, Trophy, WifiOff } from 'lucide-react';
import { useLanguage } from '../providers/LanguageProvider';

const COPY = {
  it: {
    badge: 'Benvenuti a Bari • Quest Game',
    title: 'Cammina, ascolta e conquista Bari',
    subtitle:
      'Esplora Bari Vecchia, ascolta le storie dei monumenti, rispondi ai quiz e colleziona tutti i timbri — anche offline.',
    start: 'Inizia la missione',
    profile: 'Accedi / Profilo',
    stats: [
      { label: 'Tappe', value: '10' },
      { label: 'Quiz', value: '+5 pts' },
      { label: 'Offline', value: 'Pronto' }
    ],
    steps: [
      { num: '1', title: 'Esplora', desc: 'Scegli un pin sulla mappa' },
      { num: '2', title: 'Ascolta & Gioca', desc: 'Completa il quiz da 5 domande' },
      { num: '3', title: 'Sblocca', desc: 'Ottieni timbri e certificato' }
    ],
    ribbon: 'Bari Vecchia • Piazza Mercantile • Lungomare',
    ribbonSub: 'Ascolta la storia • Mappa Missioni • Orecchiette & Focaccia'
  },
  en: {
    badge: 'Welcome to Bari • Quest Game',
    title: 'Walk, listen & conquer Bari',
    subtitle:
      'Explore Bari Vecchia, hear landmark stories, beat the quizzes and collect every stamp — even offline.',
    start: 'Start Mission',
    profile: 'Sign in / Profile',
    stats: [
      { label: 'Stops', value: '10' },
      { label: 'Quiz', value: '+5 pts' },
      { label: 'Offline', value: 'Ready' }
    ],
    steps: [
      { num: '1', title: 'Explore', desc: 'Pick a pin on the map' },
      { num: '2', title: 'Listen & Play', desc: 'Beat the 5-question quiz' },
      { num: '3', title: 'Unlock', desc: 'Earn stamps & certificate' }
    ],
    ribbon: 'Bari Vecchia • Piazza Mercantile • Lungomare',
    ribbonSub: 'Audio Stories • Mission Map • Orecchiette & Focaccia'
  },
  fr: {
    badge: 'Bienvenue à Bari • Jeu de Quête',
    title: 'Marchez, écoutez et conquérez Bari',
    subtitle:
      'Explorez Bari Vecchia, écoutez les histoires, réussissez les quiz et collectionnez les tampons — même hors ligne.',
    start: 'Lancer la mission',
    profile: 'Connexion / Profil',
    stats: [
      { label: 'Étapes', value: '10' },
      { label: 'Quiz', value: '+5 pts' },
      { label: 'Hors ligne', value: 'Prêt' }
    ],
    steps: [
      { num: '1', title: 'Explorez', desc: 'Choisissez un lieu' },
      { num: '2', title: 'Écoutez & Jouez', desc: '5 questions par quête' },
      { num: '3', title: 'Débloquez', desc: 'Tampons et certificat' }
    ],
    ribbon: 'Bari Vecchia • Piazza Mercantile • Lungomare',
    ribbonSub: 'Histoires audio • Carte des missions • Orecchiette & Focaccia'
  },
  es: {
    badge: 'Bienvenido a Bari • Juego de Misiones',
    title: 'Camina, escucha y conquista Bari',
    subtitle:
      'Explora Bari Vecchia, escucha las historias, supera los cuestionarios y consigue todos los sellos — incluso sin conexión.',
    start: 'Iniciar misión',
    profile: 'Entrar / Perfil',
    stats: [
      { label: 'Paradas', value: '10' },
      { label: 'Quiz', value: '+5 pts' },
      { label: 'Offline', value: 'Listo' }
    ],
    steps: [
      { num: '1', title: 'Explora', desc: 'Elige un punto en el mapa' },
      { num: '2', title: 'Escucha y juega', desc: '5 preguntas por misión' },
      { num: '3', title: 'Desbloquea', desc: 'Sellos y certificado' }
    ],
    ribbon: 'Bari Vecchia • Piazza Mercantile • Lungomare',
    ribbonSub: 'Audio historias • Mapa de misiones • Orecchiette & Focaccia'
  }
};

export default function WelcomeScreen({ onStartExploring, onOpenProfile }) {
  const { lang, setLang } = useLanguage();
  const shortLang = String(lang || 'it').split('-')[0].toLowerCase();
  const c = COPY[shortLang] || COPY.it;

  return (
    <div style={styles.page}>
      <style>{`
        @keyframes bqFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-6px) rotate(6deg); }
        }
        @keyframes bqPulseGlow {
          0%, 100% { box-shadow: 0 12px 28px rgba(234, 88, 12, 0.34); }
          50% { box-shadow: 0 16px 36px rgba(234, 88, 12, 0.52); }
        }
        .bq-start-btn {
          animation: bqPulseGlow 2.4s ease-in-out infinite;
          transition: transform 0.15s ease, filter 0.15s ease;
        }
        .bq-start-btn:hover {
          transform: translateY(-2px) scale(1.015);
          filter: brightness(1.04);
        }
        .bq-start-btn:active {
          transform: translateY(1px) scale(0.99);
        }
        .bq-compass-spin {
          animation: bqFloat 3.6s ease-in-out infinite;
        }
      `}</style>

      <div style={styles.card}>
        {/* Top row: Game badge + Language selector */}
        <div style={styles.topRow}>
          <span style={styles.badge}>
            <Sparkles size={14} />
            {c.badge}
          </span>
          <select
            value={shortLang}
            onChange={(e) => setLang?.(e.target.value)}
            style={styles.langSelect}
            aria-label="Language"
          >
            <option value="it">Italiano</option>
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="es">Español</option>
          </select>
        </div>

        {/* Hero game banner */}
        <div style={styles.hero}>
          <div style={styles.heroOrbLeft} className="bq-compass-spin">
            <Compass size={32} color="#ea580c" strokeWidth={2.4} />
          </div>
          <div style={{ flex: 1, minWidth: 0, zIndex: 1 }}>
            <div style={styles.heroTitle}>{c.ribbon}</div>
            <div style={styles.heroSub}>{c.ribbonSub}</div>
          </div>
          <div style={styles.heroDecorCircle} aria-hidden="true" />
        </div>

        {/* Game stats pills */}
        <div style={styles.statsRow}>
          <div style={styles.statPill}>
            <MapPin size={15} color="#ea580c" />
            <strong>{c.stats[0].value}</strong>
            <span>{c.stats[0].label}</span>
          </div>
          <div style={styles.statPill}>
            <Trophy size={15} color="#ca8a04" />
            <strong>{c.stats[1].value}</strong>
            <span>{c.stats[1].label}</span>
          </div>
          <div style={styles.statPill}>
            <WifiOff size={15} color="#0d9488" />
            <strong>{c.stats[2].value}</strong>
            <span>{c.stats[2].label}</span>
          </div>
        </div>

        {/* Headline */}
        <h1 style={styles.title}>{c.title}</h1>
        <p style={styles.subtitle}>{c.subtitle}</p>

        {/* 3-step quest loop preview */}
        <div style={styles.stepsGrid}>
          {c.steps.map((s) => (
            <div key={s.num} style={styles.stepCard}>
              <div style={styles.stepNum}>{s.num}</div>
              <div>
                <div style={styles.stepTitle}>{s.title}</div>
                <div style={styles.stepDesc}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div style={styles.actions}>
          <button
            type="button"
            onClick={onStartExploring}
            className="bq-start-btn"
            style={styles.primaryBtn}
          >
            <Compass size={20} />
            {c.start}
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            style={styles.secondaryBtn}
          >
            <User size={18} />
            {c.profile}
          </button>
        </div>

        {/* Subtle feature footer */}
        <div style={styles.footerHints}>
          <span><Volume2 size={13} /> Audio Guide</span>
          <span><Award size={13} /> PDF Certificate</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
    background:
      'radial-gradient(circle at 20% 20%, #fef3c7 0%, #fffaf0 45%, #e0f2fe 100%)'
  },
  card: {
    width: '100%',
    maxWidth: '580px',
    background: '#ffffff',
    borderRadius: '28px',
    padding: '26px',
    border: '1.5px solid #fed7aa',
    boxShadow: '0 24px 60px rgba(15, 23, 42, 0.12)'
  },
  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    marginBottom: '18px'
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#ffedd5',
    color: '#c2410c',
    fontWeight: 800,
    fontSize: '0.8rem',
    padding: '6px 12px',
    borderRadius: '999px'
  },
  langSelect: {
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    padding: '6px 10px',
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#1e293b',
    background: '#f8fafc',
    cursor: 'pointer'
  },
  hero: {
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '18px',
    borderRadius: '20px',
    background: 'linear-gradient(120deg, #fde68a 0%, #d9f99d 45%, #bae6fd 100%)',
    marginBottom: '14px'
  },
  heroOrbLeft: {
    width: '54px',
    height: '54px',
    borderRadius: '16px',
    background: 'rgba(255,255,255,0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 8px 20px rgba(234, 88, 12, 0.18)',
    zIndex: 1
  },
  heroTitle: {
    fontWeight: 900,
    fontSize: '0.96rem',
    color: '#0f172a'
  },
  heroSub: {
    fontSize: '0.8rem',
    color: '#334155',
    marginTop: '3px',
    fontWeight: 600
  },
  heroDecorCircle: {
    position: 'absolute',
    right: '-24px',
    bottom: '-28px',
    width: '104px',
    height: '104px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.45)'
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '8px',
    marginBottom: '18px'
  },
  statPill: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '5px',
    padding: '8px 10px',
    borderRadius: '12px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    fontSize: '0.8rem',
    color: '#334155'
  },
  title: {
    margin: '0 0 8px',
    fontSize: '1.65rem',
    fontWeight: 900,
    color: '#0f172a',
    letterSpacing: '-0.02em',
    lineHeight: 1.2
  },
  subtitle: {
    margin: '0 0 18px',
    fontSize: '0.95rem',
    color: '#475569',
    lineHeight: 1.5
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '10px',
    marginBottom: '22px'
  },
  stepCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    padding: '12px',
    borderRadius: '14px',
    background: '#fffaf5',
    border: '1px solid #fed7aa'
  },
  stepNum: {
    width: '24px',
    height: '24px',
    borderRadius: '999px',
    background: '#ea580c',
    color: '#ffffff',
    fontWeight: 900,
    fontSize: '0.78rem',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepTitle: {
    fontWeight: 800,
    fontSize: '0.84rem',
    color: '#1e293b'
  },
  stepDesc: {
    fontSize: '0.74rem',
    color: '#64748b',
    lineHeight: 1.35
  },
  actions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  primaryBtn: {
    flex: '1 1 220px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '14px',
    padding: '14px 20px',
    fontWeight: 800,
    fontSize: '1rem',
    cursor: 'pointer'
  },
  secondaryBtn: {
    flex: '0 1 auto',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    background: '#f1f5f9',
    color: '#1e293b',
    border: '1.5px solid #e2e8f0',
    borderRadius: '14px',
    padding: '14px 18px',
    fontWeight: 700,
    fontSize: '0.92rem',
    cursor: 'pointer'
  },
  footerHints: {
    display: 'flex',
    justifyContent: 'center',
    gap: '18px',
    marginTop: '16px',
    fontSize: '0.76rem',
    color: '#64748b',
    fontWeight: 600
  }
};