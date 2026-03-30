import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, Sparkles, RefreshCw, Heart, ChevronLeft, AlertTriangle, ClipboardList, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

import { useSpeech } from '@/hooks/use-speech';
import { ActionButton } from '@/components/ui/action-button';
import { PainScale } from '@/components/pain-scale';
import type { Character } from '@/lib/characters';

interface AIResponse {
  short_answer: string;
  extra_help: string;
  keywords: string[];
  image_prompt: string;
  is_emergency: boolean;
}

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface HomeProps {
  character: Character;
  onChangeBuddy: () => void;
}


export default function Home({ character, onChangeBuddy }: HomeProps) {
  const {
    isListening,
    interimTranscript,
    finalTranscript,
    setFinalTranscript,
    error: speechError,
    startListening,
    stopListening,
  } = useSpeech();

  const [aiResult, setAiResult] = useState<AIResponse | null>(null);
  const [showFallback, setShowFallback] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [painLevelSelected, setPainLevelSelected] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [isSummary, setIsSummary] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

  const speakText = useCallback(async (text: string) => {
    try {
      setIsSpeaking(true);
      // Remove emoji before TTS — they don't read naturally aloud
      const cleanText = text.replace(/\p{Emoji}/gu, '').replace(/\s{2,}/g, ' ').trim();
      const res = await fetch(`${BASE}/api/medikid/speak`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText }),
      });
      if (!res.ok) throw new Error('TTS failed');
      const { audio_b64 } = await res.json();
      const audio = new Audio(`data:audio/mp3;base64,${audio_b64}`);
      audioRef.current = audio;
      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => setIsSpeaking(false);
      await audio.play();
    } catch {
      setIsSpeaking(false);
    }
  }, [BASE]);

  const generateImage = useCallback(async (prompt: string) => {
    if (!prompt) return;
    try {
      const res = await fetch(`${BASE}/api/openai/generate-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, size: '512x512' }),
      });
      if (!res.ok) return;
      const { b64_json } = await res.json();
      setGeneratedImage(`data:image/png;base64,${b64_json}`);
    } catch {
      // silently fail — image is optional
    }
  }, [BASE]);

  const triggerConfetti = () => {
    const duration = 2000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };
    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;
    const interval: ReturnType<typeof setInterval> = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);
      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: ['#FF6B6B', '#4ADE80', '#FFD93D', '#60A5FA', '#A78BFA'] });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: ['#FF6B6B', '#4ADE80', '#FFD93D', '#60A5FA', '#A78BFA'] });
    }, 250);
  };

  const handleTranscript = useCallback(async (transcript: string, historySnapshot?: ConversationMessage[]) => {
    if (!transcript.trim()) return;
    setIsThinking(true);
    setAiResult(null);
    setShowFallback(false);
    setPainLevelSelected(null);
    setGeneratedImage(null);
    setError(null);
    setIsSummary(false);

    // Use provided snapshot or current history
    const currentHistory = historySnapshot ?? conversationHistory;

    try {
      const res = await fetch(`${BASE}/api/medikid/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          characterName: character.name,
          history: currentHistory,
        }),
      });

      if (!res.ok) throw new Error('Translation failed');

      const data: AIResponse = await res.json();
      setAiResult(data);
      setIsThinking(false);

      if (data.is_emergency) {
        setError(data.short_answer);
        return;
      }

      // Append this exchange to conversation history
      const userMsg: ConversationMessage = { role: 'user', content: `${transcript} [Character: ${character.name}]` };
      const assistantMsg: ConversationMessage = { role: 'assistant', content: JSON.stringify(data) };
      setConversationHistory(prev => [...prev, userMsg, assistantMsg]);

      // Speak the response
      await speakText(data.short_answer);

      // Trigger confetti for successful (non-pain) translations
      const isPainRelated = data.keywords.some(k => ['pain', 'ouch', 'hurt', 'ache'].includes(k.toLowerCase()));
      if (!isPainRelated) triggerConfetti();

      // Generate contextual image in the background
      if (data.image_prompt) generateImage(data.image_prompt);
    } catch {
      setIsThinking(false);
      setShowFallback(true);
    }
  }, [BASE, character.name, speakText, generateImage, conversationHistory]);

  const handleEndSession = useCallback(async () => {
    if (conversationHistory.length === 0) return;
    setIsThinking(true);
    setAiResult(null);
    setShowFallback(false);
    setPainLevelSelected(null);
    setGeneratedImage(null);
    setError(null);

    try {
      const res = await fetch(`${BASE}/api/medikid/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: 'Summarise the session.',
          characterName: character.name,
          history: conversationHistory,
          summarize: true,
        }),
      });

      if (!res.ok) throw new Error('Summary failed');

      const data: AIResponse = await res.json();
      setAiResult(data);
      setIsSummary(true);
      setIsThinking(false);
      await speakText(data.short_answer);
    } catch {
      setIsThinking(false);
      setShowFallback(true);
    }
  }, [BASE, character.name, conversationHistory, speakText]);

  // Wire speech recognition to AI translate
  useSpeechEffect(finalTranscript, handleTranscript, setFinalTranscript);

  const handleListenClick = () => {
    if (isListening) {
      stopListening();
    } else {
      setAiResult(null);
      setShowFallback(false);
      setPainLevelSelected(null);
      setGeneratedImage(null);
      setError(null);
      startListening();
    }
  };

  const handlePainSelect = (level: number) => {
    setPainLevelSelected(level);
    speakText(`You selected level ${level}. You are so brave! We will let the doctor know right away.`);
  };

  const handleReset = () => {
    setAiResult(null);
    setShowFallback(false);
    setFinalTranscript('');
    setPainLevelSelected(null);
    setGeneratedImage(null);
    setError(null);
    setCopied(false);
    setIsSummary(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
  };

  const handleNewSession = () => {
    handleReset();
    setConversationHistory([]);
  };

  const handleCopyNotes = (notes: string, painLevel: number | null) => {
    const painLine = painLevel !== null ? `\n• Pain level selected by child: ${painLevel} out of 10.` : '';
    const text = notes + painLine;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const renderSpeechBubble = () => {
    const displayError = error || speechError;
    if (displayError) {
      return (
        <div className="text-center p-4 flex flex-col items-center gap-3">
          <AlertTriangle className="w-12 h-12 text-red-500" />
          <p className="text-xl font-black text-red-700">Important!</p>
          <p className="text-lg font-bold text-red-600">{displayError}</p>
        </div>
      );
    }

    if (isThinking) {
      return (
        <div className="text-center p-6 flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            className="w-14 h-14 rounded-full border-4 border-purple-200 border-t-purple-600"
          />
          <p className="text-2xl font-black text-purple-700">
            {character.name} is thinking...
          </p>
          {finalTranscript && (
            <p className="text-base text-purple-400 italic">"{finalTranscript}"</p>
          )}
        </div>
      );
    }

    if (isListening) {
      return (
        <div className="text-center p-6 flex flex-col items-center">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-16 h-16 bg-pink-100 text-pink-500 rounded-full flex items-center justify-center mb-4"
          >
            <Mic className="w-8 h-8" />
          </motion.div>
          <p className="text-2xl font-black text-purple-700 animate-pulse">I'm listening...</p>
          {interimTranscript && (
            <p className="text-lg text-purple-400 mt-4 italic font-medium">"{interimTranscript}"</p>
          )}
        </div>
      );
    }

    if (aiResult) {
      const isPainRelated = aiResult.keywords.some(k =>
        ['pain', 'ouch', 'hurt', 'ache', 'sore'].includes(k.toLowerCase())
      );

      return (
        <div className="flex flex-col items-center p-2 w-full gap-4">
          {/* Generated image */}
          {generatedImage && (
            <motion.img
              src={generatedImage}
              alt="Illustration"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-48 h-48 object-cover rounded-2xl shadow-md"
            />
          )}

          {/* Main answer */}
          <p className="text-2xl md:text-3xl font-black text-purple-800 text-center leading-relaxed tracking-wide">
            {aiResult.short_answer}
          </p>

          {/* Hear again button */}
          <button
            onClick={() => speakText(aiResult.short_answer)}
            disabled={isSpeaking}
            className="flex items-center gap-2 text-pink-500 font-bold hover:text-pink-600 bg-pink-50 px-4 py-2 rounded-full transition-colors disabled:opacity-50"
          >
            <Volume2 className="w-5 h-5" />
            {isSpeaking ? 'Speaking...' : 'Hear it again'}
          </button>

          {/* Caregiver / clinician notes */}
          {aiResult.extra_help && (
            <div className="w-full bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <span className="text-sm font-black text-blue-800 uppercase tracking-wide">
                    {isSummary ? 'Session summary — for doctor / caregiver' : 'Notes for doctor / caregiver'}
                  </span>
                </div>
                <button
                  onClick={() => handleCopyNotes(aiResult.extra_help, painLevelSelected)}
                  className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 bg-white border border-blue-200 px-3 py-1.5 rounded-full transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy notes'}
                </button>
              </div>
              <ul className="flex flex-col gap-1.5">
                {aiResult.extra_help
                  .split('\n')
                  .map(line => line.replace(/^[•\-]\s*/, '').trim())
                  .filter(Boolean)
                  .map((line, i) => (
                    <li key={i} className="flex gap-2 items-start">
                      <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0 mt-1.5" />
                      <span className="text-sm text-blue-900 font-medium leading-snug">{line}</span>
                    </li>
                  ))}
                {painLevelSelected !== null && (
                  <li className="flex gap-2 items-start">
                    <span className="w-2 h-2 rounded-full bg-orange-400 flex-shrink-0 mt-1.5" />
                    <span className="text-sm text-blue-900 font-medium leading-snug">
                      Pain level selected by child: <strong>{painLevelSelected}</strong> out of 10.
                    </span>
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Pain scale */}
          {isPainRelated && !painLevelSelected && !isSummary && (
            <PainScale onSelect={handlePainSelect} />
          )}
          {painLevelSelected !== null && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-2 p-4 bg-green-100 border-4 border-green-300 rounded-3xl text-center w-full"
            >
              <p className="text-xl font-black text-green-800">
                Pain level {painLevelSelected}. You are so brave! 🌟
              </p>
            </motion.div>
          )}
        </div>
      );
    }

    if (showFallback) {
      return (
        <div className="text-center p-4">
          <div className="text-6xl mb-4">🤔</div>
          <p className="text-2xl font-black text-purple-800 mb-2">Hmm, I need a moment!</p>
          <p className="text-lg text-purple-600 font-semibold">Try asking again or use different words.</p>
        </div>
      );
    }

    return (
      <div className="text-center p-6">
        <p className="text-2xl md:text-3xl font-black text-purple-800 leading-snug">
          Hi! I'm {character.name}! <Sparkles className="inline-block text-yellow-400 w-8 h-8 -mt-2" />
        </p>
        <p className="text-xl text-purple-600 font-bold mt-4">
          Tell me what the doctor said, and I'll explain it!
        </p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-kids-app font-sans overflow-x-hidden relative pb-24">
      <header className="pt-6 pb-4 px-4 text-center relative z-10 flex items-center justify-between max-w-3xl mx-auto">
        <button
          onClick={onChangeBuddy}
          className="flex items-center gap-1 text-purple-600 font-bold hover:text-purple-800 bg-white/60 hover:bg-white/80 px-3 py-2 rounded-full transition-colors text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Change buddy
        </button>
        <h1 className="text-2xl md:text-3xl font-black text-purple-800 tracking-tight flex items-center gap-2">
          <Heart className="text-pink-500 fill-pink-500 w-7 h-7" />
          MediKid
        </h1>
        <div className="w-24" />
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-2 md:mt-4 flex flex-col items-center relative z-10">

        {/* Character Avatar */}
        <motion.div
          animate={
            isSpeaking
              ? { scale: [1, 1.05, 1], rotate: [0, 3, -3, 0] }
              : { y: [0, -10, 0] }
          }
          transition={
            isSpeaking
              ? { repeat: Infinity, duration: 0.6 }
              : { repeat: Infinity, duration: 3, ease: 'easeInOut' }
          }
          className="relative z-20"
        >
          <img
            src={`${import.meta.env.BASE_URL}${character.image}`}
            alt={character.name}
            className="w-44 h-44 md:w-56 md:h-56 object-contain drop-shadow-2xl"
          />
        </motion.div>

        {/* Speech Bubble */}
        <div className="relative mt-2 w-full max-w-2xl mx-auto z-10">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[20px] border-b-white z-20" />
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[22px] border-l-transparent border-r-[22px] border-r-transparent border-b-[26px] border-b-purple-200 z-10" />

          <motion.div
            layout
            className="relative bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border-[6px] border-purple-200 z-20"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={isThinking ? 'thinking' : isListening ? 'listening' : aiResult ? 'result' : showFallback ? 'fallback' : 'idle'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderSpeechBubble()}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Session turn counter */}
        <AnimatePresence>
          {conversationHistory.length > 0 && !isSummary && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-4 text-sm font-bold text-purple-400"
            >
              {conversationHistory.length / 2} {conversationHistory.length / 2 === 1 ? 'question' : 'questions'} this session
            </motion.p>
          )}
        </AnimatePresence>

        {/* Buttons */}
        <div className="mt-6 flex flex-col items-center gap-4">
          {/* Main listen button — hidden during summary */}
          {!isSummary && (
            <ActionButton
              variant={isListening ? 'danger' : 'primary'}
              size="xl"
              onClick={handleListenClick}
              className="w-full sm:w-auto px-12"
              disabled={isThinking}
              data-testid="button-listen"
            >
              {isListening ? (
                <><MicOff className="w-8 h-8" /> Stop Listening</>
              ) : (
                <><Mic className="w-8 h-8" /> Listen to Kid</>
              )}
            </ActionButton>
          )}

          <AnimatePresence>
            {/* Ask something else — shown after a result (but not in summary) */}
            {(aiResult || showFallback) && !isListening && !isThinking && !isSummary && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center gap-3"
              >
                <ActionButton variant="secondary" size="md" onClick={handleReset} data-testid="button-ask-again">
                  <RefreshCw className="w-5 h-5" /> Ask something else
                </ActionButton>
              </motion.div>
            )}

            {/* End session — shown when history exists and not already summarising */}
            {conversationHistory.length > 0 && !isThinking && !isSummary && !isListening && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <ActionButton
                  variant="danger"
                  size="md"
                  onClick={handleEndSession}
                  data-testid="button-end-session"
                >
                  <ClipboardList className="w-5 h-5" /> End session and get notes
                </ActionButton>
              </motion.div>
            )}

            {/* New session — shown after summary is displayed */}
            {isSummary && !isThinking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <ActionButton variant="primary" size="xl" onClick={handleNewSession} data-testid="button-new-session">
                  <RefreshCw className="w-6 h-6" /> Start new session
                </ActionButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// Helper hook to fire translate when a new final transcript arrives
function useSpeechEffect(
  finalTranscript: string,
  onTranscript: (t: string) => Promise<void>,
  setFinalTranscript: (t: string) => void
) {
  const prevRef = useRef('');
  if (finalTranscript && finalTranscript !== prevRef.current) {
    prevRef.current = finalTranscript;
    onTranscript(finalTranscript);
    setFinalTranscript('');
  }
}
