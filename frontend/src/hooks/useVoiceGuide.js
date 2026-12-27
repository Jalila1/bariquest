import { useState, useRef, useEffect, useCallback } from 'react';
import { useLanguage } from '../providers/LanguageProvider';

const NUMBER_WORDS = {
  0: ['0', '1', 'one', 'first', 'un', 'une', 'premier', 'première', 'uno', 'primo', 'prima', 'eins', 'erste'],
  1: ['2', 'two', 'second', 'deux', 'deuxième', 'due', 'secondo', 'seconda', 'dos', 'segundo', 'zwei', 'zweite'],
  2: ['3', 'three', 'third', 'trois', 'troisième', 'tre', 'terzo', 'terza', 'tres', 'tercero', 'drei', 'dritte'],
  3: ['4', 'four', 'fourth', 'quatre', 'quatrième', 'quattro', 'quarto', 'cuatro', 'vier']
};

function pickVoiceForLocale(locale) {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  const normalized = (locale || 'en-US').toLowerCase();
  const shortLang = normalized.split('-')[0];

  const scored = voices
    .filter((v) => {
      const vl = (v.lang || '').toLowerCase();
      return vl === normalized || vl.startsWith(`${shortLang}-`) || vl === shortLang;
    })
    .map((v) => {
      const name = (v.name || '').toLowerCase();
      const vl = (v.lang || '').toLowerCase();
      let score = 0;
      if (vl === normalized) score += 10;
      else if (vl.startsWith(`${shortLang}-`)) score += 6;
      if (name.includes('natural') || name.includes('neural') || name.includes('online')) score += 12;
      if (name.includes('google') || name.includes('microsoft')) score += 6;
      if (v.localService) score += 1;
      return { voice: v, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.voice || null;
}

function cleanNarrationText(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[•·|]/g, ', ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
}

export function useVoiceGuide() {
  const { speechLocale } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const recognitionRef = useRef(null);
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return undefined;
    const handleVoicesChanged = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    handleVoicesChanged();
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      window.speechSynthesis.cancel();
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text, onEnd) => {
      const cleaned = cleanNarrationText(text);
      if (!('speechSynthesis' in window) || !cleaned) {
        onEnd?.();
        return;
      }

      window.speechSynthesis.cancel();

      const matchedVoice = pickVoiceForLocale(speechLocale);
      const chunks = cleaned.match(/[^.!?]+[.!?]?/g) || [cleaned];
      let idx = 0;

      const playNext = () => {
        if (idx >= chunks.length) {
          utteranceRef.current = null;
          setIsSpeaking(false);
          onEnd?.();
          return;
        }

        const part = chunks[idx++].trim();
        if (!part) {
          playNext();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(part);
        utterance.lang = matchedVoice?.lang || speechLocale || 'en-US';
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
        utterance.rate = utterance.lang.toLowerCase().startsWith('it') ? 0.92 : 0.95;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = playNext;
        utterance.onerror = () => {
          utteranceRef.current = null;
          setIsSpeaking(false);
          onEnd?.();
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      };

      playNext();
    },
    [speechLocale]
  );

  const listenForOption = useCallback(
    (options, onMatchedIndex) => {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        alert('Speech recognition is not supported in this browser. Try Chrome or Edge.');
        return;
      }

      stopSpeaking();
      const recognition = new SpeechRecognition();
      recognition.lang = speechLocale;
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
          const optWords = options[idx]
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
    lastTranscript
  };
}