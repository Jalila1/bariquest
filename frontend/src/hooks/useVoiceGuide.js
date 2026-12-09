import { useState, useRef } from 'react';
import { useLanguage } from '../providers/LanguageProvider';

const NUMBER_WORDS = {
  0: ['0', '1', 'one', 'first', 'un', 'une', 'premier', 'première', 'uno', 'primo', 'prima', 'eins', 'erste'],
  1: ['2', 'two', 'second', 'deux', 'deuxième', 'due', 'secondo', 'seconda', 'dos', 'segundo', 'zwei', 'zweite'],
  2: ['3', 'three', 'third', 'trois', 'troisième', 'tre', 'terzo', 'terza', 'tres', 'tercero', 'drei', 'dritte'],
  3: ['4', 'four', 'fourth', 'quatre', 'quatrième', 'quattro', 'quarto', 'cuatro', 'vier']
};

export function useVoiceGuide() {
  const { speechLocale } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const recognitionRef = useRef(null);

  const speak = (text, onEnd) => {
    if (!('speechSynthesis' in window) || !text) {
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLocale;
    utterance.rate = 0.98;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      onEnd?.();
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const listenForOption = (options, onMatchedIndex) => {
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
  };

  return {
    speak,
    stopSpeaking,
    isSpeaking,
    listenForOption,
    isListening,
    lastTranscript
  };
}
