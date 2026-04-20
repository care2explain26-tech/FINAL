import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  ClipboardList, AlertTriangle, ShieldAlert, Copy, Check,
  MapPin, User, Clock, Flag, Sparkles, RefreshCw, History,
  Search, Plus, Trash2, ImageIcon, ChevronDown, ChevronUp,
} from 'lucide-react';
import type { Character } from '@/lib/characters';
import {
  getBuiltInLibrary, getCustomLibrary, addToLibrary, removeFromLibrary,
  pictogramUrl, type Pictogram,
} from '@/lib/pictograms';

interface ChatMsg {
  id: string;
  type: string;
  text?: string;
  notes?: string;
  painLevel?: number;
  bodyPart?: string;
  caregiverName?: string;
  procedureName?: string;
}

interface CaregiverForm {
  caregiverName: string;
  caregiverPhone: string;
  childName: string;
}

interface CaregiverPanelProps {
  chatMessages: ChatMsg[];
  sessionNotes: string[];
  location: string;
  character: Character;
  sessionStartTime: Date;
  sessionEndTime?: Date | null;
  sessionEnded?: boolean;
  sessionFlags: { isHighPain: boolean; isSafeguarding: boolean };
  caregiverForm: CaregiverForm;
  caregiverSaved: boolean;
  onOpenCaregiverSettings: () => void;
  onGenerateSummary: () => Promise<string | null>;
  onHistory: () => void;
}

function useElapsedTime(startTime: Date, endTime?: Date | null) {
  const [elapsed, setElapsed] = useState(
    endTime ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000) : 0
  );

  useEffect(() => {
    if (endTime) {
      setElapsed(Math.floor((endTime.getTime() - startTime.getTime()) / 1000));
      return;
    }
    setElapsed(Math.floor((Date.now() - startTime.getTime()) / 1000));
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, endTime]);

  return elapsed;
}

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });
}

function TranscriptLine({ msg }: { msg: ChatMsg }) {
  if (msg.type === 'bot' || msg.type === 'thinking') {
    return (
      <div className="flex gap-2 items-start">
        <span className="text-xs font-black text-purple-500 uppercase mt-0.5 w-12 flex-shrink-0">Buddy</span>
        <p className="text-sm text-gray-800 leading-snug">{msg.text}</p>
      </div>
    );
  }
  if (msg.type === 'user') {
    return (
      <div className="flex gap-2 items-start">
        <span className="text-xs font-black text-blue-500 uppercase mt-0.5 w-12 flex-shrink-0">Child</span>
        <p className="text-sm text-gray-700 leading-snug italic">{msg.text}</p>
      </div>
    );
  }
  if (msg.type === 'urgent-alert') {
    return (
      <div className="flex gap-2 items-start">
        <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-red-700 font-bold leading-snug">[URGENT] {msg.text}</p>
      </div>
    );
  }
  if (msg.type === 'safeguarding-alert') {
    return (
      <div className="flex gap-2 items-start">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800 font-bold leading-snug">[SAFEGUARDING] {msg.notes}</p>
      </div>
    );
  }
  if (msg.type === 'caregiver-alert') {
    return (
      <div className="flex gap-2 items-start">
        <span className="text-xs font-black text-amber-500 uppercase mt-0.5 w-12 flex-shrink-0">Alert</span>
        <p className="text-sm text-amber-700 font-semibold leading-snug">
          {msg.caregiverName ? `${msg.caregiverName} notified` : 'Caregiver notified'}
        </p>
      </div>
    );
  }
  return null;
}

