import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, X, Sparkles } from 'lucide-react';
import { useQueue } from '../context/QueueContext';

const SPEECH_LANG_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

const QUICK_PROMPTS = {
  en: ['Show hospitals', 'Least crowded centre', 'My token status', 'Switch to Hindi'],
  hi: ['अस्पताल दिखाओ', 'सबसे कम भीड़ वाला केंद्र', 'मेरा टोकन स्थिति', 'मराठी में बदलो'],
  mr: ['रुग्णालय दाखवा', 'कमी गर्दीचे केंद्र', 'माझे टोकन स्थिती', 'English'],
};

export default function VoiceAssistantModal({ open, onClose, onNavigate, onFilterCategory }) {
  const { lang, setLang, centres, activeUserToken, pushToast } = useQueue();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const recognitionRef = useRef(null);

  if (!open) return null;

  const speak = (text) => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = SPEECH_LANG_MAP[lang] || 'en-IN';
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Ignore speech errors
    }
  };

  const handleCommand = (rawText) => {
    const q = (rawText || '').toLowerCase();
    setTranscript(rawText);

    if (q.includes('hindi') || q.includes('हिंदी') || q.includes('हिन्दी')) {
      setLang('hi');
      const msg = 'भाषा हिंदी में बदल दी गई है।';
      setReply(msg);
      speak(msg);
      return;
    }
    if (q.includes('marathi') || q.includes('मराठी')) {
      setLang('mr');
      const msg = 'भाषा मराठीत बदलली आहे.';
      setReply(msg);
      speak(msg);
      return;
    }
    if (q.includes('english') || q.includes('इंग्रजी') || q.includes('अंग्रेज़ी')) {
      setLang('en');
      const msg = 'Switched language to English.';
      setReply(msg);
      speak(msg);
      return;
    }
    if (q.includes('token') || q.includes('टोकन')) {
      if (activeUserToken) {
        const msg = `Your token ${activeUserToken.tokenNumber} is ${activeUserToken.status} at ${activeUserToken.centreName}.`;
        setReply(msg);
        speak(msg);
      } else {
        const msg = 'No active token booked yet. Opening Discover.';
        setReply(msg);
        speak(msg);
      }
      onNavigate?.(activeUserToken ? 'token' : 'discover');
      return;
    }
    if (q.includes('hospital') || q.includes('अस्पताल') || q.includes('रुग्णालय')) {
      onFilterCategory?.('hospital');
      onNavigate?.('discover');
      const msg = 'Showing nearby hospitals.';
      setReply(msg);
      speak(msg);
      return;
    }
    if (q.includes('bank') || q.includes('बैंक') || q.includes('बँक')) {
      onFilterCategory?.('bank');
      onNavigate?.('discover');
      const msg = 'Showing nearby banks.';
      setReply(msg);
      speak(msg);
      return;
    }
    if (q.includes('ration') || q.includes('राशन') || q.includes('रेशन')) {
      onFilterCategory?.('ration');
      onNavigate?.('discover');
      const msg = 'Showing nearby ration stores.';
      setReply(msg);
      speak(msg);
      return;
    }
    if (
      q.includes('rto') ||
      q.includes('govt') ||
      q.includes('government') ||
      q.includes('सरकारी')
    ) {
      onFilterCategory?.('govt');
      onNavigate?.('discover');
      const msg = 'Showing government and RTO offices.';
      setReply(msg);
      speak(msg);
      return;
    }
    if (q.includes('least') || q.includes('low') || q.includes('भीड़') || q.includes('गर्दी')) {
      const active = centres.filter((c) => c.active !== false);
      const best = [...active].sort(
        (a, b) =>
          a.counters.reduce((s, x) => s + x.queueCount, 0) -
          b.counters.reduce((s, x) => s + x.queueCount, 0)
      )[0];
      const msg = best
        ? `${best.name} currently has the lowest queue load (${best.distanceKm} km away).`
        : 'No active centres found.';
      setReply(msg);
      speak(msg);
      onNavigate?.('discover');
      return;
    }

    const fallback = 'Try saying "Show hospitals", "Least crowded centre", or "My token status".';
    setReply(fallback);
    speak(fallback);
  };

  const toggleListen = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      pushToast(
        'Voice Not Supported',
        'Use the quick command buttons below on this browser.',
        'info'
      );
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = SPEECH_LANG_MAP[lang] || 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;

    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      pushToast('Mic Error', 'Could not hear clearly. Try again or tap a prompt.', 'warning');
    };
    rec.onresult = (event) => {
      const text = event.results?.[0]?.[0]?.transcript || '';
      if (text) handleCommand(text);
    };
    rec.start();
  };

  const prompts = QUICK_PROMPTS[lang] || QUICK_PROMPTS.en;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 24, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 24, opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm glass-strong rounded-3xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700">
              <Sparkles className="w-4 h-4" />
              Voice Assistant ({lang.toUpperCase()})
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl glass-pill text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="text-center py-2">
            <button
              onClick={toggleListen}
              className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-lg transition active:scale-95 ${
                listening
                  ? 'bg-rose-500 text-white animate-pulse shadow-rose-500/35'
                  : 'bg-gradient-to-br from-sky-500 via-indigo-500 to-teal-500 text-white shadow-sky-500/30'
              }`}
            >
              {listening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
            <p className="text-xs font-bold text-slate-700 mt-3">
              {listening
                ? 'Listening… speak in Marathi, Hindi, or English'
                : 'Tap the mic to speak'}
            </p>
          </div>

          {(transcript || reply) && (
            <div className="rounded-2xl bg-white/75 border border-slate-200/80 p-3 space-y-1.5 text-xs">
              {transcript && (
                <p className="text-slate-500">
                  You: <strong className="text-slate-800">{transcript}</strong>
                </p>
              )}
              {reply && (
                <p className="text-sky-800 font-semibold flex items-start gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  {reply}
                </p>
              )}
            </div>
          )}

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Quick Commands
            </p>
            <div className="flex flex-wrap gap-1.5">
              {prompts.map((p) => (
                <button
                  key={p}
                  onClick={() => handleCommand(p)}
                  className="px-2.5 py-1.5 rounded-full glass-pill text-[11px] font-semibold text-slate-700 hover:border-sky-500/40"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
