import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, Sparkles, RefreshCw, Heart, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

import { useSpeech } from '@/hooks/use-speech';
import { dictionary, TranslationEntry } from '@/lib/dictionary';
import { ActionButton } from '@/components/ui/action-button';
import { PainScale } from '@/components/pain-scale';
import { Character } from '@/lib/characters';

interface HomeProps {
  character: Character;
  onChangeBuddy: () => void;
}

export default function Home({ character, onChangeBuddy }: HomeProps) {
  const { 
    isListening, 
    isSpeaking, 
    interimTranscript, 
    finalTranscript, 
    setFinalTranscript, 
    error, 
    startListening, 
    stopListening, 
    speak 
  } = useSpeech();

  const [result, setResult] = useState<TranslationEntry | null>(null);
  const [showFallback, setShowFallback] = useState(false);
  const [painLevelSelected, setPainLevelSelected] = useState<number | null>(null);

  // Process speech results when we get a final transcript
  useEffect(() => {
    if (finalTranscript) {
      const lowerText = finalTranscript.toLowerCase();
      const match = dictionary.find(entry => 
        entry.keywords.some(kw => lowerText.includes(kw))
      );

      setPainLevelSelected(null); // reset any previous pain selection

      if (match) {
        setResult(match);
        setShowFallback(false);
        speak(match.text);
        
        if (!match.isPainScale) {
          triggerConfetti();
        }
      } else {
        setResult(null);
        setShowFallback(true);
        speak(`Hmm, ${character.name} is still learning that one! Let's ask your human doctor!`);
      }
    }
  }, [finalTranscript, speak, character.name]);

  const triggerConfetti = () => {
    const duration = 2000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults, particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#FF6B6B', '#4ADE80', '#FFD93D', '#60A5FA', '#A78BFA']
      });
      confetti({
        ...defaults, particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#FF6B6B', '#4ADE80', '#FFD93D', '#60A5FA', '#A78BFA']
      });
    }, 250);
  };

  const handleListenClick = () => {
    if (isListening) {
      stopListening();
    } else {
      setResult(null);
      setShowFallback(false);
      setPainLevelSelected(null);
      startListening();
    }
  };

  const handlePainSelect = (level: number) => {
    setPainLevelSelected(level);
    speak(`You selected level ${level}. You are super brave! We will let the doctor know right away.`);
  };

  const renderSpeechBubbleContent = () => {
    if (error) {
      return (
        <div className="text-red-500 font-bold text-center p-4">
          <p className="text-xl mb-2">Uh oh!</p>
          <p>{error}</p>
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
          <p className="text-2xl font-bold text-purple-700 animate-pulse">I'm listening...</p>
          {interimTranscript && (
            <p className="text-lg text-purple-400 mt-4 italic font-medium">"{interimTranscript}"</p>
          )}
        </div>
      );
    }

    if (result) {
      return (
        <div className="flex flex-col items-center p-2">
          <div className="text-6xl md:text-7xl mb-4 drop-shadow-md">{result.icon}</div>
          <p className="text-2xl md:text-3xl font-black text-purple-800 text-center leading-tight mb-4">
            {result.text}
          </p>
          <button 
            onClick={() => speak(result.text)}
            className="flex items-center gap-2 text-pink-500 font-bold hover:text-pink-600 bg-pink-50 px-4 py-2 rounded-full transition-colors"
          >
            <Volume2 className="w-5 h-5" /> Hear it again
          </button>

          {result.isPainScale && !painLevelSelected && (
            <PainScale onSelect={handlePainSelect} />
          )}

          {painLevelSelected !== null && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-6 p-4 bg-green-100 border-4 border-green-300 rounded-3xl text-center w-full"
            >
              <p className="text-xl font-bold text-green-800">
                You selected level {painLevelSelected}. You are super brave! 🌟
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
          <p className="text-2xl font-black text-purple-800 mb-2">I'm still learning that one!</p>
          <p className="text-lg text-purple-600 font-semibold italic">"{finalTranscript}"</p>
        </div>
      );
    }

    // Default Idle State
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
      {/* Decorative background blurbs could go here */}

      <header className="pt-8 pb-4 text-center relative z-10 flex flex-col items-center">
        <div className="w-full max-w-3xl px-4 flex justify-between items-center absolute top-4">
          <button 
            onClick={onChangeBuddy}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-800 font-bold bg-white/50 px-3 py-1.5 rounded-full hover:bg-white/80 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Change buddy
          </button>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-purple-800 tracking-tight drop-shadow-sm flex items-center justify-center gap-3 mt-4">
          <Heart className="text-pink-500 fill-pink-500 w-10 h-10" />
          MediKid <span className="text-pink-500">Voice</span>
        </h1>
      </header>

      <main className="max-w-3xl mx-auto px-4 mt-4 md:mt-8 flex flex-col items-center relative z-10">
        
        {/* Avatar */}
        <motion.div
          animate={
            isSpeaking 
              ? { scale: [1, 1.05, 1], rotate: [0, 3, -3, 0] } 
              : { y: [0, -12, 0] }
          }
          transition={
            isSpeaking 
              ? { repeat: Infinity, duration: 0.6 }
              : { repeat: Infinity, duration: 3, ease: "easeInOut" }
          }
          className="relative z-20"
        >
          <img 
            src={`${import.meta.env.BASE_URL}${character.image}`} 
            alt={`${character.name} Mascot`} 
            className="w-48 h-48 md:w-64 md:h-64 object-contain drop-shadow-2xl" 
          />
        </motion.div>

        {/* Speech Bubble Box */}
        <div className="relative mt-2 w-full max-w-2xl mx-auto z-10">
          {/* Arrow pointing to character */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[20px] border-b-white z-20" />
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[22px] border-l-transparent border-r-[22px] border-r-transparent border-b-[26px] border-b-purple-200 z-10" />
          
          <motion.div 
            layout
            className="relative bg-white rounded-[2rem] p-6 md:p-8 shadow-xl border-[6px] border-purple-200 z-20"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={isListening ? 'listening' : result ? 'result' : showFallback ? 'fallback' : 'idle'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderSpeechBubbleContent()}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Main Action Area */}
        <div className="mt-12 flex flex-col items-center gap-6">
          <ActionButton 
            variant={isListening ? 'danger' : 'primary'} 
            size="xl"
            onClick={handleListenClick}
            className="w-full sm:w-auto px-12"
          >
            {isListening ? (
              <>
                <MicOff className="w-8 h-8" />
                Stop Listening
              </>
            ) : (
              <>
                <Mic className="w-8 h-8" />
                Listen to Kid
              </>
            )}
          </ActionButton>

          {/* Reset button only visible when a result is shown and we aren't listening */}
          <AnimatePresence>
            {(result || showFallback) && !isListening && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <ActionButton 
                  variant="secondary" 
                  size="md"
                  onClick={() => {
                    setResult(null);
                    setShowFallback(false);
                    setFinalTranscript('');
                  }}
                >
                  <RefreshCw className="w-5 h-5" /> Start Over
                </ActionButton>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>
    </div>
  );
}
