import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ClipboardList, Copy, Check, AlertTriangle, ShieldAlert, ChevronDown, ChevronUp, Heart } from 'lucide-react';
import { ActionButton } from '@/components/ui/action-button';

interface Session {
  id: number;
  location: string;
  characterName: string;
  chatSummary: string | null;
  painLevel: number | null;
  bodyPart: string | null;
  isHighPain: boolean;
  isSafeguarding: boolean;
  startedAt: string;
  endedAt: string | null;
}

interface HistoryProps {
  onBack: () => void;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('en-AU', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function SessionCard({ session }: { session: Session }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!session.chatSummary) return;
    navigator.clipboard.writeText(session.chatSummary).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const tags: { label: string; color: string }[] = [];
  if (session.isHighPain) tags.push({ label: 'High Pain', color: 'bg-red-100 text-red-700 border-red-300' });
  if (session.isSafeguarding) tags.push({ label: 'Safeguarding', color: 'bg-amber-100 text-amber-700 border-amber-300' });
  if (session.painLevel !== null) tags.push({ label: `Pain ${session.painLevel}/10`, color: 'bg-orange-100 text-orange-700 border-orange-300' });
  if (session.bodyPart) tags.push({ label: session.bodyPart, color: 'bg-purple-100 text-purple-700 border-purple-300' });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-2xl border-2 shadow-sm overflow-hidden ${
        session.isSafeguarding ? 'border-amber-300' : session.isHighPain ? 'border-red-300' : 'border-purple-200'
      }`}
    >
      {/* Row header */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full px-4 py-3 flex items-start gap-3 text-left hover:bg-purple-50/50 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {session.isSafeguarding && (
              <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
            )}
            {session.isHighPain && !session.isSafeguarding && (
              <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
            )}
            <span className="font-black text-purple-900 text-base">
              {session.location} — {session.characterName}
            </span>
          </div>
          <p className="text-xs text-purple-500 font-medium mb-2">
            {formatDate(session.startedAt)}
            {session.endedAt ? ` → ${formatDate(session.endedAt)}` : ' (in progress)'}
          </p>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t, i) => (
                <span key={i} className={`text-xs font-bold px-2 py-0.5 rounded-full border ${t.color}`}>
                  {t.label}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex-shrink-0 mt-1">
          {expanded ? <ChevronUp className="w-5 h-5 text-purple-400" /> : <ChevronDown className="w-5 h-5 text-purple-400" />}
        </div>
      </button>

      {/* Expanded notes */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-purple-100 pt-3">
              {session.isSafeguarding && (
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-3">
                  <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <p className="text-xs font-black text-amber-800">
                    SAFEGUARDING ALERT — follow local child-safety procedures.
                  </p>
                </div>
              )}
              {session.isHighPain && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <p className="text-xs font-black text-red-700">
                    HIGH PAIN reported — review urgency and follow-up status.
                  </p>
                </div>
              )}

              {session.chatSummary ? (
                <>
                  <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                    <div className="flex items-center gap-1.5">
                      <ClipboardList className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-black text-blue-800 uppercase tracking-wide">Session notes</span>
                    </div>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 bg-white border border-blue-200 px-3 py-1.5 rounded-full transition-colors"
                    >
                      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'Copied!' : 'Copy notes'}
                    </button>
                  </div>
                  <ul className="flex flex-col gap-1.5 bg-blue-50 rounded-xl p-3">
                    {session.chatSummary
                      .split('\n')
                      .map(line => line.replace(/^[•\-]\s*/, '').trim())
                      .filter(Boolean)
                      .map((line, i) => {
                        const isSG = line.includes('SAFEGUARDING');
                        return (
                          <li key={i} className="flex gap-2 items-start">
                            <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${isSG ? 'bg-amber-500' : 'bg-blue-400'}`} />
                            <span className={`text-sm leading-snug ${isSG ? 'font-black text-amber-900' : 'font-medium text-blue-900'}`}>{line}</span>
                          </li>
                        );
                      })}
                  </ul>
                </>
              ) : (
                <p className="text-sm text-purple-400 font-medium italic">No notes saved for this session yet.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function History({ onBack }: HistoryProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${BASE}/api/sessions`)
      .then(r => r.json())
      .then((data: Session[]) => {
        setSessions(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Could not load sessions. Please try again.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-kids-app font-sans flex flex-col">
      <header className="flex-shrink-0 pt-4 pb-3 px-4 flex items-center justify-between max-w-3xl mx-auto w-full">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-purple-600 font-bold hover:text-purple-800 bg-white/60 hover:bg-white/80 px-3 py-2 rounded-full transition-colors text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <h1 className="text-2xl font-black text-purple-800 tracking-tight flex items-center gap-2">
          <Heart className="text-pink-500 fill-pink-500 w-6 h-6" />
          Chat History
        </h1>
        <div className="w-20" />
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-8 max-w-3xl mx-auto w-full">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="w-12 h-12 rounded-full border-4 border-purple-200 border-t-purple-600"
            />
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border-2 border-red-200 rounded-2xl p-4 mt-4">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <p className="text-red-700 font-bold text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && sessions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <ClipboardList className="w-16 h-16 text-purple-300" />
            <p className="text-2xl font-black text-purple-600">No sessions yet!</p>
            <p className="text-purple-400 font-semibold">Finished chats will appear here.</p>
            <ActionButton variant="primary" size="md" onClick={onBack}>
              Start a chat
            </ActionButton>
          </div>
        )}

        {!loading && !error && sessions.length > 0 && (
          <div className="flex flex-col gap-3 mt-2">
            <p className="text-sm font-bold text-purple-400">
              {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'} saved
            </p>
            {sessions.map(s => (
              <SessionCard key={s.id} session={s} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
