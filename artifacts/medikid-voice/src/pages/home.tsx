import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, Volume2, Sparkles, RefreshCw, Heart,
  ChevronLeft, AlertTriangle, ShieldAlert, ClipboardList, Copy, Check,
  Bell, Phone, X, BellRing,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { useSpeech } from '@/hooks/use-speech';
import { ActionButton } from '@/components/ui/action-button';
import { PainScale } from '@/components/pain-scale';
import { BodyMap } from '@/components/body-map';
import type { Character } from '@/lib/characters';

interface AIResponse {
  short_answer: string;
  extra_help: string;
  keywords: string[];
  image_prompt: string;
  is_emergency: boolean;
  is_safeguarding: boolean;
  is_procedure_explanation: boolean;
  procedure_name: string;
}

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

// ---- Chat message types ----
type ChatMessageType =
  | 'bot'
  | 'user'
  | 'pain-scale'
  | 'body-map'
  | 'doctor-notes'
  | 'urgent-alert'
  | 'safeguarding-alert'
  | 'comfort-check'
  | 'procedure-visual'
  | 'caregiver-alert'
  | 'thinking';

interface ChatMsg {
  id: string;
  type: ChatMessageType;
  text?: string;
  notes?: string;
  painLevel?: number;
  bodyPart?: string;
  imageUrl?: string;
  procedureName?: string;
  answered?: boolean;
  caregiverName?: string;
}

interface CaregiverForm {
  caregiverName: string;
  caregiverPhone: string;
  childName: string;
}

interface HomeProps {
  character: Character;
  location: string;
  onChangeBuddy: () => void;
  onHistory: () => void;
}

let msgId = 0;
const nextId = () => String(++msgId);

