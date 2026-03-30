import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';

interface BodyMapProps {
  onSelect: (part: string) => void;
}

type DrillTarget =
  | 'head'
  | 'chest'
  | 'left-arm'
  | 'right-arm'
  | 'left-hand'
  | 'right-hand'
  | 'left-leg'
  | 'right-leg'
  | 'left-foot'
  | 'right-foot';

// ---------- colour palette ----------
const C = {
  skin: '#fde8d8',
  skinMid: '#f4c9b0',
  skinStroke: '#d4956a',
  hair: '#92400e',
  shirt: '#c4b5fd',
  shirtStroke: '#7c3aed',
  pants: '#93c5fd',
  pantsStroke: '#2563eb',
  shoe: '#5b21b6',
  shoeStroke: '#3b0764',
  eyeWhite: '#ffffff',
  pupil: '#1e293b',
  cheek: 'rgba(251,113,133,0.35)',
  zoneHover: 'rgba(139,92,246,0.38)',
  zoneStroke: '#7c3aed',
  zoneDef: 'transparent',
  subZone: '#ede9fe',
  subZoneHover: '#a78bfa',
  subZoneStroke: '#7c3aed',
  label: '#5b21b6',
};

// ─────────────────────────────────────────────
//  MAIN HUMANOID BODY
// ─────────────────────────────────────────────
function MainBody({ onDrillDown, onDirect }: {
  onDrillDown: (p: DrillTarget) => void;
  onDirect: (label: string) => void;
}) {
  const [hov, setHov] = useState<string | null>(null);

  const zone = (id: DrillTarget | 'neck') => ({
    onMouseEnter: () => setHov(id),
    onMouseLeave: () => setHov(null),
    onTouchStart: () => setHov(id),
    onClick: () => {
      if (id === 'neck') { onDirect('Neck'); return; }
      onDrillDown(id as DrillTarget);
    },
    fill: hov === id ? C.zoneHover : C.zoneDef,
    stroke: hov === id ? C.zoneStroke : 'transparent',
    strokeWidth: 2,
    style: { cursor: 'pointer' },
  });

  const ZONE_LABELS: Record<string, string> = {
    head: 'Head', chest: 'Chest & Tummy',
    'left-arm': 'Left Arm', 'right-arm': 'Right Arm',
    'left-hand': 'Left Hand', 'right-hand': 'Right Hand',
    'left-leg': 'Left Leg', 'right-leg': 'Right Leg',
    'left-foot': 'Left Foot', 'right-foot': 'Right Foot',
    neck: 'Neck',
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-base font-black text-purple-700 text-center">
        Tap where it hurts — then I'll zoom in!
      </p>
      {hov && (
        <span className="px-3 py-1 bg-purple-100 border-2 border-purple-300 rounded-full text-purple-800 font-bold text-sm">
          {ZONE_LABELS[hov]}
        </span>
      )}
      {!hov && <span className="h-7" />}

      <svg viewBox="0 0 220 430" width="180" height="350" className="select-none overflow-visible">

        {/* ── DECORATIVE BODY ── */}

        {/* Hair */}
        <ellipse cx="110" cy="44" rx="46" ry="28" fill={C.hair} />
        <rect x="64" y="44" width="92" height="22" fill={C.hair} />

        {/* Head */}
        <circle cx="110" cy="64" r="44" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />

        {/* Ears */}
        <ellipse cx="66" cy="67" rx="9" ry="13" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />
        <ellipse cx="154" cy="67" rx="9" ry="13" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />
        {/* Inner ear */}
        <ellipse cx="67" cy="67" rx="5" ry="8" fill={C.skinMid} />
        <ellipse cx="153" cy="67" rx="5" ry="8" fill={C.skinMid} />

        {/* Eyebrows */}
        <path d="M 88,48 Q 97,43 106,48" stroke={C.hair} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 114,48 Q 123,43 132,48" stroke={C.hair} strokeWidth="3" fill="none" strokeLinecap="round" />

        {/* Left eye */}
        <ellipse cx="97" cy="59" rx="10" ry="11" fill={C.eyeWhite} />
        <circle cx="99" cy="60" r="6.5" fill={C.pupil} />
        <circle cx="101.5" cy="57.5" r="2.5" fill="white" />

        {/* Right eye */}
        <ellipse cx="123" cy="59" rx="10" ry="11" fill={C.eyeWhite} />
        <circle cx="121" cy="60" r="6.5" fill={C.pupil} />
        <circle cx="123.5" cy="57.5" r="2.5" fill="white" />

        {/* Nose */}
        <path d="M 107,67 L 104,78 Q 110,82 116,78 L 113,67" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1" />

        {/* Cheeks */}
        <ellipse cx="83" cy="77" rx="13" ry="9" fill={C.cheek} />
        <ellipse cx="137" cy="77" rx="13" ry="9" fill={C.cheek} />

        {/* Smile */}
        <path d="M 93,84 Q 110,98 127,84" stroke="#d97706" strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* Neck */}
        <rect x="101" y="107" width="18" height="18" rx="6" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />

        {/* Torso / shirt */}
        <path d="M 58,124 Q 110,114 162,124 L 160,234 Q 110,242 60,234 Z" fill={C.shirt} stroke={C.shirtStroke} strokeWidth="2" />
        {/* Shirt collar */}
        <path d="M 97,108 Q 110,120 123,108" stroke={C.shirtStroke} strokeWidth="2" fill="none" />

        {/* Left upper arm */}
        <path d="M 60,124 L 42,120 L 38,204 L 58,208 Z" fill={C.shirt} stroke={C.shirtStroke} strokeWidth="2" />
        {/* Left forearm (skin) */}
        <rect x="35" y="204" width="26" height="66" rx="13" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />
        {/* Left hand */}
        <ellipse cx="48" cy="283" rx="19" ry="15" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />
        {/* Left fingers hint */}
        <line x1="34" y1="276" x2="32" y2="268" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="37" y1="272" x2="35" y2="263" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="42" y1="270" x2="42" y2="261" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="48" y1="270" x2="49" y2="261" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="54" y1="272" x2="56" y2="264" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />

        {/* Right upper arm */}
        <path d="M 160,124 L 178,120 L 182,204 L 162,208 Z" fill={C.shirt} stroke={C.shirtStroke} strokeWidth="2" />
        {/* Right forearm (skin) */}
        <rect x="159" y="204" width="26" height="66" rx="13" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />
        {/* Right hand */}
        <ellipse cx="172" cy="283" rx="19" ry="15" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />
        {/* Right fingers hint */}
        <line x1="186" y1="276" x2="188" y2="268" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="183" y1="272" x2="185" y2="263" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="178" y1="270" x2="178" y2="261" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="172" y1="270" x2="171" y2="261" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="166" y1="272" x2="164" y2="264" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />

        {/* Pants/hips bar */}
        <path d="M 60,234 Q 110,242 160,234 L 162,260 Q 110,268 58,260 Z" fill={C.pants} stroke={C.pantsStroke} strokeWidth="2" />

        {/* Belt */}
        <rect x="72" y="238" width="76" height="10" rx="4" fill="#60a5fa" stroke={C.pantsStroke} strokeWidth="1" />
        <rect x="107" y="236" width="6" height="14" rx="2" fill="#1d4ed8" />

        {/* Left thigh */}
        <rect x="62" y="258" width="48" height="88" rx="18" fill={C.pants} stroke={C.pantsStroke} strokeWidth="2" />
        {/* Left shin */}
        <rect x="65" y="344" width="42" height="60" rx="14" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />
        {/* Left foot */}
        <ellipse cx="80" cy="412" rx="32" ry="14" fill={C.shoe} stroke={C.shoeStroke} strokeWidth="2" />
        {/* Left shoe sole */}
        <path d="M 50,415 Q 80,422 112,415" stroke={C.shoeStroke} strokeWidth="1.5" fill="none" />

        {/* Right thigh */}
        <rect x="110" y="258" width="48" height="88" rx="18" fill={C.pants} stroke={C.pantsStroke} strokeWidth="2" />
        {/* Right shin */}
        <rect x="113" y="344" width="42" height="60" rx="14" fill={C.skin} stroke={C.skinStroke} strokeWidth="1.5" />
        {/* Right foot */}
        <ellipse cx="140" cy="412" rx="32" ry="14" fill={C.shoe} stroke={C.shoeStroke} strokeWidth="2" />
        {/* Right shoe sole */}
        <path d="M 110,415 Q 140,422 170,415" stroke={C.shoeStroke} strokeWidth="1.5" fill="none" />

        {/* ── INTERACTIVE ZONES ── */}
        <circle cx="110" cy="64" r="56" {...zone('head')} />
        <rect x="99" y="107" width="22" height="20" rx="6" {...zone('neck')} />
        <path d="M 56,122 Q 110,112 164,122 L 162,240 Q 110,248 58,240 Z" {...zone('chest')} />
        <path d="M 35,112 L 65,120 L 60,214 L 32,208 Z" {...zone('left-arm')} />
        <path d="M 185,112 L 155,120 L 160,214 L 188,208 Z" {...zone('right-arm')} />
        <ellipse cx="48" cy="283" rx="24" ry="22" {...zone('left-hand')} />
        <ellipse cx="172" cy="283" rx="24" ry="22" {...zone('right-hand')} />
        <rect x="58" y="256" width="54" height="150" rx="16" {...zone('left-leg')} />
        <rect x="108" y="256" width="54" height="150" rx="16" {...zone('right-leg')} />
        <ellipse cx="80" cy="412" rx="38" ry="20" {...zone('left-foot')} />
        <ellipse cx="140" cy="412" rx="38" ry="20" {...zone('right-foot')} />
      </svg>
    </div>
  );
}

