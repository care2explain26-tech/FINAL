import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, Volume2, Sparkles, RefreshCw,
  ChevronLeft, AlertTriangle, ShieldAlert, ClipboardList, Copy, Check,
  Bell, Phone, X, BellRing, Send, UserCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { useSpeech } from '@/hooks/use-speech';
import { ActionButton } from '@/components/ui/action-button';
import { PainScale } from '@/components/pain-scale';
import { BodyMap } from '@/components/body-map';
import { CaregiverPanel } from '@/components/caregiver-panel';
import type { Character } from '@/lib/characters';
import { matchPictogramUrl } from '@/lib/pictograms';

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

  // ---- View mode ----
  const [viewMode, setViewMode] = useState<'child' | 'caregiver'>('child');

  // ---- Chat state ----
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([
    {
      id: nextId(),
      type: 'bot',
      text: `Hi! I'm ${character.name}! I'm here to help. You're at ${location} today.\nTell me what's happening and I'll explain it!`,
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
  const [sessionEnded, setSessionEnded] = useState(false);
  const [sessionEndTime, setSessionEndTime] = useState<Date | null>(null);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [sessionFlags, setSessionFlags] = useState({ isHighPain: false, isSafeguarding: false });

  // ---- Session notes (auto-accumulated for caregiver view) ----
  const [sessionNotes, setSessionNotes] = useState<string[]>([]);

  // ---- Session start time ----
  const [sessionStartTime] = useState<Date>(new Date());

  // ---- Caregiver-assisted input ----
  const [showCaregiverInput, setShowCaregiverInput] = useState(false);
  const [caregiverInputText, setCaregiverInputText] = useState('');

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
      .catch(() => {});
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

  // Auto-scroll to bottom when new messages arrive (child view only)
  useEffect(() => {
    if (viewMode === 'child') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isThinking, painFlowStep, viewMode]);

  const addMsg = useCallback((msg: Omit<ChatMsg, 'id'>) => {
    setChatMessages(prev => [...prev, { ...msg, id: nextId() }]);
    // Auto-accumulate doctor-notes into sessionNotes for caregiver view
    if (msg.type === 'doctor-notes' && msg.notes) {
      setSessionNotes(prev => [...prev, msg.notes!]);
    }
  }, []);

  // ── TTS: fetches audio + plays. Returns when playback FINISHES (so the queue
  //    can serialize multiple utterances). Callers should NOT await this on
  //    the fast path — use `enqueueSpeak` instead.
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
      await new Promise<void>((resolve) => {
        audio.onended = () => { setIsSpeaking(false); resolve(); };
        audio.onerror = () => { setIsSpeaking(false); resolve(); };
        audio.play().catch(() => { setIsSpeaking(false); resolve(); });
      });
    } catch {
      setIsSpeaking(false);
    }
  }, [BASE]);

  // ── Audio queue: lets the UI render INSTANTLY while voiceovers play in
  //    sequence in the background. Callers fire-and-forget.
  const speakQueueRef = useRef<Promise<void>>(Promise.resolve());
  const enqueueSpeak = useCallback((text: string): void => {
    speakQueueRef.current = speakQueueRef.current
      .catch(() => undefined)
      .then(() => speakText(text));
  }, [speakText]);

  // Image lookup is now synchronous via the local ARASAAC pictogram library.
  // No remote image API calls are made during child-facing interactions.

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
      enqueueSpeak(alertText);
    } else if (isMedium) {
      const medText = `That sounds like it hurts a fair bit — level ${level}. A grown-up should know about this.`;
      addMsg({ type: 'bot', text: medText });
      enqueueSpeak(medText);
    } else {
      const okText = `Okay, a little bit of pain — level ${level}. You are so brave!`;
      addMsg({ type: 'bot', text: okText });
      enqueueSpeak(okText);
    }

    const whereText = "Now, can you show me WHERE it hurts? Tap the part on the picture!";
    addMsg({ type: 'bot', text: whereText });
    enqueueSpeak(whereText);
  }, [addMsg, enqueueSpeak, updateSession]);

  const handleBodyPartSelect = useCallback(async (part: string) => {
    setSelectedBodyPart(part);
    setPainFlowStep('done');

    addMsg({ type: 'user', text: `It hurts in my: ${part}` });
    updateSession({ bodyPart: part });

    const reassurance = `You are SO brave telling me that! Your ${part} hurts. The doctor and grown-ups will know and help you feel better soon. You did an amazing job!`;
    addMsg({ type: 'bot', text: reassurance });
    enqueueSpeak(reassurance);

    const urgency = selectedPainLevel !== null
      ? selectedPainLevel >= 7 ? 'URGENT' : selectedPainLevel >= 5 ? 'See doctor soon' : 'Monitor'
      : '';

    const notes = [
      `Location today: ${location}`,
      `Body part: ${part}`,
      selectedPainLevel !== null ? `Pain level (child-reported): ${selectedPainLevel}/10` : '',
      urgency ? `Urgency: ${urgency}` : '',
      selectedPainLevel !== null && selectedPainLevel >= 7
        ? 'Caregiver advised to call 000 or seek emergency care if child feels very unwell.'
        : '',
    ].filter(Boolean).join('\n');

    addMsg({ type: 'doctor-notes', notes });
    triggerConfetti();
  }, [addMsg, enqueueSpeak, selectedPainLevel, location, updateSession]);

  // ---- Main transcript handler ----
  const handleTranscript = useCallback(async (transcript: string, historySnapshot?: ConversationMessage[]) => {
    if (!transcript.trim()) return;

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

      // ── FAST PATH: render visible message + image FIRST ──────────────
      // Local synchronous pictogram lookup, no remote call.
      const imgUrl = matchPictogramUrl(data.keywords) ?? undefined;

      if (data.is_safeguarding) {
        addMsg({ type: 'bot', text: data.short_answer });
        addMsg({ type: 'safeguarding-alert', notes: data.extra_help });
      } else {
        addMsg({ type: 'bot', text: data.short_answer, imageUrl: imgUrl });
      }

      // ── BACKGROUND: voiceover, history, persistence, side-effects ────
      enqueueSpeak(data.short_answer);

      const userMsg: ConversationMessage = { role: 'user', content: `${transcript} [Character: ${character.name}]` };
      const assistantMsg: ConversationMessage = { role: 'assistant', content: JSON.stringify(data) };
      setConversationHistory(prev => [...prev, userMsg, assistantMsg]);

      if (data.is_emergency) return;

      if (data.is_safeguarding) {
        setSessionFlags(f => ({ ...f, isSafeguarding: true }));
        updateSession({ isSafeguarding: true });
        return;
      }

      const isPainRelated = data.keywords.some(k =>
        ['pain', 'ouch', 'hurt', 'ache', 'sore'].includes(k.toLowerCase())
      );

      if (isPainRelated && painFlowStep === null) {
        setPainFlowStep('pain-scale');
        const prompt = "Oh no! Does it hurt? Can you show me how much it hurts? Pick the face that matches!";
        addMsg({ type: 'bot', text: prompt });
        enqueueSpeak(prompt);
      } else {
        if (!isPainRelated) triggerConfetti();

        if (data.extra_help) {
          addMsg({ type: 'doctor-notes', notes: data.extra_help });
        }

        if (data.is_procedure_explanation && data.procedure_name) {
          const checkPrompt = `Did you understand what a ${data.procedure_name} is? Is that okay?`;
          addMsg({ type: 'bot', text: checkPrompt });
          enqueueSpeak(checkPrompt);
          addMsg({ type: 'comfort-check', procedureName: data.procedure_name, answered: false });
        }
      }
    } catch {
      setIsThinking(false);
      addMsg({ type: 'bot', text: "Hmm, I need a moment! Try asking again." });
    }
  }, [BASE, character.name, enqueueSpeak, conversationHistory, addMsg, painFlowStep, updateSession]);

  // ---- End session — stop timer, save, no AI call ----
  const handleEndSession = useCallback(async () => {
    const endTime = new Date();
    setSessionEndTime(endTime);
    setSessionEnded(true);
    setIsSummary(true);
    setShowEndConfirm(false);

    const farewell = `Great job today! The grown-ups know how you're feeling. You did amazing!`;
    addMsg({ type: 'bot', text: farewell });
    enqueueSpeak(farewell);

    const durationSeconds = Math.round((endTime.getTime() - sessionStartTime.getTime()) / 1000);
    updateSession({ end: true, ...sessionFlags, durationSeconds });
  }, [addMsg, enqueueSpeak, updateSession, sessionFlags, sessionStartTime]);

  // ---- On-demand summary generation (for caregiver panel) ----
  const generateSummary = useCallback(async (): Promise<string | null> => {
    if (conversationHistory.length === 0) return null;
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
      if (!res.ok) return null;
      const data: AIResponse = await res.json();
      if (data.extra_help) addMsg({ type: 'doctor-notes', notes: data.extra_help });
      return data.extra_help || data.short_answer || null;
    } catch {
      return null;
    }
  }, [BASE, character.name, conversationHistory, addMsg]);

  // Wire speech recognition
  useSpeechEffect(finalTranscript, handleTranscript, setFinalTranscript);

  const handleListenClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleCaregiverSubmit = () => {
    const text = caregiverInputText.trim();
    if (!text) return;
    setCaregiverInputText('');
    handleTranscript(text);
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
    setSessionEnded(false);
    setSessionEndTime(null);
    setShowEndConfirm(false);
    setCopied(false);
    setSessionId(null);
    setSessionFlags({ isHighPain: false, isSafeguarding: false });
    setSessionNotes([]);
    setShowCaregiverInput(false);
    setCaregiverInputText('');
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
    setIsThinking(false);
    fetch(`${BASE}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location, characterName: character.name }),
    })
      .then(r => r.json())
      .then((s: { id: number }) => setSessionId(s.id))
      .catch(() => {});
  };

  // ---- Comfort check handler ----
  const handleComfortCheck = useCallback(async (id: string, understood: boolean, procedureName: string) => {
    setChatMessages(prev => prev.map(m => m.id === id ? { ...m, answered: true } : m));

    if (understood) {
      const praise = `Amazing! You are so brave and smart! You've got this!`;
      addMsg({ type: 'user', text: 'Yes! I understand!' });
      addMsg({ type: 'bot', text: praise });
      triggerConfetti();
      enqueueSpeak(praise);
    } else {
      addMsg({ type: 'user', text: "I don't get it" });

      const reassure = `That's okay! Let me show you a picture — it will be safe and will help you feel better!`;
      addMsg({ type: 'bot', text: reassure });
      enqueueSpeak(reassure);

      // Look up procedure pictogram from local library — no remote call needed
      const procImgUrl = matchPictogramUrl([
        procedureName,
        ...procedureName.toLowerCase().split(/\s+/),
      ]) ?? undefined;

      addMsg({ type: 'procedure-visual', procedureName, imageUrl: procImgUrl });

      const simpleExplain = `A ${procedureName} takes a picture inside your body. It does not hurt. It helps the doctor help you!`;
      addMsg({ type: 'bot', text: simpleExplain });
      enqueueSpeak(simpleExplain);
    }
  }, [addMsg, enqueueSpeak]);

  const handleCopyNotes = (notes: string) => {
    const extra = selectedPainLevel !== null ? `\nPain level selected: ${selectedPainLevel}/10` : '';
    navigator.clipboard.writeText(notes + extra).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  // ---- Child-facing messages (doctor-notes are hidden from child view) ----
  const childVisibleMessages = chatMessages.filter(m => m.type !== 'doctor-notes');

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
                <div className="flex flex-col gap-0.5">
                  <img
                    src={msg.imageUrl}
                    alt="Illustration"
                    className="w-40 h-40 object-contain rounded-2xl shadow-md bg-white p-1"
                  />
                  <span className="text-[10px] text-gray-400 font-medium pl-1">
                    Image: ARASAAC © Gobierno de Aragón (CC BY-NC-SA 4.0)
                  </span>
                </div>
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
              <p className="text-xl font-black text-amber-800">Please tell a trusted adult!</p>
            </div>
            {msg.notes && (
              <ul className="flex flex-col gap-1.5 bg-amber-100/50 rounded-2xl p-3">
                {msg.notes
                  .split('\n')
                  .map(line => line.replace(/^[•\-]\s*/, '').trim())
                  .filter(Boolean)
                  .map((line, i) => {
                    const isSGAlert = line.includes('SAFEGUARDING') || line.includes('safeguarding');
                    return (
                      <li key={i} className="flex gap-2 items-start">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${isSGAlert ? 'bg-amber-600' : 'bg-amber-400'}`} />
                        <span className={`text-sm leading-snug ${isSGAlert ? 'font-black text-amber-900 text-base' : 'font-medium text-amber-900'}`}>{line}</span>
                      </li>
                    );
                  })}
              </ul>
            )}
            <div className="flex items-center gap-2 bg-amber-100 rounded-2xl px-3 py-2 mt-1">
              <ShieldAlert className="w-4 h-4 text-amber-700 flex-shrink-0" />
              <p className="text-xs font-bold text-amber-800">Follow your local child-safety or safeguarding procedures.</p>
            </div>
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
                    <span className="text-4xl select-none">Yes!</span>
                    <span className="font-black text-green-700 text-sm">I get it!</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleComfortCheck(msg.id, false, msg.procedureName ?? '')}
                    className="flex flex-col items-center gap-1 bg-orange-100 hover:bg-orange-200 border-2 border-orange-400 rounded-2xl px-6 py-4 transition-colors"
                  >
                    <span className="text-4xl select-none">Hmm</span>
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
            <div className="bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-300 rounded-3xl p-5 flex flex-col items-center gap-4">
              <div className="flex gap-3 w-full justify-center">
                <div className="bg-green-500 rounded-2xl px-5 py-2 shadow-md">
                  <p className="text-white font-black text-xl tracking-widest uppercase">YOU ARE SAFE</p>
                </div>
                <div className="bg-yellow-400 rounded-2xl px-5 py-2 shadow-md">
                  <p className="text-yellow-900 font-black text-xl tracking-widest uppercase">IT HELPS YOU</p>
                </div>
              </div>

              {msg.imageUrl ? (
                <div className="flex flex-col items-center gap-0.5">
                  <img
                    src={msg.imageUrl}
                    alt={`Friendly cartoon of a ${msg.procedureName}`}
                    className="w-56 h-56 object-contain rounded-2xl shadow-lg border-4 border-white bg-white p-2"
                  />
                  <span className="text-[10px] text-gray-400 font-medium">
                    Image: ARASAAC © Gobierno de Aragón (CC BY-NC-SA 4.0)
                  </span>
                </div>
              ) : (
                <div className="w-56 h-56 rounded-2xl bg-green-100 border-4 border-green-300 flex items-center justify-center">
                  <p className="text-green-600 font-black text-5xl text-center">Safe!</p>
                </div>
              )}

              <div className="bg-white/80 rounded-2xl px-4 py-2 border border-green-200 text-center">
                <p className="text-green-800 font-black text-base">
                  This is a{' '}
                  <span className="text-green-600 uppercase tracking-wide">{msg.procedureName}</span>
                </p>
                <p className="text-green-700 font-semibold text-sm mt-1">
                  It does not hurt much. The doctor uses it to help you feel better!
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
    <div className="h-screen bg-white font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 pt-3 pb-2 px-4 border-b border-gray-100 z-10">
        <div className="flex items-center justify-between max-w-3xl mx-auto w-full">
          <button
            onClick={onChangeBuddy}
            data-testid="button-change-buddy"
            className="flex items-center gap-1 text-purple-600 font-bold hover:text-purple-800 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-full transition-colors text-sm border border-purple-200"
          >
            <ChevronLeft className="w-4 h-4" />
            Change buddy
          </button>

          <h1 className="text-xl font-black text-purple-800 tracking-tight">
            Care2Explain
          </h1>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCaregiverModal(true)}
              data-testid="button-caregiver-settings"
              title="Caregiver settings"
              className={`flex items-center gap-1 font-bold bg-white hover:bg-amber-50 px-2.5 py-1.5 rounded-full text-xs transition-colors border ${caregiverSaved ? 'text-amber-600 border-amber-300' : 'text-gray-500 border-gray-200'}`}
            >
              <Bell className="w-3.5 h-3.5" />
              {caregiverSaved ? 'Caregiver' : 'Add caregiver'}
            </button>
          </div>
        </div>

        {/* View mode toggle */}
        <div className="flex justify-center mt-2">
          <div className="flex items-center gap-1 bg-gray-100 rounded-full p-1" data-testid="session-mode-toggle">
            <button
              onClick={() => setViewMode('child')}
              data-testid="button-child-view"
              className={`px-4 py-1.5 rounded-full text-sm font-black transition-colors ${
                viewMode === 'child'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Child View
            </button>
            <button
              onClick={() => setViewMode('caregiver')}
              data-testid="button-caregiver-view"
              className={`px-4 py-1.5 rounded-full text-sm font-black transition-colors ${
                viewMode === 'caregiver'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Caregiver / Clinician
            </button>
          </div>
        </div>
      </header>

      {/* Main content area */}
      {viewMode === 'child' ? (
        <>
          {/* Child chat scroll area */}
          <div className="flex-1 overflow-y-auto px-4 pb-2 max-w-3xl mx-auto w-full">
            <div className="flex flex-col gap-3 py-3">
              {childVisibleMessages.map(msg => renderMessage(msg))}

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

          {/* Child view bottom bar */}
          <div className="flex-shrink-0 bg-white border-t border-gray-100 px-4 py-3 max-w-3xl mx-auto w-full">
            {isSummary ? (
              <div className="flex justify-center">
                <ActionButton variant="primary" size="xl" onClick={handleNewSession} data-testid="button-new-session">
                  <RefreshCw className="w-6 h-6" /> Start new session
                </ActionButton>
              </div>
            ) : showCaregiverInput ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 mb-1">
                  <UserCheck className="w-3.5 h-3.5" />
                  Caregiver typing on behalf of child
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type what the child wants to say..."
                    value={caregiverInputText}
                    onChange={e => setCaregiverInputText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleCaregiverSubmit(); }}
                    data-testid="input-caregiver-message"
                    className="flex-1 border-2 border-blue-300 rounded-2xl px-4 py-2.5 text-sm font-semibold text-gray-800 focus:border-blue-500 focus:outline-none transition-colors"
                    autoFocus
                  />
                  <button
                    onClick={handleCaregiverSubmit}
                    disabled={!caregiverInputText.trim() || isThinking}
                    data-testid="button-caregiver-send"
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-full p-2.5 transition-colors flex-shrink-0"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => { setShowCaregiverInput(false); setCaregiverInputText(''); }}
                    data-testid="button-cancel-caregiver-input"
                    className="bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full p-2.5 transition-colors flex-shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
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
                <button
                  onClick={() => setShowCaregiverInput(true)}
                  data-testid="button-toggle-caregiver-input"
                  title="Caregiver input"
                  className="flex-shrink-0 bg-blue-50 hover:bg-blue-100 border-2 border-blue-300 text-blue-600 rounded-2xl p-3 transition-colors"
                >
                  <UserCheck className="w-5 h-5" />
                </button>
                {conversationHistory.length > 0 && !isThinking && (
                  <button
                    onClick={() => setShowEndConfirm(true)}
                    data-testid="button-end-session"
                    className="flex-shrink-0 flex items-center gap-1.5 text-white font-black bg-red-500 hover:bg-red-600 active:bg-red-700 px-3 py-3 rounded-2xl text-xs transition-colors"
                  >
                    <ClipboardList className="w-4 h-4" /> End
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Caregiver / Clinician view */
        <div className="flex-1 overflow-hidden max-w-3xl mx-auto w-full">
          <CaregiverPanel
            chatMessages={chatMessages}
            sessionNotes={sessionNotes}
            location={location}
            character={character}
            sessionStartTime={sessionStartTime}
            sessionEndTime={sessionEndTime}
            sessionEnded={sessionEnded}
            sessionFlags={sessionFlags}
            caregiverForm={caregiverForm}
            caregiverSaved={caregiverSaved}
            onOpenCaregiverSettings={() => setShowCaregiverModal(true)}
            onGenerateSummary={generateSummary}
            onHistory={onHistory}
          />
        </div>
      )}

      {/* End session confirmation dialog */}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget) setShowEndConfirm(false); }}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-sm"
            >
              <h2 className="font-black text-gray-900 text-xl mb-2">End session?</h2>
              <p className="text-gray-600 font-semibold text-sm mb-5">
                The session will be saved and the timer will stop. You can generate a summary from the Caregiver / Clinician view afterwards.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowEndConfirm(false)}
                  data-testid="button-cancel-end-session"
                  className="flex-1 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 font-black text-gray-700 text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEndSession}
                  data-testid="button-confirm-end-session"
                  className="flex-1 py-3 rounded-2xl bg-red-500 hover:bg-red-600 font-black text-white text-sm transition-colors"
                >
                  End session
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                    <p className="text-gray-500 text-xs">Notified if child reports high pain or safeguarding concern</p>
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
    </div>
  );
}

// ---- Helpers ----
const painLabels: Record<number, string> = {
  0: "Good",
  2: "A little",
  4: "Some",
  6: "More",
  8: "Big",
  10: "Worst",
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
