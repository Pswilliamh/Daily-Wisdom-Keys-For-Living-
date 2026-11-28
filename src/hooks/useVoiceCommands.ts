import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActiveTab } from '../types/wisdom';

export interface VoiceCommandHandlers {
  onNextDay: () => void;
  onPrevDay: () => void;
  onJumpToDay: (day: number) => void;
  onSwitchTab: (tab: ActiveTab) => void;
  onSetTheme: (mode: 'light' | 'dark') => void;
  onToggleComplete: () => void;
  onArchiveCurrent: () => void;
  onReadAloud: () => void;
  onStopReading: () => void;
  onSyncNow: () => void;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function useVoiceCommands(handlers: VoiceCommandHandlers) {
  const [isSupported] = useState<boolean>(() => Boolean(getSpeechRecognitionCtor()));
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'en-US' | 'ja-JP'>('en-US');
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastActionFeedback, setLastActionFeedback] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback((text: string, lang = 'en-US') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setLastActionFeedback('Speech synthesis is unavailable in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.96;
    setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const speakBilingual = useCallback(
    (enText: string, jaText: string, mode: 'both' | 'en' | 'ja' = 'en') => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setLastActionFeedback('Speech synthesis is unavailable in this browser.');
        return;
      }
      window.speechSynthesis.cancel();
      const utterances: SpeechSynthesisUtterance[] = [];

      if (mode === 'both' || mode === 'en') {
        const uEn = new SpeechSynthesisUtterance(enText);
        uEn.lang = 'en-US';
        uEn.rate = 0.96;
        utterances.push(uEn);
      }
      if (mode === 'both' || mode === 'ja') {
        const uJa = new SpeechSynthesisUtterance(jaText);
        uJa.lang = 'ja-JP';
        uJa.rate = 0.96;
        utterances.push(uJa);
      }

      if (utterances.length === 0) return;
      setIsSpeaking(true);
      utterances[utterances.length - 1].onend = () => setIsSpeaking(false);
      utterances[utterances.length - 1].onerror = () => setIsSpeaking(false);
      utterances.forEach((u) => window.speechSynthesis.speak(u));
    },
    []
  );

  const interpretTranscript = useCallback((rawText: string) => {
    const text = rawText.trim().toLowerCase();
    const h = handlersRef.current;

    const enDayMatch = text.match(/\bday\s+(\d{1,2})\b/);
    const jaDayMatch = rawText.match(/(?:第)?(\d{1,2})日/);
    const dayStr = enDayMatch?.[1] || jaDayMatch?.[1];
    if (dayStr) {
      const n = Number(dayStr);
      if (n >= 1 && n <= 30) {
        h.onJumpToDay(n);
        h.onSwitchTab('reader');
        setLastActionFeedback(`Jumped to Day ${n}.`);
        return;
      }
    }

    if (text.includes('next') || rawText.includes('次')) {
      h.onNextDay();
      setLastActionFeedback('Moved to the next day.');
    } else if (text.includes('previous') || text.includes('back') || rawText.includes('前')) {
      h.onPrevDay();
      setLastActionFeedback('Moved to the previous day.');
    } else if (text.includes('start') || text.includes('home') || text.includes('roadmap') || text.includes('plan')) {
      h.onSwitchTab('start');
      setLastActionFeedback('Opened Start Here & Growth Plan.');
    } else if (text.includes('banquet') || text.includes('fruit') || text.includes('twelve')) {
      h.onSwitchTab('banquet');
      setLastActionFeedback('Opened 4-Week Banquet Table (12 Fruits).');
    } else if (text.includes('observatory') || text.includes('tree') || text.includes('conduit') || text.includes('3d')) {
      h.onSwitchTab('observatory');
      setLastActionFeedback('Opened 3D Tree of Life Observatory.');
    } else if (
      text.includes('book') ||
      text.includes('distill') ||
      text.includes('upload') ||
      text.includes('shelf')
    ) {
      h.onSwitchTab('books');
      setLastActionFeedback('Opened 31-Book Master Vault.');
    } else if (text.includes('archive') || text.includes('ledger') || text.includes('library') || rawText.includes('アーカイブ')) {
      if (text.includes('save') || text.includes('key') || rawText.includes('保存')) {
        h.onArchiveCurrent();
        setLastActionFeedback('Saved today’s cue card to your Ledger.');
      } else {
        h.onSwitchTab('archive');
        setLastActionFeedback('Opened Saved Ledger & Archive.');
      }
    } else if (text.includes('scroll') || text.includes('vault')) {
      h.onSwitchTab('scrollvault');
      setLastActionFeedback('Opened ScrollVault Bridge.');
    } else if (text.includes('reader') || text.includes('today') || text.includes('daily') || text.includes('drop') || text.includes('card')) {
      h.onSwitchTab('reader');
      setLastActionFeedback('Opened Today’s 3 Fruit Cue Cards.');
    } else if (text.includes('dark')) {
      h.onSetTheme('dark');
      setLastActionFeedback('Switched to Nocturne Dark mode.');
    } else if (text.includes('light')) {
      h.onSetTheme('light');
      setLastActionFeedback('Switched to Editorial Light mode.');
    } else if (text.includes('stop')) {
      h.onStopReading();
      setLastActionFeedback('Stopped audio playback.');
    } else if (text.includes('read') || text.includes('listen')) {
      h.onReadAloud();
      setLastActionFeedback('Reading today’s cue card aloud.');
    } else if (text.includes('complete') || text.includes('done') || text.includes('apply')) {
      h.onToggleComplete();
      setLastActionFeedback('Marked cue card applied.');
    } else if (text.includes('save')) {
      h.onArchiveCurrent();
      setLastActionFeedback('Saved to Ledger.');
    } else if (text.includes('sync')) {
      h.onSyncNow();
      setLastActionFeedback('Opened ScrollVault handoff.');
    } else {
      setLastActionFeedback(
        `Heard "${rawText}" — try "Today's drops", "12 fruits", "3D tree", "Open books", or "Next day".`
      );
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setLastActionFeedback('Voice recognition is not supported in this browser.');
      return;
    }

    stopListening();
    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = voiceLang;

    recognition.onresult = (event) => {
      const result = event.results[event.resultIndex];
      if (result && result.isFinal) {
        const transcript = result[0].transcript.trim();
        setLastTranscript(transcript);
        interpretTranscript(transcript);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setLastActionFeedback('Microphone permission was denied.');
      } else if (event.error !== 'no-speech') {
        setLastActionFeedback(`Voice error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
      setLastActionFeedback(
        'Listening for voice commands ("Today\'s drops", "12 fruits", "3D tree", "Open books", "Read aloud").'
      );
    } catch {
      setIsListening(false);
    }
  }, [interpretTranscript, stopListening, voiceLang]);

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return {
    isSupported,
    isListening,
    voiceLang,
    setVoiceLang,
    lastTranscript,
    lastActionFeedback,
    isSpeaking,
    startListening,
    stopListening,
    speakText,
    speakBilingual,
    stopSpeaking,
  };
}