// ─────────────────────────────────────────────
//  DRILL-DOWN VIEWS
// ─────────────────────────────────────────────

interface SubZone {
  id: string;
  label: string;
  shape: 'rect' | 'ellipse' | 'circle' | 'path';
  // For rect/ellipse
  x?: number; y?: number; w?: number; h?: number; rx?: number;
  cx?: number; cy?: number; rx2?: number; ry?: number; r?: number;
  d?: string; // for path
}

interface DrillDownDef {
  title: string;
  viewBox: string;
  svgW: number;
  svgH: number;
  art: React.ReactNode;
  zones: SubZone[];
}

function useDrillDownDef(part: DrillTarget): DrillDownDef {
  const defs: Record<DrillTarget, DrillDownDef> = {

    // ─── HEAD ───────────────────────────────────
    head: {
      title: 'Where on your head?',
      viewBox: '0 0 280 280',
      svgW: 240, svgH: 240,
      art: (
        <>
          {/* Hair */}
          <ellipse cx="140" cy="60" rx="110" ry="70" fill={C.hair} />
          <rect x="30" y="80" width="220" height="40" fill={C.hair} />
          {/* Head */}
          <circle cx="140" cy="140" r="108" fill={C.skin} stroke={C.skinStroke} strokeWidth="3" />
          {/* Ears */}
          <ellipse cx="32" cy="142" rx="18" ry="26" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          <ellipse cx="248" cy="142" rx="18" ry="26" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          <ellipse cx="33" cy="142" rx="10" ry="16" fill={C.skinMid} />
          <ellipse cx="247" cy="142" rx="10" ry="16" fill={C.skinMid} />
          {/* Eyebrows */}
          <path d="M 98,106 Q 118,96 138,106" stroke={C.hair} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 142,106 Q 162,96 182,106" stroke={C.hair} strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* Left eye */}
          <ellipse cx="118" cy="124" rx="22" ry="24" fill={C.eyeWhite} />
          <circle cx="122" cy="126" r="14" fill={C.pupil} />
          <circle cx="126" cy="121" r="5" fill="white" />
          {/* Right eye */}
          <ellipse cx="162" cy="124" rx="22" ry="24" fill={C.eyeWhite} />
          <circle cx="158" cy="126" r="14" fill={C.pupil} />
          <circle cx="162" cy="121" r="5" fill="white" />
          {/* Nose */}
          <path d="M 136,142 L 130,168 Q 140,175 150,168 L 144,142" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
          {/* Cheeks */}
          <ellipse cx="100" cy="170" rx="28" ry="18" fill={C.cheek} />
          <ellipse cx="180" cy="170" rx="28" ry="18" fill={C.cheek} />
          {/* Smile */}
          <path d="M 108,186 Q 140,210 172,186" stroke="#d97706" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ),
      zones: [
        { id: 'Forehead', label: 'Forehead', shape: 'ellipse', cx: 140, cy: 74, rx2: 80, ry: 30 },
        { id: 'Top of Head', label: 'Top of Head', shape: 'ellipse', cx: 140, cy: 38, rx2: 60, ry: 22 },
        { id: 'Left Eye area', label: 'Left Eye', shape: 'ellipse', cx: 108, cy: 122, rx2: 36, ry: 30 },
        { id: 'Right Eye area', label: 'Right Eye', shape: 'ellipse', cx: 172, cy: 122, rx2: 36, ry: 30 },
        { id: 'Nose', label: 'Nose', shape: 'ellipse', cx: 140, cy: 156, rx2: 24, ry: 24 },
        { id: 'Mouth and Chin', label: 'Mouth / Chin', shape: 'ellipse', cx: 140, cy: 200, rx2: 52, ry: 30 },
        { id: 'Left Ear', label: 'Left Ear', shape: 'ellipse', cx: 34, cy: 142, rx2: 22, ry: 32 },
        { id: 'Right Ear', label: 'Right Ear', shape: 'ellipse', cx: 246, cy: 142, rx2: 22, ry: 32 },
        { id: 'Back of Head', label: 'Back of Head', shape: 'ellipse', cx: 140, cy: 248, rx2: 60, ry: 22 },
      ],
    },

    // ─── CHEST / TUMMY ─────────────────────────
    chest: {
      title: 'Where on your chest or tummy?',
      viewBox: '0 0 240 300',
      svgW: 210, svgH: 260,
      art: (
        <>
          {/* Torso shape */}
          <path d="M 30,20 Q 120,8 210,20 L 206,280 Q 120,292 34,280 Z" fill={C.shirt} stroke={C.shirtStroke} strokeWidth="3" />
          {/* Chest divider */}
          <line x1="120" y1="20" x2="120" y2="140" stroke={C.shirtStroke} strokeWidth="1.5" strokeDasharray="6 4" />
          {/* Chest/tummy divider */}
          <line x1="34" y1="140" x2="206" y2="140" stroke={C.shirtStroke} strokeWidth="2" strokeDasharray="6 4" />
          {/* Side ribs hint */}
          {[70, 95, 120].map(y => (
            <g key={y}>
              <path d={`M 34,${y} Q 55,${y + 10} 70,${y}`} stroke={C.shirtStroke} strokeWidth="1" fill="none" opacity="0.4" />
              <path d={`M 206,${y} Q 185,${y + 10} 170,${y}`} stroke={C.shirtStroke} strokeWidth="1" fill="none" opacity="0.4" />
            </g>
          ))}
          {/* Belly button */}
          <ellipse cx="120" cy="200" rx="8" ry="6" fill={C.shirtStroke} opacity="0.3" />
        </>
      ),
      zones: [
        { id: 'Left Chest', label: 'Left Chest', shape: 'rect', x: 30, y: 20, w: 88, h: 118, rx: 16 },
        { id: 'Right Chest', label: 'Right Chest', shape: 'rect', x: 122, y: 20, w: 88, h: 118, rx: 16 },
        { id: 'Upper Tummy', label: 'Upper Tummy', shape: 'rect', x: 40, y: 142, w: 160, h: 70, rx: 14 },
        { id: 'Lower Tummy', label: 'Lower Tummy', shape: 'rect', x: 40, y: 216, w: 160, h: 68, rx: 14 },
        { id: 'Left Side Ribs', label: 'Left Ribs', shape: 'rect', x: 20, y: 40, w: 40, h: 160, rx: 14 },
        { id: 'Right Side Ribs', label: 'Right Ribs', shape: 'rect', x: 180, y: 40, w: 40, h: 160, rx: 14 },
      ],
    },

    // ─── LEFT ARM ──────────────────────────────
    'left-arm': {
      title: 'Where on your left arm?',
      viewBox: '0 0 140 360',
      svgW: 130, svgH: 330,
      art: (
        <>
          {/* Shoulder */}
          <ellipse cx="70" cy="34" rx="52" ry="30" fill={C.shirt} stroke={C.shirtStroke} strokeWidth="2.5" />
          {/* Upper arm (shirt sleeve) */}
          <rect x="38" y="30" width="64" height="120" rx="28" fill={C.shirt} stroke={C.shirtStroke} strokeWidth="2.5" />
          {/* Elbow */}
          <ellipse cx="70" cy="158" rx="32" ry="16" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="2" />
          {/* Forearm (skin) */}
          <rect x="40" y="154" width="60" height="110" rx="26" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Wrist line */}
          <line x1="42" y1="256" x2="98" y2="256" stroke={C.skinStroke} strokeWidth="2" strokeDasharray="5 3" />
          {/* Wrist zone */}
          <rect x="44" y="256" width="52" height="34" rx="14" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
        </>
      ),
      zones: [
        { id: 'Left Shoulder', label: 'Shoulder', shape: 'ellipse', cx: 70, cy: 32, rx2: 54, ry: 32 },
        { id: 'Left Upper Arm', label: 'Upper Arm', shape: 'rect', x: 36, y: 54, w: 68, h: 82, rx: 26 },
        { id: 'Left Elbow', label: 'Elbow', shape: 'ellipse', cx: 70, cy: 158, rx2: 36, ry: 22 },
        { id: 'Left Forearm', label: 'Forearm', shape: 'rect', x: 38, y: 172, w: 64, h: 76, rx: 24 },
        { id: 'Left Wrist', label: 'Wrist', shape: 'rect', x: 40, y: 252, w: 60, h: 40, rx: 16 },
      ],
    },

    // ─── RIGHT ARM ─────────────────────────────
    'right-arm': {
      title: 'Where on your right arm?',
      viewBox: '0 0 140 360',
      svgW: 130, svgH: 330,
      art: (
        <>
          <ellipse cx="70" cy="34" rx="52" ry="30" fill={C.shirt} stroke={C.shirtStroke} strokeWidth="2.5" />
          <rect x="38" y="30" width="64" height="120" rx="28" fill={C.shirt} stroke={C.shirtStroke} strokeWidth="2.5" />
          <ellipse cx="70" cy="158" rx="32" ry="16" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="2" />
          <rect x="40" y="154" width="60" height="110" rx="26" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          <line x1="42" y1="256" x2="98" y2="256" stroke={C.skinStroke} strokeWidth="2" strokeDasharray="5 3" />
          <rect x="44" y="256" width="52" height="34" rx="14" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
        </>
      ),
      zones: [
        { id: 'Right Shoulder', label: 'Shoulder', shape: 'ellipse', cx: 70, cy: 32, rx2: 54, ry: 32 },
        { id: 'Right Upper Arm', label: 'Upper Arm', shape: 'rect', x: 36, y: 54, w: 68, h: 82, rx: 26 },
        { id: 'Right Elbow', label: 'Elbow', shape: 'ellipse', cx: 70, cy: 158, rx2: 36, ry: 22 },
        { id: 'Right Forearm', label: 'Forearm', shape: 'rect', x: 38, y: 172, w: 64, h: 76, rx: 24 },
        { id: 'Right Wrist', label: 'Wrist', shape: 'rect', x: 40, y: 252, w: 60, h: 40, rx: 16 },
      ],
    },

    // ─── LEFT HAND ─────────────────────────────
    'left-hand': {
      title: 'Where on your left hand?',
      viewBox: '0 0 200 260',
      svgW: 190, svgH: 245,
      art: (
        <>
          {/* Palm */}
          <rect x="44" y="130" width="112" height="110" rx="30" fill={C.skin} stroke={C.skinStroke} strokeWidth="2.5" />
          {/* Fingers */}
          {/* Pinky */}
          <rect x="46" y="72" width="22" height="80" rx="11" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Ring */}
          <rect x="72" y="52" width="24" height="98" rx="12" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Middle */}
          <rect x="100" y="38" width="24" height="106" rx="12" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Index */}
          <rect x="128" y="52" width="24" height="92" rx="12" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Thumb */}
          <rect x="146" y="120" width="22" height="66" rx="11" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Knuckle lines */}
          {[[57,112],[84,98],[112,86],[140,100]].map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={x} y2={y + 12} stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
          ))}
          <line x1="157" y1="152" x2="167" y2="152" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        </>
      ),
      zones: [
        { id: 'Left Pinky Finger', label: 'Pinky', shape: 'rect', x: 40, y: 62, w: 32, h: 90, rx: 14 },
        { id: 'Left Ring Finger', label: 'Ring Finger', shape: 'rect', x: 68, y: 42, w: 32, h: 106, rx: 14 },
        { id: 'Left Middle Finger', label: 'Middle Finger', shape: 'rect', x: 96, y: 28, w: 32, h: 114, rx: 14 },
        { id: 'Left Index Finger', label: 'Index Finger', shape: 'rect', x: 124, y: 42, w: 32, h: 100, rx: 14 },
        { id: 'Left Thumb', label: 'Thumb', shape: 'rect', x: 142, y: 112, w: 34, h: 80, rx: 14 },
        { id: 'Left Palm', label: 'Palm', shape: 'rect', x: 40, y: 135, w: 120, h: 100, rx: 28 },
      ],
    },

    // ─── RIGHT HAND ────────────────────────────
    'right-hand': {
      title: 'Where on your right hand?',
      viewBox: '0 0 200 260',
      svgW: 190, svgH: 245,
      art: (
        <>
          <rect x="44" y="130" width="112" height="110" rx="30" fill={C.skin} stroke={C.skinStroke} strokeWidth="2.5" />
          {/* Thumb on left for right hand mirror */}
          <rect x="32" y="120" width="22" height="66" rx="11" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Index */}
          <rect x="48" y="52" width="24" height="92" rx="12" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Middle */}
          <rect x="76" y="38" width="24" height="106" rx="12" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Ring */}
          <rect x="104" y="52" width="24" height="98" rx="12" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Pinky */}
          <rect x="132" y="72" width="22" height="80" rx="11" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {[[60,100],[88,86],[116,98],[144,112]].map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={x} y2={y + 12} stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
          ))}
          <line x1="43" y1="152" x2="33" y2="152" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
        </>
      ),
      zones: [
        { id: 'Right Thumb', label: 'Thumb', shape: 'rect', x: 24, y: 112, w: 34, h: 80, rx: 14 },
        { id: 'Right Index Finger', label: 'Index Finger', shape: 'rect', x: 44, y: 42, w: 32, h: 100, rx: 14 },
        { id: 'Right Middle Finger', label: 'Middle Finger', shape: 'rect', x: 72, y: 28, w: 32, h: 114, rx: 14 },
        { id: 'Right Ring Finger', label: 'Ring Finger', shape: 'rect', x: 100, y: 42, w: 32, h: 106, rx: 14 },
        { id: 'Right Pinky Finger', label: 'Pinky', shape: 'rect', x: 128, y: 62, w: 32, h: 90, rx: 14 },
        { id: 'Right Palm', label: 'Palm', shape: 'rect', x: 40, y: 135, w: 120, h: 100, rx: 28 },
      ],
    },

    // ─── LEFT LEG ──────────────────────────────
    'left-leg': {
      title: 'Where on your left leg?',
      viewBox: '0 0 140 380',
      svgW: 130, svgH: 350,
      art: (
        <>
          {/* Thigh */}
          <rect x="30" y="10" width="80" height="130" rx="30" fill={C.pants} stroke={C.pantsStroke} strokeWidth="2.5" />
          {/* Knee */}
          <ellipse cx="70" cy="154" rx="38" ry="22" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="2" />
          {/* Shin */}
          <rect x="34" y="152" width="72" height="120" rx="26" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Kneecap */}
          <ellipse cx="70" cy="162" rx="18" ry="14" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
          {/* Calf hint (back) */}
          <path d="M 34,190 Q 22,220 34,250" stroke={C.skinStroke} strokeWidth="2" fill="none" opacity="0.5" />
          {/* Ankle */}
          <rect x="40" y="268" width="60" height="30" rx="14" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
        </>
      ),
      zones: [
        { id: 'Left Thigh', label: 'Thigh', shape: 'rect', x: 28, y: 8, w: 84, h: 128, rx: 30 },
        { id: 'Left Knee', label: 'Knee', shape: 'ellipse', cx: 70, cy: 154, rx2: 42, ry: 28 },
        { id: 'Left Shin (front)', label: 'Shin (front)', shape: 'rect', x: 46, y: 176, w: 48, h: 96, rx: 18 },
        { id: 'Left Calf (back)', label: 'Calf (back)', shape: 'rect', x: 22, y: 176, w: 36, h: 96, rx: 16 },
        { id: 'Left Ankle', label: 'Ankle', shape: 'rect', x: 38, y: 265, w: 64, h: 36, rx: 16 },
      ],
    },

    // ─── RIGHT LEG ─────────────────────────────
    'right-leg': {
      title: 'Where on your right leg?',
      viewBox: '0 0 140 380',
      svgW: 130, svgH: 350,
      art: (
        <>
          <rect x="30" y="10" width="80" height="130" rx="30" fill={C.pants} stroke={C.pantsStroke} strokeWidth="2.5" />
          <ellipse cx="70" cy="154" rx="38" ry="22" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="2" />
          <rect x="34" y="152" width="72" height="120" rx="26" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          <ellipse cx="70" cy="162" rx="18" ry="14" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
          <path d="M 106,190 Q 118,220 106,250" stroke={C.skinStroke} strokeWidth="2" fill="none" opacity="0.5" />
          <rect x="40" y="268" width="60" height="30" rx="14" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
        </>
      ),
      zones: [
        { id: 'Right Thigh', label: 'Thigh', shape: 'rect', x: 28, y: 8, w: 84, h: 128, rx: 30 },
        { id: 'Right Knee', label: 'Knee', shape: 'ellipse', cx: 70, cy: 154, rx2: 42, ry: 28 },
        { id: 'Right Shin (front)', label: 'Shin (front)', shape: 'rect', x: 46, y: 176, w: 48, h: 96, rx: 18 },
        { id: 'Right Calf (back)', label: 'Calf (back)', shape: 'rect', x: 82, y: 176, w: 36, h: 96, rx: 16 },
        { id: 'Right Ankle', label: 'Ankle', shape: 'rect', x: 38, y: 265, w: 64, h: 36, rx: 16 },
      ],
    },

    // ─── LEFT FOOT ─────────────────────────────
    'left-foot': {
      title: 'Where on your left foot?',
      viewBox: '0 0 260 180',
      svgW: 240, svgH: 165,
      art: (
        <>
          {/* Foot side profile */}
          {/* Sole */}
          <path d="M 20,130 Q 20,160 80,160 L 220,160 Q 250,160 250,140 Q 250,120 230,118 L 80,118 Q 40,115 20,130 Z" fill={C.shoe} stroke={C.shoeStroke} strokeWidth="2.5" />
          {/* Top of foot */}
          <path d="M 80,118 Q 90,60 130,40 Q 160,25 185,30 Q 215,36 230,60 L 230,118 Z" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Ankle bump */}
          <ellipse cx="82" cy="100" rx="22" ry="16" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
          {/* Toe area */}
          <ellipse cx="220" cy="135" rx="28" ry="22" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {/* Toe dividers */}
          {[208, 218, 228, 236].map((x, i) => (
            <line key={i} x1={x} y1="118" x2={x} y2="154" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
          ))}
          {/* Arch */}
          <path d="M 80,148 Q 150,168 220,152" stroke={C.skinStroke} strokeWidth="1.5" fill="none" opacity="0.4" />
        </>
      ),
      zones: [
        { id: 'Left Toes', label: 'Toes', shape: 'ellipse', cx: 220, cy: 134, rx2: 34, ry: 30 },
        { id: 'Left Top of Foot', label: 'Top of Foot', shape: 'rect', x: 110, y: 44, w: 118, h: 76, rx: 18 },
        { id: 'Left Heel', label: 'Heel', shape: 'ellipse', cx: 38, cy: 140, rx2: 30, ry: 24 },
        { id: 'Left Arch / Sole', label: 'Arch / Sole', shape: 'rect', x: 68, y: 130, w: 148, h: 30, rx: 12 },
        { id: 'Left Ankle bone', label: 'Ankle', shape: 'ellipse', cx: 82, cy: 100, rx2: 28, ry: 22 },
      ],
    },

    // ─── RIGHT FOOT ────────────────────────────
    'right-foot': {
      title: 'Where on your right foot?',
      viewBox: '0 0 260 180',
      svgW: 240, svgH: 165,
      art: (
        <>
          <path d="M 240,130 Q 240,160 180,160 L 40,160 Q 10,160 10,140 Q 10,120 30,118 L 180,118 Q 220,115 240,130 Z" fill={C.shoe} stroke={C.shoeStroke} strokeWidth="2.5" />
          <path d="M 180,118 Q 170,60 130,40 Q 100,25 75,30 Q 45,36 30,60 L 30,118 Z" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          <ellipse cx="178" cy="100" rx="22" ry="16" fill={C.skinMid} stroke={C.skinStroke} strokeWidth="1.5" />
          <ellipse cx="40" cy="135" rx="28" ry="22" fill={C.skin} stroke={C.skinStroke} strokeWidth="2" />
          {[28, 38, 48, 52].map((x, i) => (
            <line key={i} x1={x} y1="118" x2={x} y2="154" stroke={C.skinStroke} strokeWidth="1.5" strokeLinecap="round" />
          ))}
          <path d="M 180,148 Q 110,168 40,152" stroke={C.skinStroke} strokeWidth="1.5" fill="none" opacity="0.4" />
        </>
      ),
      zones: [
        { id: 'Right Toes', label: 'Toes', shape: 'ellipse', cx: 40, cy: 134, rx2: 34, ry: 30 },
        { id: 'Right Top of Foot', label: 'Top of Foot', shape: 'rect', x: 32, y: 44, w: 118, h: 76, rx: 18 },
        { id: 'Right Heel', label: 'Heel', shape: 'ellipse', cx: 222, cy: 140, rx2: 30, ry: 24 },
        { id: 'Right Arch / Sole', label: 'Arch / Sole', shape: 'rect', x: 44, y: 130, w: 148, h: 30, rx: 12 },
        { id: 'Right Ankle bone', label: 'Ankle', shape: 'ellipse', cx: 178, cy: 100, rx2: 28, ry: 22 },
      ],
    },
  };

  return defs[part];
}

