import { useState, useRef, useEffect, useCallback } from 'react';
import { useLanguage } from '../providers/LanguageProvider';

const NUMBER_WORDS = {
  0: ['0', '1', 'one', 'first', 'un', 'une', 'premier', 'première', 'uno', 'primo', 'prima', 'eins', 'erste'],
  1: ['2', 'two', 'second', 'deux', 'deuxième', 'due', 'secondo', 'seconda', 'dos', 'segundo', 'zwei', 'zweite'],
  2: ['3', 'three', 'third', 'trois', 'troisième', 'tre', 'terzo', 'terza', 'tres', 'tercero', 'drei', 'dritte'],
  3: ['4', 'four', 'fourth', 'quatre', 'quatrième', 'quattro', 'quarto', 'cuatro', 'vier']
};

const SLUG_MAP = [
  { slug: 'piazza-mercantile', keys: ['piazza mercantile', 'colonna della giustizia'] },
  { slug: 'basilica-san-nicola', keys: ['basilica di san nicola', 'san nicola'] },
  { slug: 'castello-normanno-svevo', keys: ['castello normanno', 'castello'] },
  { slug: 'teatro-petruzzelli', keys: ['petruzzelli'] },
  { slug: 'chiesa-russa', keys: ['chiesa russa'] },
  { slug: 'piazza-del-ferrarese', keys: ['ferrarese'] },
  { slug: 'lungomare-nazario-sauro', keys: ['lungomare', 'sauro'] },
  { slug: 'strada-delle-orecchiette', keys: ['orecchiette'] },
  { slug: 'cattedrale-san-sabino', keys: ['san sabino', 'cattedrale'] },
  { slug: 'pane-e-pomodoro', keys: ['pane e pomodoro'] }
];

function resolveAudioSlug(text) {
  const hay = String(text || '').toLowerCase();
  for (const entry of SLUG_MAP) {
    if (entry.keys.some((k) => hay.includes(k))) return entry.slug;
  }
  return 'piazza-mercantile';
}

export function useVoiceGuide() {
  const { speechLocale } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [hasVoiceForLocale] = useState(true);
  const [voiceWarning, setVoiceWarning] = useState('');

  const recognitionRef = useRef(null);
  const audioRef = useRef(null);
  const onEndRef = useRef(null);

  const stopSpeaking = useCallback(() => {
    const current = audioRef.current;
    audioRef.current = null;
    if (current) {
      current.onplay = null;
      current.onended = null;
      current.onerror = null;
      current.pause();
      current.currentTime = 0;
    }
    onEndRef.current = null;
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      const current = audioRef.current;
      audioRef.current = null;
      if (current) {
        current.onplay = null;
        current.onended = null;
        current.onerror = null;
        current.pause();
      }
    };
  }, []);

  const speak = useCallback(
    (text, onEnd) => {
      stopSpeaking();
      setVoiceWarning('');
      onEndRef.current = typeof onEnd === 'function' ? onEnd : null;

      const slug = resolveAudioSlug(text);
      const audio = new Audio(`/audio/${slug}.wav`);
      audioRef.current = audio;

      const finish = (warningMsg = '') => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        setIsSpeaking(false);
        if (warningMsg) setVoiceWarning(warningMsg);
        const cb = onEndRef.current;
        onEndRef.current = null;
        cb?.();
      };

      audio.onplay = () => {
        if (audioRef.current === audio) setIsSpeaking(true);
      };
      audio.onended = () => finish('');
      audio.onerror = () => finish(`Missing or unreadable /audio/${slug}.wav`);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish(`Playback blocked for /audio/${slug}.wav`));
      }
    },
    [stopSpeaking]
  );

  const listenForOption = useCallback(
    (options, onMatchedIndex) => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert('Speech recognition is not supported in this browser. Try Chrome or Edge.');
        return;
      }
      stopSpeaking();
      const recognition = new SpeechRecognition();
      recognition.lang = speechLocale || 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      recognitionRef.current = recognition;
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results[0])
          .map((alt) => alt.transcript.toLowerCase().trim())
          .join(' ');
        setLastTranscript(transcript);

        for (let idx = 0; idx < options.length; idx++) {
          const keywords = NUMBER_WORDS[idx] || [];
          if (keywords.some((kw) => new RegExp(`\\b${kw}\\b`, 'i').test(transcript))) {
            onMatchedIndex(idx);
            return;
          }
        }
        for (let idx = 0; idx < options.length; idx++) {
          const optWords = String(options[idx] || '')
            .toLowerCase()
            .split(/\W+/)
            .filter((w) => w.length > 3);
          if (optWords.some((w) => transcript.includes(w))) {
            onMatchedIndex(idx);
            return;
          }
        }
      };
      recognition.start();
    },
    [speechLocale, stopSpeaking]
  );

  return {
    speak,
    stopSpeaking,
    isSpeaking,
    listenForOption,
    isListening,
    lastTranscript,
    hasVoiceForLocale,
    voiceWarning
  };
}
