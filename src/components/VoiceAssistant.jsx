import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { matchAssistantIntent } from '../utils/knowledge';

const QUICK_PROMPTS = [
  'Show projects',
  'Open Nagrik Sathi',
  'What are her skills',
  'Show certificates',
  'Download resume',
  'Go to contact',
];

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function VoiceAssistant({
  isOpen,
  onOpenChange,
  onScrollTo,
  onOpenProject,
  onDownloadResume,
}) {
  const prefersReduced = useReducedMotion();
  const { showToast } = useToast();

  const [speechSupported] = useState(() => Boolean(getSpeechRecognitionCtor()));
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Hi! Ask me about Tamanna’s projects, skills, certificates, internship, or use voice commands like "open Nagrik Sathi" or "show projects".',
    },
  ]);

  const recognitionRef = useRef(null);
  const msgCounterRef = useRef(0);
  const listEndRef = useRef(null);

  const speakText = useCallback(
    (text) => {
      if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.02;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore TTS failures gracefully
      }
    },
    [isMuted]
  );

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop error
    }
    setIsListening(false);
  }, []);

  const handleToggleOpen = useCallback(
    (nextOpen) => {
      if (!nextOpen) {
        stopListening();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange, stopListening]
  );

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup stop error
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, [messages, isOpen, prefersReduced]);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  const processQuery = useCallback(
    (query) => {
      const cleaned = String(query || '').trim();
      if (!cleaned) return;

      const { reply, action } = matchAssistantIntent(cleaned);

      msgCounterRef.current += 1;
      const userId = `u-${msgCounterRef.current}`;
      const botId = `a-${msgCounterRef.current}`;

      setMessages((prev) => [
        ...prev.slice(-8),
        { id: userId, sender: 'user', text: cleaned },
        { id: botId, sender: 'assistant', text: reply },
      ]);

      if (action?.type === 'SCROLL_TO' && action.target) {
        onScrollTo?.(action.target);
      } else if (action?.type === 'OPEN_PROJECT' && action.projectId) {
        onOpenProject?.(action.projectId);
      } else if (action?.type === 'DOWNLOAD_RESUME') {
        onDownloadResume?.();
      }

      speakText(reply);
    },
    [onDownloadResume, onOpenProject, onScrollTo, speakText]
  );

  const handleStartListening = () => {
    if (isListening) {
      stopListening();
      return;
    }

    const SpeechRecognitionCtor = getSpeechRecognitionCtor();
    if (!SpeechRecognitionCtor) {
      showToast({
        title: 'Voice input unavailable',
        description: 'Your browser does not support Web Speech recognition. Use the text box instead.',
        type: 'info',
      });
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setLiveTranscript('');
      };

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += piece;
          } else {
            interim += piece;
          }
        }
        setLiveTranscript(finalText || interim);
        if (finalText.trim()) {
          processQuery(finalText);
          setLiveTranscript('');
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        const errorCode = event?.error || 'unknown';
        if (errorCode === 'not-allowed' || errorCode === 'service-not-allowed') {
          showToast({
            title: 'Microphone permission denied',
            description: 'Allow mic access in browser settings or type your question below.',
            type: 'warning',
          });
        } else if (errorCode === 'no-speech') {
          showToast({
            title: 'No speech detected',
            description: 'Try speaking closer to your mic or type a query.',
            type: 'info',
          });
        } else if (errorCode !== 'aborted') {
          showToast({
            title: 'Voice recognition error',
            description: 'Switched smoothly — you can type your query below.',
            type: 'warning',
          });
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      showToast({
        title: 'Unable to start microphone',
        description: 'Use the text input below to query the portfolio assistant.',
        type: 'warning',
      });
    }
  };

  const handleSubmitText = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    processQuery(inputText);
    setInputText('');
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {isOpen ? (
          <motion.section
            role="dialog"
            aria-label="Portfolio Voice Assistant"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            className="mb-3 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-md dark:border-slate-700 dark:bg-[#0d131a]/95"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Portfolio Assistant
                  </h2>
                  <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                    Local intent matcher · Zero fabrication
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Unmute spoken replies' : 'Mute spoken replies'}
                  aria-pressed={isMuted}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleOpen(false)}
                  aria-label="Close assistant"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Transcript / Messages */}
            <div className="max-h-64 space-y-2.5 overflow-y-auto px-4 py-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.sender === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {isListening ? (
                <div
                  aria-live="polite"
                  className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300"
                >
                  <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                    {!prefersReduced ? (
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    ) : null}
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  </span>
                  <span className="truncate font-medium">
                    {liveTranscript || 'Listening... speak a command'}
                  </span>
                </div>
              ) : null}

              <div ref={listEndRef} />
            </div>

            {/* Quick suggestion chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-slate-200/80 px-4 py-2 dark:border-slate-800/80">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => processQuery(prompt)}
                  className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-emerald-300"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Controls: Mic (if supported) + Text input fallback */}
            <form
              onSubmit={handleSubmitText}
              className="border-t border-slate-200 p-3 dark:border-slate-800"
            >
              {!speechSupported ? (
                <p className="mb-2 text-[11px] text-slate-500 dark:text-slate-400">
                  Voice recognition is unsupported in this browser — type a command below.
                </p>
              ) : null}

              <div className="flex items-center gap-2">
                {speechSupported ? (
                  <button
                    type="button"
                    onClick={handleStartListening}
                    aria-label={isListening ? 'Stop listening' : 'Start voice command'}
                    aria-pressed={isListening}
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                      isListening
                        ? 'border-rose-500/50 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Mic className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                ) : null}

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder='Ask e.g. "open Nagrik Sathi"...'
                  aria-label="Ask portfolio assistant"
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:placeholder:text-slate-500"
                />

                <button
                  type="submit"
                  aria-label="Send message to assistant"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => handleToggleOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close voice assistant' : 'Open voice assistant'}
          className="group relative inline-flex h-13 w-13 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition-transform hover:scale-105 hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          {isListening && !prefersReduced ? (
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-50"
            />
          ) : null}
          {isOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Mic className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