function DrillDownView({ part, onSelect, onBack }: {
  part: DrillTarget;
  onSelect: (label: string) => void;
  onBack: () => void;
}) {
  const [hov, setHov] = useState<string | null>(null);
  const def = useDrillDownDef(part);

  const renderZone = (z: SubZone) => {
    const isHov = hov === z.id;
    const common = {
      key: z.id,
      onMouseEnter: () => setHov(z.id),
      onMouseLeave: () => setHov(null),
      onTouchStart: () => setHov(z.id),
      onClick: () => onSelect(z.id),
      fill: isHov ? 'rgba(139,92,246,0.5)' : 'rgba(139,92,246,0.08)',
      stroke: isHov ? C.subZoneStroke : 'rgba(139,92,246,0.4)',
      strokeWidth: isHov ? 3 : 1.5,
      strokeDasharray: isHov ? undefined : '5 4',
      style: { cursor: 'pointer' },
    };

    if (z.shape === 'rect') {
      return <rect {...common} x={z.x} y={z.y} width={z.w} height={z.h} rx={z.rx ?? 12} ry={z.rx ?? 12} />;
    }
    if (z.shape === 'ellipse') {
      return <ellipse {...common} cx={z.cx} cy={z.cy} rx={z.rx2} ry={z.ry} />;
    }
    if (z.shape === 'circle') {
      return <circle {...common} cx={z.cx} cy={z.cy} r={z.r} />;
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <div className="flex items-center gap-2 w-full justify-start">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-purple-600 font-bold bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-full px-3 py-1.5 text-sm transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <p className="text-sm font-black text-purple-700">{def.title}</p>
      </div>

      {hov ? (
        <span className="px-3 py-1 bg-purple-100 border-2 border-purple-300 rounded-full text-purple-800 font-bold text-sm">
          {def.zones.find(z => z.id === hov)?.label ?? hov}
        </span>
      ) : (
        <span className="text-purple-400 text-xs font-semibold h-7 flex items-center">Tap the exact spot</span>
      )}

      <svg
        viewBox={def.viewBox}
        width={def.svgW}
        height={def.svgH}
        className="select-none overflow-visible"
      >
        {def.art}
        {def.zones.map(renderZone)}

        {/* Zone labels — visible when not hovered */}
        {def.zones.map(z => {
          let lx = 0, ly = 0;
          if (z.shape === 'rect') { lx = (z.x ?? 0) + (z.w ?? 0) / 2; ly = (z.y ?? 0) + (z.h ?? 0) / 2; }
          if (z.shape === 'ellipse') { lx = z.cx ?? 0; ly = z.cy ?? 0; }
          if (z.shape === 'circle') { lx = z.cx ?? 0; ly = z.cy ?? 0; }
          const isHov = hov === z.id;
          return (
            <text
              key={`lbl-${z.id}`}
              x={lx} y={ly + 5}
              textAnchor="middle"
              fontSize="11"
              fontWeight="bold"
              fill={isHov ? '#4c1d95' : '#7c3aed'}
              className="pointer-events-none select-none"
              opacity={isHov ? 1 : 0.7}
            >
              {z.label}
            </text>
          );
        })}
      </svg>

      {/* Quick pill buttons for accessibility */}
      <div className="flex flex-wrap gap-1.5 justify-center mt-1 max-w-xs">
        {def.zones.map(z => (
          <button
            key={`pill-${z.id}`}
            onClick={() => onSelect(z.id)}
            className="px-2.5 py-1 rounded-full bg-purple-100 border border-purple-300 text-purple-800 font-semibold text-xs hover:bg-purple-200 transition-colors focus:outline-none"
          >
            {z.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  EXPORTED COMPONENT
// ─────────────────────────────────────────────
export function BodyMap({ onSelect }: BodyMapProps) {
  const [drillDown, setDrillDown] = useState<DrillTarget | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-2 w-full"
    >
      <AnimatePresence mode="wait">
        {!drillDown ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center w-full"
          >
            <MainBody
              onDrillDown={setDrillDown}
              onDirect={onSelect}
            />
          </motion.div>
        ) : (
          <motion.div
            key={drillDown}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center w-full"
          >
            <DrillDownView
              part={drillDown}
              onSelect={(label) => {
                onSelect(label);
              }}
              onBack={() => setDrillDown(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