export default function Home({ character, location, onChangeBuddy, onHistory }: HomeProps) {
  const {
    isListening,
    interimTranscript,
    finalTranscript,
    setFinalTranscript,
    error: speechError,
    startListening,
    stopListening,
  } = useSpeech();

  const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

  // ---- Chat state ----
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([
    {
      id: nextId(),
      type: 'bot',
      text: `Hi! I'm ${character.name}! I'm here to help. You're at ${location} today.\nTell me what's happening and I'll explain it! 🌟`,
    },
  ]);
  const [painFlowStep, setPainFlowStep] = useState<null | 'pain-scale' | 'body-map' | 'done'>(null);
  const [selectedPainLevel, setSelectedPainLevel] = useState<number | null>(null);
  const [selectedBodyPart, setSelectedBodyPart] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [isSummary, setIsSummary] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [sessionFlags, setSessionFlags] = useState({ isHighPain: false, isSafeguarding: false });

  // ---- Caregiver settings ----
  const [showCaregiverModal, setShowCaregiverModal] = useState(false);
  const [caregiverSaved, setCaregiverSaved] = useState(false);
  const [savingCaregiver, setSavingCaregiver] = useState(false);
  const [caregiverForm, setCaregiverForm] = useState<CaregiverForm>({
    caregiverName: '', caregiverPhone: '', childName: '',
  });

  // Create a session record as soon as the chat loads
  useEffect(() => {
    fetch(`${BASE}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location, characterName: character.name }),
    })
      .then(r => r.json())
      .then((s: { id: number }) => setSessionId(s.id))
      .catch(() => {}); // silently fail — session history is non-critical
  }, [BASE, location, character.name]);

  // Load caregiver settings on mount
  useEffect(() => {
    fetch(`${BASE}/api/caregiver`)
      .then(r => r.json())
      .then((data: { caregiverName: string; caregiverPhone: string; childName: string } | null) => {
        if (data) {
          setCaregiverForm({ caregiverName: data.caregiverName, caregiverPhone: data.caregiverPhone, childName: data.childName });
          setCaregiverSaved(true);
        }
      })
      .catch(() => {});
  }, [BASE]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const sessionIdRef = useRef<number | null>(null);
  sessionIdRef.current = sessionId;

  const updateSession = useCallback((patch: Record<string, unknown>) => {
    const id = sessionIdRef.current;
    if (!id) return;
    fetch(`${BASE}/api/sessions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
      .then(r => r.json())
      .then((data: { caregiverNotification?: { sent: boolean; caregiverName: string; message: string } | null }) => {
        if (data.caregiverNotification?.sent) {
          const name = data.caregiverNotification.caregiverName;
          setChatMessages(prev => [...prev, {
            id: String(++msgId),
            type: 'caregiver-alert' as const,
            caregiverName: name,
          }]);
        }
      })
      .catch(() => {});
  }, [BASE]);

  const saveCaregiverSettings = useCallback(async () => {
    if (!caregiverForm.caregiverName.trim() || !caregiverForm.caregiverPhone.trim()) return;
    setSavingCaregiver(true);
    try {
      await fetch(`${BASE}/api/caregiver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(caregiverForm),
      });
      setCaregiverSaved(true);
      setShowCaregiverModal(false);
    } catch {
      // silently fail
    } finally {
      setSavingCaregiver(false);
    }
  }, [BASE, caregiverForm]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isThinking, painFlowStep]);

  const addMsg = useCallback((msg: Omit<ChatMsg, 'id'>) => {
    setChatMessages(prev => [...prev, { ...msg, id: nextId() }]);
  }, []);

  const speakText = useCallback(async (text: string) => {
    try {
      setIsSpeaking(true);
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

  const generateImage = useCallback(async (prompt: string): Promise<string | null> => {
    if (!prompt) return null;
    try {
      const res = await fetch(`${BASE}/api/openai/generate-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, size: '512x512' }),
      });
      if (!res.ok) return null;
      const { b64_json } = await res.json();
      return `data:image/png;base64,${b64_json}`;
    } catch {
      return null;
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

  // ---- Pain flow handlers ----
  const handlePainScaleSelect = useCallback(async (level: number) => {
    setSelectedPainLevel(level);
    setPainFlowStep('body-map');

    // Record selection as user message
    addMsg({ type: 'user', text: `I picked: ${painLabels[level] ?? `level ${level}`}` });

    const isUrgent = level >= 7;
    const isMedium = level >= 5 && level < 7;

    if (isUrgent) {
      setSessionFlags(f => ({ ...f, isHighPain: true }));
      updateSession({ isHighPain: true, painLevel: level });
    } else {
      updateSession({ painLevel: level });
    }

    if (isUrgent) {
      const alertText = "That sounds like a really big ouchie. Please tell a grown-up right now! If you feel really sick, they should call 000.";
      addMsg({ type: 'urgent-alert', text: alertText, painLevel: level });
      await speakText(alertText);
    } else if (isMedium) {
      const medText = `That sounds like it hurts a fair bit — level ${level}. A grown-up should know about this.`;
      addMsg({ type: 'bot', text: medText });
      await speakText(medText);
    } else {
      const okText = `Okay, a little bit of pain — level ${level}. You are so brave!`;
      addMsg({ type: 'bot', text: okText });
      await speakText(okText);
    }

    const whereText = "Now, can you show me WHERE it hurts? Tap the part on the picture!";
    addMsg({ type: 'bot', text: whereText });
    await speakText(whereText);
  }, [addMsg, speakText]);

  const handleBodyPartSelect = useCallback(async (part: string) => {
    setSelectedBodyPart(part);
    setPainFlowStep('done');

    addMsg({ type: 'user', text: `It hurts in my: ${part}` });
    updateSession({ bodyPart: part });

    const reassurance = `You are SO brave telling me that! Your ${part} hurts. The doctor and grown-ups will know and help you feel better soon. You did an amazing job!`;
    addMsg({ type: 'bot', text: reassurance });
    await speakText(reassurance);

    // Build doctor notes
    const urgency = selectedPainLevel !== null
      ? selectedPainLevel >= 7 ? '🔴 URGENT' : selectedPainLevel >= 5 ? '🟡 See doctor soon' : '🟢 Monitor'
      : '';

    const notes = [
      `Location today: ${location}`,
      `Body part: ${part}`,
      selectedPainLevel !== null ? `Pain level (child-reported): ${selectedPainLevel}/10` : '',
      urgency,
      selectedPainLevel !== null && selectedPainLevel >= 7
        ? 'Caregiver advised to call 000 or seek emergency care if child feels very unwell.'
        : '',
    ].filter(Boolean).join('\n');

    addMsg({ type: 'doctor-notes', notes });
    triggerConfetti();
  }, [addMsg, speakText, selectedPainLevel, location]);

  // ---- Main transcript handler ----
  const handleTranscript = useCallback(async (transcript: string, historySnapshot?: ConversationMessage[]) => {
    if (!transcript.trim()) return;

    // Add user message bubble
    addMsg({ type: 'user', text: transcript });

    setIsThinking(true);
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
      setIsThinking(false);

      if (data.is_emergency) {
        addMsg({ type: 'urgent-alert', text: data.short_answer });
        return;
      }

      // Safeguarding alert
      if (data.is_safeguarding) {
        setSessionFlags(f => ({ ...f, isSafeguarding: true }));
        updateSession({ isSafeguarding: true });
        addMsg({ type: 'bot', text: data.short_answer });
        await speakText(data.short_answer);
        addMsg({ type: 'safeguarding-alert', notes: data.extra_help });
        setIsThinking(false);
        const userMsg: ConversationMessage = { role: 'user', content: `${transcript} [Character: ${character.name}]` };
        const assistantMsg: ConversationMessage = { role: 'assistant', content: JSON.stringify(data) };
        setConversationHistory(prev => [...prev, userMsg, assistantMsg]);
        return;
      }

      // Fetch image in background
      const imgPromise = data.image_prompt ? generateImage(data.image_prompt) : Promise.resolve(null);

      // Update history
      const userMsg: ConversationMessage = { role: 'user', content: `${transcript} [Character: ${character.name}]` };
      const assistantMsg: ConversationMessage = { role: 'assistant', content: JSON.stringify(data) };
      setConversationHistory(prev => [...prev, userMsg, assistantMsg]);

      // Speak
      await speakText(data.short_answer);

      const imgUrl = await imgPromise;

      // Add bot answer bubble
      addMsg({ type: 'bot', text: data.short_answer, imageUrl: imgUrl ?? undefined });

      const isPainRelated = data.keywords.some(k =>
        ['pain', 'ouch', 'hurt', 'ache', 'sore'].includes(k.toLowerCase())
      );

      if (isPainRelated && painFlowStep === null) {
        // Kick off pain flow
        setPainFlowStep('pain-scale');
        const prompt = "Oh no! Does it hurt? Can you show me how much it hurts? Pick the face that matches!";
        addMsg({ type: 'bot', text: prompt });
        await speakText(prompt);
      } else {
        // Confetti for non-pain answers
        if (!isPainRelated) triggerConfetti();

        // Show doctor notes if present
        if (data.extra_help) {
          addMsg({ type: 'doctor-notes', notes: data.extra_help });
        }

        // After a procedure explanation, ask a comfort/understanding check
        if (data.is_procedure_explanation && data.procedure_name) {
          const checkPrompt = `Did you understand what a ${data.procedure_name} is? Is that okay?`;
          addMsg({ type: 'bot', text: checkPrompt });
          await speakText(checkPrompt);
          addMsg({ type: 'comfort-check', procedureName: data.procedure_name, answered: false });
        }
      }
    } catch {
      setIsThinking(false);
      addMsg({ type: 'bot', text: "Hmm, I need a moment! Try asking again." });
    }
  }, [BASE, character.name, speakText, generateImage, conversationHistory, addMsg, painFlowStep]);

  // ---- End session / summary ----
  const handleEndSession = useCallback(async () => {
    if (conversationHistory.length === 0) return;
    setIsThinking(true);
    setIsSummary(true);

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
      setIsThinking(false);
      addMsg({ type: 'bot', text: data.short_answer });
      if (data.extra_help) addMsg({ type: 'doctor-notes', notes: data.extra_help });
      // Save summary to session and mark as ended
      updateSession({
        chatSummary: data.extra_help || '',
        ...sessionFlags,
        end: true,
      });
      await speakText(data.short_answer);
    } catch {
      setIsThinking(false);
      addMsg({ type: 'bot', text: "Sorry, I couldn't summarise right now." });
    }
  }, [BASE, character.name, conversationHistory, addMsg, speakText]);

  // Wire speech recognition
  useSpeechEffect(finalTranscript, handleTranscript, setFinalTranscript);

  const handleListenClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleNewSession = () => {
    setChatMessages([{
      id: nextId(),
      type: 'bot',
      text: `Hi again! I'm ${character.name}! Let's start fresh. Tell me what's happening!`,
    }]);
    setPainFlowStep(null);
    setSelectedPainLevel(null);
    setSelectedBodyPart(null);
    setConversationHistory([]);
    setIsSummary(false);
    setCopied(false);
    setSessionId(null);
    setSessionFlags({ isHighPain: false, isSafeguarding: false });
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
    setIsThinking(false);
    // Create a fresh session record
    fetch(`${BASE}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location, characterName: character.name }),
    })
      .then(r => r.json())
      .then((s: { id: number }) => setSessionId(s.id))
      .catch(() => {});
  };

  // ---- Comfort check handler (thumbs up / thumbs down) ----
  const handleComfortCheck = useCallback(async (msgId: string, understood: boolean, procedureName: string) => {
    // Mark the comfort-check card as answered so buttons disappear
    setChatMessages(prev => prev.map(m => m.id === msgId ? { ...m, answered: true } : m));

    if (understood) {
      // Thumbs up — celebrate!
      const praise = `Amazing! You are so brave and smart! You've got this! 🌟`;
      addMsg({ type: 'user', text: 'Yes! I understand! 👍' });
      addMsg({ type: 'bot', text: praise });
      triggerConfetti();
      await speakText(praise);
    } else {
      // Thumbs down — generate a friendly cartoon image + show visual reassurance
      addMsg({ type: 'user', text: "I don't get it 👎" });

      const reassure = `That's okay! Let me show you a picture — it will be safe and will help you feel better!`;
      addMsg({ type: 'bot', text: reassure });
      await speakText(reassure);

      setIsThinking(true);
      // Generate a child-friendly cartoon image of the procedure
      const imgPrompt =
        `Simple block-art cartoon illustration of a ${procedureName} for a child. ` +
        `The scene shows a friendly cartoon character happily having or seeing the ${procedureName}. ` +
        `Large bold block letters spell out the words SAFE and HELPS YOU in bright yellow and green. ` +
        `Bright pastel colours, warm, cheerful, not scary, Lego-inspired style, white background.`;

      const imgUrl = await generateImage(imgPrompt);
      setIsThinking(false);

      addMsg({
        type: 'procedure-visual',
        procedureName,
        imageUrl: imgUrl ?? undefined,
      });

      const simpleExplain = `A ${procedureName} takes a picture inside your body. It does not hurt. It helps the doctor help you!`;
      addMsg({ type: 'bot', text: simpleExplain });
      await speakText(simpleExplain);
    }
  }, [addMsg, speakText, generateImage, triggerConfetti]);

  const handleCopyNotes = (notes: string) => {
    const extra = selectedPainLevel !== null
      ? `\nPain level selected: ${selectedPainLevel}/10`
      : '';
    navigator.clipboard.writeText(notes + extra).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  // ---- Render individual chat messages ----
  const renderMessage = (msg: ChatMsg) => {
    switch (msg.type) {
      case 'bot':
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-2 max-w-[85%]"
          >
            <img
              src={`${import.meta.env.BASE_URL}${character.image}`}
              alt={character.name}
              className="w-10 h-10 object-contain flex-shrink-0 rounded-full bg-purple-100 p-1"
            />
            <div className="flex flex-col gap-1.5">
              {msg.imageUrl && (
                <img
                  src={msg.imageUrl}
                  alt="Illustration"
                  className="w-40 h-40 object-cover rounded-2xl shadow-md"
                />
              )}
              <div className="bg-white border-2 border-purple-200 rounded-3xl rounded-tl-md px-4 py-3 shadow-sm">
                <p className="text-purple-900 font-bold text-base leading-snug whitespace-pre-wrap">{msg.text}</p>
              </div>
              <button
                onClick={() => msg.text && speakText(msg.text)}
                disabled={isSpeaking}
                className="flex items-center gap-1 text-pink-400 font-semibold text-xs hover:text-pink-600 transition-colors disabled:opacity-40 self-start ml-1"
              >
                <Volume2 className="w-3.5 h-3.5" /> Hear again
              </button>
            </div>
          </motion.div>
        );

      case 'user':
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex justify-end"
          >
            <div className="bg-purple-600 rounded-3xl rounded-tr-md px-4 py-3 shadow-sm max-w-[80%]">
              <p className="text-white font-bold text-base leading-snug">{msg.text}</p>
            </div>
          </motion.div>
        );

      case 'urgent-alert':
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full bg-red-50 border-4 border-red-400 rounded-3xl p-4 flex flex-col gap-2"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-8 h-8 text-red-500 flex-shrink-0" />
              <p className="text-xl font-black text-red-700">Important! Tell an adult!</p>
            </div>
            <p className="text-red-800 font-bold text-base">{msg.text}</p>
            {msg.painLevel !== undefined && msg.painLevel >= 7 && (
              <p className="text-red-700 font-black text-sm bg-red-100 rounded-2xl px-3 py-2">
                Pain level {msg.painLevel}/10 — If very unwell: call 000
              </p>
            )}
          </motion.div>
        );

      case 'safeguarding-alert':
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full bg-amber-50 border-4 border-amber-400 rounded-3xl p-4 flex flex-col gap-3"
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-8 h-8 text-amber-600 flex-shrink-0" />
              <p className="text-xl font-black text-amber-800">Important — for caregiver</p>
            </div>
            <ul className="flex flex-col gap-1.5">
              {(msg.notes ?? '')
                .split('\n')
                .map(line => line.replace(/^[•\-]\s*/, '').trim())
                .filter(Boolean)
                .map((line, i) => {
                  const isSGAlert = line.includes('SAFEGUARDING ALERT');
                  return (
                    <li key={i} className={`flex gap-2 items-start ${isSGAlert ? 'bg-amber-100 rounded-xl px-3 py-2' : ''}`}>
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${isSGAlert ? 'bg-amber-600' : 'bg-amber-400'}`} />
                      <span className={`text-sm leading-snug ${isSGAlert ? 'font-black text-amber-900 text-base' : 'font-medium text-amber-900'}`}>{line}</span>
                    </li>
                  );
                })}
            </ul>
            <div className="flex items-center gap-2 bg-amber-100 rounded-2xl px-3 py-2 mt-1">
              <ShieldAlert className="w-4 h-4 text-amber-700 flex-shrink-0" />
              <p className="text-xs font-bold text-amber-800">Follow your local child-safety or safeguarding procedures.</p>
            </div>
          </motion.div>
        );

      case 'doctor-notes':
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <span className="text-sm font-black text-blue-800 uppercase tracking-wide">
                  Notes for doctor / caregiver
                </span>
              </div>
              <button
                onClick={() => msg.notes && handleCopyNotes(msg.notes)}
                className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 bg-white border border-blue-200 px-3 py-1.5 rounded-full transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy notes'}
              </button>
            </div>
            <ul className="flex flex-col gap-1.5">
              {(msg.notes ?? '')
                .split('\n')
                .map(line => line.replace(/^[•\-]\s*/, '').trim())
                .filter(Boolean)
                .map((line, i) => {
                  const isUrgent = line.startsWith('🔴');
                  return (
                    <li key={i} className="flex gap-2 items-start">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${isUrgent ? 'bg-red-400' : 'bg-blue-400'}`} />
                      <span className={`text-sm font-medium leading-snug ${isUrgent ? 'text-red-800 font-bold' : 'text-blue-900'}`}>{line}</span>
                    </li>
                  );
                })}
              {selectedPainLevel !== null && !msg.notes?.includes('Pain level') && (
                <li className="flex gap-2 items-start">
                  <span className="w-2 h-2 rounded-full bg-orange-400 flex-shrink-0 mt-1.5" />
                  <span className="text-sm text-blue-900 font-medium leading-snug">
                    Pain level: <strong>{selectedPainLevel}/10</strong>
                    {selectedBodyPart ? ` — location: ${selectedBodyPart}` : ''}
                  </span>
                </li>
              )}
            </ul>
          </motion.div>
        );

      case 'comfort-check':
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full"
          >
            {!msg.answered ? (
              <div className="bg-gradient-to-br from-violet-50 to-blue-50 border-2 border-violet-200 rounded-3xl p-4 flex flex-col items-center gap-4">
                <p className="text-lg font-black text-violet-800 text-center">
                  Did you understand? Is that okay?
                </p>
                <div className="flex gap-4">
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleComfortCheck(msg.id, true, msg.procedureName ?? '')}
                    className="flex flex-col items-center gap-1 bg-green-100 hover:bg-green-200 border-2 border-green-400 rounded-2xl px-6 py-4 transition-colors"
                  >
                    <span className="text-4xl select-none">👍</span>
                    <span className="font-black text-green-700 text-sm">Yes! I get it!</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleComfortCheck(msg.id, false, msg.procedureName ?? '')}
                    className="flex flex-col items-center gap-1 bg-orange-100 hover:bg-orange-200 border-2 border-orange-400 rounded-2xl px-6 py-4 transition-colors"
                  >
                    <span className="text-4xl select-none">👎</span>
                    <span className="font-black text-orange-700 text-sm">I don't get it</span>
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="bg-violet-50 border border-violet-200 rounded-3xl px-4 py-3 text-center text-sm font-bold text-violet-500 opacity-70">
                {msg.procedureName} — comfort check done
              </div>
            )}
          </motion.div>
        );

      case 'caregiver-alert':
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full"
          >
            <div className="bg-amber-50 border-2 border-amber-400 rounded-3xl p-4 flex items-start gap-3">
              <div className="bg-amber-400 rounded-full p-2 flex-shrink-0 mt-0.5">
                <BellRing className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-black text-amber-800 text-base">Caregiver notified!</p>
                <p className="text-amber-700 font-semibold text-sm mt-0.5">
                  {msg.caregiverName
                    ? `${msg.caregiverName} has been sent an alert about this session.`
                    : 'Your caregiver has been sent an alert about this session.'}
                </p>
                <p className="text-amber-600 text-xs mt-1">
                  They will check on you and make sure you get the right help.
                </p>
              </div>
            </div>
          </motion.div>
        );

      case 'procedure-visual':
        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full"
          >
            <div className="bg-gradient-to-br from-green-50 to-teal-50 border-3 border-green-300 rounded-3xl p-5 flex flex-col items-center gap-4">
              {/* Big reassurance badge */}
              <div className="flex gap-3 w-full justify-center">
                <div className="bg-green-500 rounded-2xl px-5 py-2 shadow-md">
                  <p className="text-white font-black text-xl tracking-widest uppercase">YOU ARE SAFE</p>
                </div>
                <div className="bg-yellow-400 rounded-2xl px-5 py-2 shadow-md">
                  <p className="text-yellow-900 font-black text-xl tracking-widest uppercase">IT HELPS YOU</p>
                </div>
              </div>

              {/* Cartoon image */}
              {msg.imageUrl ? (
                <img
                  src={msg.imageUrl}
                  alt={`Friendly cartoon of a ${msg.procedureName}`}
                  className="w-56 h-56 object-cover rounded-2xl shadow-lg border-4 border-white"
                />
              ) : (
                <div className="w-56 h-56 rounded-2xl bg-green-100 border-4 border-green-300 flex items-center justify-center">
                  <p className="text-green-600 font-black text-5xl">📸</p>
                </div>
              )}

              {/* Procedure name label */}
              <div className="bg-white/80 rounded-2xl px-4 py-2 border border-green-200 text-center">
                <p className="text-green-800 font-black text-base">
                  This is a{' '}
                  <span className="text-green-600 uppercase tracking-wide">{msg.procedureName}</span>
                </p>
                <p className="text-green-700 font-semibold text-sm mt-1">
                  It does not hurt much. The doctor uses it to help you feel better! 💪
                </p>
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-screen bg-kids-app font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 pt-4 pb-3 px-4 flex items-center justify-between max-w-3xl mx-auto w-full z-10">
        <button
          onClick={onChangeBuddy}
          className="flex items-center gap-1 text-purple-600 font-bold hover:text-purple-800 bg-white/60 hover:bg-white/80 px-3 py-2 rounded-full transition-colors text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Change buddy
        </button>
        <h1 className="text-2xl font-black text-purple-800 tracking-tight flex items-center gap-2">
          <Heart className="text-pink-500 fill-pink-500 w-6 h-6" />
          MediKid
        </h1>
        <div className="flex items-center gap-2">
          {conversationHistory.length > 0 && !isThinking && !isSummary && (
            <button
              onClick={handleEndSession}
              data-testid="button-end-session"
              className="flex items-center gap-1 text-blue-600 font-bold bg-white/70 hover:bg-white px-2.5 py-1.5 rounded-full text-xs transition-colors border border-blue-200"
            >
              <ClipboardList className="w-3.5 h-3.5" /> Get notes
            </button>
          )}
          <button
            onClick={onHistory}
            className="flex items-center gap-1 text-purple-600 font-bold bg-white/70 hover:bg-white px-2.5 py-1.5 rounded-full text-xs transition-colors border border-purple-200"
          >
            History
          </button>
          <button
            onClick={() => setShowCaregiverModal(true)}
            data-testid="button-caregiver-settings"
            title="Caregiver settings"
            className={`flex items-center gap-1 font-bold bg-white/70 hover:bg-white px-2.5 py-1.5 rounded-full text-xs transition-colors border ${caregiverSaved ? 'text-amber-600 border-amber-300' : 'text-gray-500 border-gray-200'}`}
          >
            <Bell className="w-3.5 h-3.5" />
            {caregiverSaved ? 'Caregiver' : 'Add caregiver'}
          </button>
        </div>
      </header>

      {/* Chat scroll area */}
      <div className="flex-1 overflow-y-auto px-4 pb-2 max-w-3xl mx-auto w-full">
        <div className="flex flex-col gap-3 py-2">
          {chatMessages.map(msg => renderMessage(msg))}

          {/* Inline pain scale */}
          <AnimatePresence>
            {painFlowStep === 'pain-scale' && (
              <motion.div
                key="pain-scale-inline"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                <PainScale onSelect={handlePainScaleSelect} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Inline body map */}
          <AnimatePresence>
            {painFlowStep === 'body-map' && (
              <motion.div
                key="body-map-inline"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full flex justify-center"
              >
                <BodyMap onSelect={handleBodyPartSelect} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Thinking indicator */}
          {isThinking && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2"
            >
              <img
                src={`${import.meta.env.BASE_URL}${character.image}`}
                alt={character.name}
                className="w-10 h-10 object-contain flex-shrink-0 rounded-full bg-purple-100 p-1"
              />
              <div className="bg-white border-2 border-purple-200 rounded-3xl rounded-tl-md px-4 py-3 shadow-sm">
                <div className="flex gap-1.5 items-center h-5">
                  {[0, 1, 2].map(i => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -6, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
                      className="w-2.5 h-2.5 bg-purple-400 rounded-full block"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Interim transcript bubble */}
          {isListening && interimTranscript && (
            <div className="flex justify-end">
              <div className="bg-purple-300/60 rounded-3xl rounded-tr-md px-4 py-3 max-w-[80%]">
                <p className="text-purple-900 font-semibold text-base italic opacity-80">{interimTranscript}</p>
              </div>
            </div>
          )}

          {/* Speech error */}
          {speechError && (
            <div className="flex items-center gap-2 bg-red-50 border-2 border-red-300 rounded-2xl p-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 font-bold text-sm">{speechError}</p>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Caregiver settings modal */}
      <AnimatePresence>
        {showCaregiverModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget) setShowCaregiverModal(false); }}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="bg-amber-100 rounded-full p-2">
                    <Phone className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="font-black text-gray-900 text-lg leading-tight">Caregiver alert</h2>
                    <p className="text-gray-500 text-xs">Notified if child is in high pain</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCaregiverModal(false)}
                  className="text-gray-400 hover:text-gray-600 rounded-full p-1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Child's name (optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Sam"
                    value={caregiverForm.childName}
                    onChange={e => setCaregiverForm(f => ({ ...f, childName: e.target.value }))}
                    data-testid="input-child-name"
                    className="w-full border-2 border-gray-200 rounded-2xl px-4 py-2.5 text-sm font-semibold text-gray-800 focus:border-amber-400 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Caregiver name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    placeholder="e.g. Mum / Dad / Nurse Jane"
                    value={caregiverForm.caregiverName}
                    onChange={e => setCaregiverForm(f => ({ ...f, caregiverName: e.target.value }))}
                    data-testid="input-caregiver-name"
                    className="w-full border-2 border-gray-200 rounded-2xl px-4 py-2.5 text-sm font-semibold text-gray-800 focus:border-amber-400 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">Caregiver phone <span className="text-red-500">*</span></label>
                  <input
                    type="tel"
                    placeholder="+61 4xx xxx xxx"
                    value={caregiverForm.caregiverPhone}
                    onChange={e => setCaregiverForm(f => ({ ...f, caregiverPhone: e.target.value }))}
                    data-testid="input-caregiver-phone"
                    className="w-full border-2 border-gray-200 rounded-2xl px-4 py-2.5 text-sm font-semibold text-gray-800 focus:border-amber-400 focus:outline-none transition-colors"
                  />
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl px-3 py-2 text-xs text-amber-700 font-semibold">
                  An alert will be sent when the child reports high pain (7+) or a safeguarding concern is detected. If symptoms worsen, call 000 immediately.
                </div>

                <button
                  onClick={saveCaregiverSettings}
                  disabled={savingCaregiver || !caregiverForm.caregiverName.trim() || !caregiverForm.caregiverPhone.trim()}
                  data-testid="button-save-caregiver"
                  className="w-full bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-white font-black py-3 rounded-2xl transition-colors text-sm"
                >
                  {savingCaregiver ? 'Saving...' : caregiverSaved ? 'Update caregiver' : 'Save caregiver'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom input bar */}
      <div className="flex-shrink-0 bg-white/80 backdrop-blur-sm border-t-2 border-purple-100 px-4 py-3 max-w-3xl mx-auto w-full">
        {isSummary ? (
          <div className="flex justify-center">
            <ActionButton variant="primary" size="xl" onClick={handleNewSession} data-testid="button-new-session">
              <RefreshCw className="w-6 h-6" /> Start new session
            </ActionButton>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <ActionButton
              variant={isListening ? 'danger' : 'primary'}
              size="xl"
              onClick={handleListenClick}
              disabled={isThinking}
              data-testid="button-listen"
              className="flex-1"
            >
              {isListening ? (
                <><MicOff className="w-6 h-6" /> Stop Listening</>
              ) : (
                <><Mic className="w-6 h-6" /> <Sparkles className="w-4 h-4" /> Talk to {character.name}</>
              )}
            </ActionButton>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- Helpers ----
const painLabels: Record<number, string> = {
  0: "No ouchie",
  2: "Tiny bit",
  4: "A little",
  6: "More hurt",
  8: "Big hurt",
  10: "Worst hurt",
};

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