export function CaregiverPanel({
  chatMessages,
  sessionNotes,
  location,
  character,
  sessionStartTime,
  sessionEndTime,
  sessionEnded,
  sessionFlags,
  caregiverForm,
  caregiverSaved,
  onOpenCaregiverSettings,
  onGenerateSummary,
  onHistory,
}: CaregiverPanelProps) {
  const elapsed = useElapsedTime(sessionStartTime, sessionEndTime);
  const [copied, setCopied] = useState(false);

  // Summary state — generated on demand with stale detection
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryStale, setSummaryStale] = useState(false);
  const prevMsgCountRef = useRef(chatMessages.length);

  // Pictogram library admin state
  const [showPictoAdmin, setShowPictoAdmin] = useState(false);
  const [pictoQuery, setPictoQuery] = useState('');
  const [pictoResults, setPictoResults] = useState<Pictogram[]>([]);
  const [pictoLoading, setPictoLoading] = useState(false);
  const [pictoError, setPictoError] = useState<string | null>(null);
  const [customPictos, setCustomPictos] = useState<Pictogram[]>(() => getCustomLibrary());

  const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, '') ?? '';

  const searchArasaac = async () => {
    if (!pictoQuery.trim()) return;
    setPictoLoading(true);
    setPictoError(null);
    setPictoResults([]);
    try {
      const r = await fetch(`${BASE_URL}/api/medikid/arasaac/search?keyword=${encodeURIComponent(pictoQuery.trim())}`);
      if (!r.ok) throw new Error('Search failed');
      const data: Array<{ id: number; label: string; keywords: string[] }> = await r.json();
      setPictoResults(data.map(d => ({ ...d, category: 'medical' as const, source: 'ARASAAC' as const })));
    } catch {
      setPictoError('Could not reach ARASAAC. Check your connection.');
    } finally {
      setPictoLoading(false);
    }
  };

  const handleAddPicto = (p: Pictogram) => {
    addToLibrary(p);
    setCustomPictos(getCustomLibrary());
  };

  const handleRemovePicto = (id: number) => {
    removeFromLibrary(id);
    setCustomPictos(getCustomLibrary());
  };

  useEffect(() => {
    const current = chatMessages.length;
    if (summaryText && current > prevMsgCountRef.current) {
      setSummaryStale(true);
    }
    prevMsgCountRef.current = current;
  }, [chatMessages.length, summaryText]);

  const handleGenerateSummary = async () => {
    setSummaryLoading(true);
    setSummaryStale(false);
    try {
      const result = await onGenerateSummary();
      setSummaryText(result ?? 'No summary available.');
    } catch {
      setSummaryText('Could not generate summary. Please try again.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const allNotes = sessionNotes.join('\n\n');

  const handleCopyNotes = () => {
    if (!allNotes) return;
    navigator.clipboard.writeText(allNotes).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const transcriptMessages = chatMessages.filter(m =>
    ['bot', 'user', 'urgent-alert', 'safeguarding-alert', 'caregiver-alert'].includes(m.type)
  );

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto px-4 py-3">

      {/* Session metadata */}
      <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-1">
          <h2 className="text-xs font-black text-purple-600 uppercase tracking-wide">Session Info</h2>
          {sessionEnded && (
            <span className="text-xs font-black text-gray-500 bg-gray-100 rounded-full px-2.5 py-0.5">Session ended</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-purple-400 font-semibold">Location</p>
              <p className="text-sm font-black text-purple-900">{location}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-purple-400 font-semibold">Buddy</p>
              <p className="text-sm font-black text-purple-900">{character.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-purple-400 font-semibold">Started</p>
              <p className="text-sm font-black text-purple-900">{formatTime(sessionStartTime)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-purple-400 font-semibold">Duration</p>
              <p className="text-sm font-black text-purple-900">{formatElapsed(elapsed)}</p>
            </div>
          </div>
          {caregiverSaved && (
            <div className="flex items-center gap-2 col-span-2">
              <Flag className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-purple-400 font-semibold">Caregiver</p>
                <p className="text-sm font-black text-purple-900">{caregiverForm.caregiverName}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Flags */}
      {(sessionFlags.isHighPain || sessionFlags.isSafeguarding) && (
        <div className="flex flex-col gap-2">
          {sessionFlags.isSafeguarding && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 bg-amber-50 border-2 border-amber-400 rounded-xl px-3 py-2.5"
            >
              <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div>
                <p className="text-xs font-black text-amber-800 uppercase tracking-wide">Safeguarding concern flagged</p>
                <p className="text-xs text-amber-700 font-semibold mt-0.5">Follow local child-safety procedures immediately.</p>
              </div>
            </motion.div>
          )}
          {sessionFlags.isHighPain && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 bg-red-50 border-2 border-red-400 rounded-xl px-3 py-2.5"
            >
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <div>
                <p className="text-xs font-black text-red-800 uppercase tracking-wide">High pain reported</p>
                <p className="text-xs text-red-700 font-semibold mt-0.5">Review urgency and follow up. Call 000 if very unwell.</p>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Clinician notes */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs font-black text-blue-800 uppercase tracking-wide">Clinician Notes</h2>
          </div>
          {allNotes && (
            <button
              onClick={handleCopyNotes}
              data-testid="button-copy-notes"
              className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 bg-white border border-blue-200 px-3 py-1.5 rounded-full transition-colors"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied!' : 'Copy all notes'}
            </button>
          )}
        </div>

        {sessionNotes.length === 0 ? (
          <p className="text-sm text-blue-400 font-medium italic">
            Notes will appear here automatically as the conversation progresses.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {sessionNotes.map((noteBlock, blockIdx) => (
              <div key={blockIdx} className="flex flex-col gap-1">
                {noteBlock
                  .split('\n')
                  .map(line => line.replace(/^[•\-]\s*/, '').trim())
                  .filter(Boolean)
                  .map((line, i) => {
                    const isUrgent = line.startsWith('🔴') || line.includes('URGENT');
                    const isSG = line.includes('SAFEGUARDING');
                    return (
                      <div key={i} className="flex gap-2 items-start">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${isSG ? 'bg-amber-500' : isUrgent ? 'bg-red-400' : 'bg-blue-400'}`} />
                        <span className={`text-sm leading-snug ${isSG ? 'font-black text-amber-900' : isUrgent ? 'font-bold text-red-800' : 'font-medium text-blue-900'}`}>
                          {line}
                        </span>
                      </div>
                    );
                  })}
                {blockIdx < sessionNotes.length - 1 && <hr className="border-blue-200 my-1" />}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Summary — generated on demand */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" />
            <h2 className="text-xs font-black text-gray-700 uppercase tracking-wide">Session Summary</h2>
            {summaryStale && (
              <span className="text-xs font-bold text-amber-600 bg-amber-50 border border-amber-300 rounded-full px-2 py-0.5">
                Outdated
              </span>
            )}
          </div>
          <button
            onClick={handleGenerateSummary}
            disabled={summaryLoading}
            data-testid="button-generate-summary"
            className="flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-800 bg-purple-50 border border-purple-200 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
          >
            {summaryLoading
              ? <><RefreshCw className="w-3 h-3 animate-spin" /> Generating…</>
              : summaryText
                ? <><RefreshCw className="w-3 h-3" /> {summaryStale ? 'Regenerate' : 'Regenerate'}</>
                : <><Sparkles className="w-3 h-3" /> Generate summary</>
            }
          </button>
        </div>

        {summaryText ? (
          <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{summaryText}</p>
        ) : (
          <p className="text-sm text-gray-400 font-medium italic">
            Generate a summary when you need it — it won't happen automatically.
          </p>
        )}
      </div>

      {/* Live transcript */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <h2 className="text-xs font-black text-gray-500 uppercase tracking-wide mb-3">Session Transcript</h2>
        {transcriptMessages.length === 0 ? (
          <p className="text-sm text-gray-400 font-medium italic">Conversation will appear here.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {transcriptMessages.map(msg => (
              <TranscriptLine key={msg.id} msg={msg} />
            ))}
          </div>
        )}
      </div>

      {/* Caregiver setup link */}
      {!caregiverSaved && (
        <button
          onClick={onOpenCaregiverSettings}
          data-testid="button-setup-caregiver"
          className="w-full flex items-center justify-center gap-2 text-sm font-bold text-amber-700 bg-amber-50 border-2 border-amber-300 rounded-2xl py-3 hover:bg-amber-100 transition-colors"
        >
          <Flag className="w-4 h-4" />
          Set up caregiver alerts
        </button>
      )}

      {/* Session history link */}
      <button
        onClick={onHistory}
        data-testid="button-session-history"
        className="w-full flex items-center justify-center gap-2 text-sm font-bold text-blue-700 bg-blue-50 border-2 border-blue-200 rounded-2xl py-3 hover:bg-blue-100 transition-colors"
      >
        <History className="w-4 h-4" />
        View session history
      </button>

      {/* ── Pictogram Library ──────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <button
          onClick={() => setShowPictoAdmin(v => !v)}
          className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors"
          data-testid="button-toggle-picto-admin"
        >
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-teal-600" />
            <span className="text-xs font-black text-gray-600 uppercase tracking-wide">Pictogram Library</span>
            <span className="text-xs font-bold text-gray-400">
              {getBuiltInLibrary().length} built-in · {customPictos.length} custom
            </span>
          </div>
          {showPictoAdmin
            ? <ChevronUp className="w-4 h-4 text-gray-400" />
            : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>

        {showPictoAdmin && (
          <div className="px-4 pb-4 border-t border-gray-100 pt-3 flex flex-col gap-3">
            <p className="text-xs text-gray-500 leading-snug">
              Search ARASAAC to import new pictograms into the local library.
              Pictograms are sourced from{' '}
              <a href="https://arasaac.org" target="_blank" rel="noreferrer" className="text-teal-600 font-bold underline">arasaac.org</a>
              {' '}© Gobierno de Aragón (CC BY-NC-SA 4.0).
            </p>

            {/* Search */}
            <div className="flex gap-2">
              <input
                type="text"
                value={pictoQuery}
                onChange={e => setPictoQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchArasaac()}
                placeholder="Search ARASAAC (e.g. needle)"
                data-testid="input-picto-search"
                className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-teal-400 font-medium"
              />
              <button
                onClick={searchArasaac}
                disabled={pictoLoading}
                data-testid="button-picto-search"
                className="flex items-center gap-1.5 text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 px-3 py-2 rounded-xl transition-colors disabled:opacity-50"
              >
                <Search className="w-3.5 h-3.5" />
                {pictoLoading ? '…' : 'Search'}
              </button>
            </div>

            {pictoError && (
              <p className="text-xs text-red-600 font-semibold">{pictoError}</p>
            )}

            {/* Search results */}
            {pictoResults.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {pictoResults.map(p => {
                  const alreadyAdded = customPictos.some(c => c.id === p.id)
                    || getBuiltInLibrary().some(b => b.id === p.id);
                  return (
                    <div key={p.id} className="flex flex-col items-center gap-1 bg-gray-50 rounded-xl p-2">
                      <img
                        src={pictogramUrl(p.id)}
                        alt={p.label}
                        className="w-14 h-14 object-contain"
                        onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                      <span className="text-xs font-bold text-gray-700 text-center leading-tight line-clamp-2">{p.label}</span>
                      <button
                        onClick={() => handleAddPicto(p)}
                        disabled={alreadyAdded}
                        className="flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-teal-100 text-teal-700 hover:bg-teal-200"
                      >
                        <Plus className="w-3 h-3" />
                        {alreadyAdded ? 'Added' : 'Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Custom pictograms */}
            {customPictos.length > 0 && (
              <div className="mt-1">
                <p className="text-xs font-black text-gray-500 uppercase tracking-wide mb-2">Your custom pictograms</p>
                <div className="grid grid-cols-3 gap-2">
                  {customPictos.map(p => (
                    <div key={p.id} className="flex flex-col items-center gap-1 bg-teal-50 rounded-xl p-2">
                      <img
                        src={pictogramUrl(p.id)}
                        alt={p.label}
                        className="w-14 h-14 object-contain"
                        onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                      <span className="text-xs font-bold text-gray-700 text-center leading-tight">{p.label}</span>
                      <button
                        onClick={() => handleRemovePicto(p.id)}
                        className="flex items-center gap-0.5 text-xs font-bold px-2 py-1 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
