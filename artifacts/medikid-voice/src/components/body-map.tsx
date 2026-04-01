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

// ── Simple friendly palette ──────────────────
const C = {
  head: '#FFE066',        // bright yellow head
  headStroke: '#F59E0B',
  body: '#7C3AED',        // purple torso
  bodyStroke: '#5B21B6',
  arm: '#7C3AED',
  armStroke: '#5B21B6',
  hand: '#FFE066',
  handStroke: '#F59E0B',
  leg: '#3B82F6',         // blue legs
  legStroke: '#1D4ED8',
  foot: '#1E40AF',        // dark blue feet
  footStroke: '#1E3A8A',
  eye: '#1E293B',
  smile: '#92400E',
  cheek: 'rgba(251,113,133,0.55)',
  zoneHover: 'rgba(139,92,246,0.38)',
  zoneStroke: '#7c3aed',
  zoneDef: 'transparent',
  subZoneStroke: '#7c3aed',
};

// ─────────────────────────────────────────────
//  MAIN BLOCK-PERSON BODY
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
    strokeWidth: 2.5,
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
      {hov ? (
        <span className="px-3 py-1 bg-purple-100 border-2 border-purple-300 rounded-full text-purple-800 font-bold text-sm">
          {ZONE_LABELS[hov]}
        </span>
      ) : (
        <span className="h-7" />
      )}

      {/* viewBox wide enough to include arms */}
      <svg viewBox="0 0 220 400" width="195" height="355" className="select-none overflow-visible">

        {/* ── DECORATIVE FIGURE ── */}

        {/* Head — round, yellow */}
        <circle cx="110" cy="58" r="46" fill={C.head} stroke={C.headStroke} strokeWidth="3" />

        {/* Eyes — two simple circles */}
        <circle cx="94"  cy="52" r="7" fill={C.eye} />
        <circle cx="126" cy="52" r="7" fill={C.eye} />
        {/* Eye shine */}
        <circle cx="97"  cy="49" r="2.5" fill="white" />
        <circle cx="129" cy="49" r="2.5" fill="white" />

        {/* Cheeks */}
        <ellipse cx="80"  cy="66" rx="11" ry="8" fill={C.cheek} />
        <ellipse cx="140" cy="66" rx="11" ry="8" fill={C.cheek} />

        {/* Smile */}
        <path d="M 92,72 Q 110,88 128,72"
          stroke={C.smile} strokeWidth="3.5" fill="none" strokeLinecap="round" />

        {/* Neck */}
        <rect x="100" y="103" width="20" height="18" rx="7"
          fill={C.head} stroke={C.headStroke} strokeWidth="2" />

        {/* Torso — rounded block */}
        <rect x="62" y="120" width="96" height="112" rx="22"
          fill={C.body} stroke={C.bodyStroke} strokeWidth="3" />

        {/* Simple button/detail on shirt */}
        <circle cx="110" cy="150" r="4" fill={C.bodyStroke} opacity="0.5" />
        <circle cx="110" cy="168" r="4" fill={C.bodyStroke} opacity="0.5" />

        {/* Left arm */}
        <rect x="32" y="122" width="30" height="96" rx="15"
          fill={C.arm} stroke={C.armStroke} strokeWidth="3" />
        {/* Left hand — round blob */}
        <circle cx="47" cy="230" r="18"
          fill={C.hand} stroke={C.handStroke} strokeWidth="2.5" />

        {/* Right arm */}
        <rect x="158" y="122" width="30" height="96" rx="15"
          fill={C.arm} stroke={C.armStroke} strokeWidth="3" />
        {/* Right hand — round blob */}
        <circle cx="173" cy="230" r="18"
          fill={C.hand} stroke={C.handStroke} strokeWidth="2.5" />

        {/* Hips connector */}
        <rect x="66" y="228" width="88" height="24" rx="10"
          fill={C.leg} stroke={C.legStroke} strokeWidth="2.5" />

        {/* Left leg */}
        <rect x="66" y="246" width="38" height="100" rx="16"
          fill={C.leg} stroke={C.legStroke} strokeWidth="3" />
        {/* Left foot */}
        <rect x="56" y="340" width="54" height="24" rx="12"
          fill={C.foot} stroke={C.footStroke} strokeWidth="2.5" />

        {/* Right leg */}
        <rect x="116" y="246" width="38" height="100" rx="16"
          fill={C.leg} stroke={C.legStroke} strokeWidth="3" />
        {/* Right foot */}
        <rect x="110" y="340" width="54" height="24" rx="12"
          fill={C.foot} stroke={C.footStroke} strokeWidth="2.5" />

        {/* ── INTERACTIVE ZONES (transparent overlays) ── */}
        <circle cx="110" cy="58" r="54" {...zone('head')} />
        <rect x="97" y="101" width="26" height="22" rx="8" {...zone('neck')} />
        <rect x="59" y="118" width="102" height="116" rx="22" {...zone('chest')} />
        {/* Left arm zone covers arm + a bit of shoulder */}
        <rect x="28" y="116" width="38" height="108" rx="16" {...zone('left-arm')} />
        {/* Right arm zone */}
        <rect x="154" y="116" width="38" height="108" rx="16" {...zone('right-arm')} />
        {/* Hands */}
        <circle cx="47"  cy="230" r="24" {...zone('left-hand')} />
        <circle cx="173" cy="230" r="24" {...zone('right-hand')} />
        {/* Legs */}
        <rect x="62" y="242" width="46" height="106" rx="18" {...zone('left-leg')} />
        <rect x="112" y="242" width="46" height="106" rx="18" {...zone('right-leg')} />
        {/* Feet */}
        <rect x="50" y="336" width="66" height="34" rx="14" {...zone('left-foot')} />
        <rect x="104" y="336" width="66" height="34" rx="14" {...zone('right-foot')} />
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
  shape: 'rect' | 'ellipse' | 'circle';
  x?: number; y?: number; w?: number; h?: number; rx?: number;
  cx?: number; cy?: number; rx2?: number; ry?: number; r?: number;
}

interface DrillDownDef {
  title: string;
  viewBox: string;
  svgW: number;
  svgH: number;
  art: React.ReactNode;
  zones: SubZone[];
}

// Simple block-person face for close-ups (consistent with main figure)
function SimpleFace({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const ex = r * 0.28; // eye x offset
  const ey = r * 0.12; // eye y offset up
  const er = r * 0.14; // eye radius
  return (
    <>
      <circle cx={cx - ex} cy={cy - ey} r={er}    fill={C.eye} />
      <circle cx={cx + ex} cy={cy - ey} r={er}    fill={C.eye} />
      <circle cx={cx - ex + er * 0.35} cy={cy - ey - er * 0.35} r={er * 0.38} fill="white" />
      <circle cx={cx + ex + er * 0.35} cy={cy - ey - er * 0.35} r={er * 0.38} fill="white" />
      <ellipse cx={cx - r * 0.4} cy={cy + r * 0.18} rx={r * 0.18} ry={r * 0.12} fill={C.cheek} />
      <ellipse cx={cx + r * 0.4} cy={cy + r * 0.18} rx={r * 0.18} ry={r * 0.12} fill={C.cheek} />
      <path d={`M ${cx - r * 0.28},${cy + r * 0.32} Q ${cx},${cy + r * 0.52} ${cx + r * 0.28},${cy + r * 0.32}`}
        stroke={C.smile} strokeWidth={r * 0.07} fill="none" strokeLinecap="round" />
    </>
  );
}

function useDrillDownDef(part: DrillTarget): DrillDownDef {
  const defs: Record<DrillTarget, DrillDownDef> = {

    // ─── HEAD ───────────────────────────────────
    head: {
      title: 'Where on your head?',
      viewBox: '0 0 260 260',
      svgW: 230, svgH: 230,
      art: (
        <>
          <circle cx="130" cy="126" r="112" fill={C.head} stroke={C.headStroke} strokeWidth="3" />
          <SimpleFace cx={130} cy={118} r={112} />
          {/* Ear nubs */}
          <ellipse cx="18"  cy="126" rx="16" ry="22" fill={C.head} stroke={C.headStroke} strokeWidth="2.5" />
          <ellipse cx="242" cy="126" rx="16" ry="22" fill={C.head} stroke={C.headStroke} strokeWidth="2.5" />
        </>
      ),
      zones: [
        { id: 'Forehead',       label: 'Forehead',     shape: 'ellipse', cx: 130, cy:  52, rx2: 82, ry: 32 },
        { id: 'Top of Head',    label: 'Top of Head',  shape: 'ellipse', cx: 130, cy:  20, rx2: 58, ry: 24 },
        { id: 'Left Eye area',  label: 'Left Eye',     shape: 'ellipse', cx:  96, cy: 114, rx2: 36, ry: 32 },
        { id: 'Right Eye area', label: 'Right Eye',    shape: 'ellipse', cx: 164, cy: 114, rx2: 36, ry: 32 },
        { id: 'Nose',           label: 'Nose',         shape: 'ellipse', cx: 130, cy: 150, rx2: 22, ry: 22 },
        { id: 'Mouth and Chin', label: 'Mouth / Chin', shape: 'ellipse', cx: 130, cy: 196, rx2: 54, ry: 32 },
        { id: 'Left Ear',       label: 'Left Ear',     shape: 'ellipse', cx:  20, cy: 126, rx2: 22, ry: 30 },
        { id: 'Right Ear',      label: 'Right Ear',    shape: 'ellipse', cx: 240, cy: 126, rx2: 22, ry: 30 },
        { id: 'Back of Head',   label: 'Back of Head', shape: 'ellipse', cx: 130, cy: 238, rx2: 58, ry: 22 },
      ],
    },

    // ─── CHEST / TUMMY — full body context, zoomed into torso ─────
    chest: {
      title: 'Where on your chest or tummy?',
      viewBox: '22 88 176 258',
      svgW: 196, svgH: 287,
      art: (
        <>
          {/* Full body figure — same shapes as MainBody */}
          {/* Head */}
          <circle cx="110" cy="58" r="46" fill={C.head} stroke={C.headStroke} strokeWidth="3" />
          <circle cx="94"  cy="52" r="7" fill={C.eye} />
          <circle cx="126" cy="52" r="7" fill={C.eye} />
          <circle cx="97"  cy="49" r="2.5" fill="white" />
          <circle cx="129" cy="49" r="2.5" fill="white" />
          <ellipse cx="80"  cy="66" rx="11" ry="8" fill={C.cheek} />
          <ellipse cx="140" cy="66" rx="11" ry="8" fill={C.cheek} />
          <path d="M 92,72 Q 110,88 128,72" stroke={C.smile} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* Neck */}
          <rect x="100" y="103" width="20" height="18" rx="7" fill={C.head} stroke={C.headStroke} strokeWidth="2" />
          {/* Torso */}
          <rect x="62" y="120" width="96" height="112" rx="22" fill={C.body} stroke={C.bodyStroke} strokeWidth="3" />
          <circle cx="110" cy="150" r="4" fill={C.bodyStroke} opacity="0.5" />
          <circle cx="110" cy="168" r="4" fill={C.bodyStroke} opacity="0.5" />
          {/* Left arm */}
          <rect x="32" y="122" width="30" height="96" rx="15" fill={C.arm} stroke={C.armStroke} strokeWidth="3" />
          <circle cx="47" cy="230" r="18" fill={C.hand} stroke={C.handStroke} strokeWidth="2.5" />
          {/* Right arm */}
          <rect x="158" y="122" width="30" height="96" rx="15" fill={C.arm} stroke={C.armStroke} strokeWidth="3" />
          <circle cx="173" cy="230" r="18" fill={C.hand} stroke={C.handStroke} strokeWidth="2.5" />
          {/* Hips connector */}
          <rect x="66" y="228" width="88" height="24" rx="10" fill={C.leg} stroke={C.legStroke} strokeWidth="2.5" />
          {/* Left leg (partial) */}
          <rect x="66" y="246" width="38" height="60" rx="16" fill={C.leg} stroke={C.legStroke} strokeWidth="3" />
          {/* Right leg (partial) */}
          <rect x="116" y="246" width="38" height="60" rx="16" fill={C.leg} stroke={C.legStroke} strokeWidth="3" />
        </>
      ),
      zones: [
        { id: 'Left Chest',   label: 'Left Chest',   shape: 'rect', x: 63,  y: 121, w: 47, h: 56,  rx: 16 },
        { id: 'Right Chest',  label: 'Right Chest',  shape: 'rect', x: 110, y: 121, w: 47, h: 56,  rx: 16 },
        { id: 'Upper Tummy',  label: 'Upper Tummy',  shape: 'rect', x: 63,  y: 177, w: 94, h: 32,  rx: 12 },
        { id: 'Lower Tummy',  label: 'Lower Tummy',  shape: 'rect', x: 63,  y: 209, w: 94, h: 23,  rx: 12 },
        { id: 'Left Side',    label: 'Left Side',    shape: 'rect', x: 32,  y: 122, w: 31, h: 106, rx: 14 },
        { id: 'Right Side',   label: 'Right Side',   shape: 'rect', x: 157, y: 122, w: 31, h: 106, rx: 14 },
      ],
    },

    // ─── LEFT ARM ──────────────────────────────
    'left-arm': {
      title: 'Where on your left arm?',
      viewBox: '0 0 130 340',
      svgW: 120, svgH: 310,
      art: (
        <>
          {/* Shoulder bump */}
          <ellipse cx="65" cy="24" rx="52" ry="24" fill={C.arm} stroke={C.armStroke} strokeWidth="2.5" />
          {/* Upper arm block */}
          <rect x="28" y="20" width="74" height="120" rx="30"
            fill={C.arm} stroke={C.armStroke} strokeWidth="2.5" />
          {/* Elbow bump */}
          <ellipse cx="65" cy="148" rx="36" ry="18"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
          {/* Forearm block */}
          <rect x="32" y="142" width="66" height="108" rx="28"
            fill={C.head} stroke={C.headStroke} strokeWidth="2.5" />
          {/* Wrist line */}
          <line x1="35" y1="244" x2="95" y2="244" stroke={C.headStroke} strokeWidth="2" strokeDasharray="5 3" />
          <rect x="36" y="244" width="58" height="30" rx="14"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
        </>
      ),
      zones: [
        { id: 'Left Shoulder', label: 'Shoulder',  shape: 'ellipse', cx: 65, cy: 22, rx2: 54, ry: 28 },
        { id: 'Left Upper Arm', label: 'Upper Arm', shape: 'rect', x: 26, y: 42, w: 78, h: 88, rx: 28 },
        { id: 'Left Elbow',    label: 'Elbow',     shape: 'ellipse', cx: 65, cy: 148, rx2: 40, ry: 24 },
        { id: 'Left Forearm',  label: 'Forearm',   shape: 'rect', x: 30, y: 164, w: 70, h: 74, rx: 26 },
        { id: 'Left Wrist',    label: 'Wrist',     shape: 'rect', x: 33, y: 240, w: 64, h: 36, rx: 16 },
      ],
    },

    // ─── RIGHT ARM ─────────────────────────────
    'right-arm': {
      title: 'Where on your right arm?',
      viewBox: '0 0 130 340',
      svgW: 120, svgH: 310,
      art: (
        <>
          <ellipse cx="65" cy="24" rx="52" ry="24" fill={C.arm} stroke={C.armStroke} strokeWidth="2.5" />
          <rect x="28" y="20" width="74" height="120" rx="30"
            fill={C.arm} stroke={C.armStroke} strokeWidth="2.5" />
          <ellipse cx="65" cy="148" rx="36" ry="18"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
          <rect x="32" y="142" width="66" height="108" rx="28"
            fill={C.head} stroke={C.headStroke} strokeWidth="2.5" />
          <line x1="35" y1="244" x2="95" y2="244" stroke={C.headStroke} strokeWidth="2" strokeDasharray="5 3" />
          <rect x="36" y="244" width="58" height="30" rx="14"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
        </>
      ),
      zones: [
        { id: 'Right Shoulder', label: 'Shoulder',  shape: 'ellipse', cx: 65, cy: 22, rx2: 54, ry: 28 },
        { id: 'Right Upper Arm', label: 'Upper Arm', shape: 'rect', x: 26, y: 42, w: 78, h: 88, rx: 28 },
        { id: 'Right Elbow',    label: 'Elbow',     shape: 'ellipse', cx: 65, cy: 148, rx2: 40, ry: 24 },
        { id: 'Right Forearm',  label: 'Forearm',   shape: 'rect', x: 30, y: 164, w: 70, h: 74, rx: 26 },
        { id: 'Right Wrist',    label: 'Wrist',     shape: 'rect', x: 33, y: 240, w: 64, h: 36, rx: 16 },
      ],
    },

    // ─── LEFT HAND ─────────────────────────────
    'left-hand': {
      title: 'Where on your left hand?',
      viewBox: '0 0 200 250',
      svgW: 185, svgH: 232,
      art: (
        <>
          {/* Palm */}
          <rect x="42" y="120" width="116" height="110" rx="32"
            fill={C.hand} stroke={C.handStroke} strokeWidth="2.5" />
          {/* Fingers — simple rounded rects */}
          <rect x="44"  y="62"  width="24" height="78" rx="12" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
          <rect x="72"  y="42"  width="24" height="90" rx="12" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
          <rect x="100" y="30"  width="24" height="100" rx="12" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
          <rect x="128" y="44"  width="24" height="88" rx="12" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
          {/* Thumb */}
          <rect x="148" y="108" width="22" height="62" rx="11" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
        </>
      ),
      zones: [
        { id: 'Left Pinky Finger',  label: 'Pinky',         shape: 'rect', x: 38,  y: 52,  w: 34, h: 86,  rx: 14 },
        { id: 'Left Ring Finger',   label: 'Ring Finger',   shape: 'rect', x: 66,  y: 32,  w: 34, h: 98,  rx: 14 },
        { id: 'Left Middle Finger', label: 'Middle Finger', shape: 'rect', x: 94,  y: 20,  w: 34, h: 108, rx: 14 },
        { id: 'Left Index Finger',  label: 'Index Finger',  shape: 'rect', x: 122, y: 34,  w: 34, h: 96,  rx: 14 },
        { id: 'Left Thumb',         label: 'Thumb',         shape: 'rect', x: 143, y: 100, w: 34, h: 76,  rx: 14 },
        { id: 'Left Palm',          label: 'Palm',          shape: 'rect', x: 38,  y: 122, w: 124, h: 102, rx: 30 },
      ],
    },

    // ─── RIGHT HAND ────────────────────────────
    'right-hand': {
      title: 'Where on your right hand?',
      viewBox: '0 0 200 250',
      svgW: 185, svgH: 232,
      art: (
        <>
          <rect x="42" y="120" width="116" height="110" rx="32"
            fill={C.hand} stroke={C.handStroke} strokeWidth="2.5" />
          {/* Thumb on left side for right hand */}
          <rect x="30"  y="108" width="22" height="62" rx="11" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
          <rect x="48"  y="44"  width="24" height="88" rx="12" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
          <rect x="76"  y="30"  width="24" height="100" rx="12" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
          <rect x="104" y="42"  width="24" height="90" rx="12" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
          <rect x="132" y="62"  width="24" height="78" rx="12" fill={C.hand} stroke={C.handStroke} strokeWidth="2" />
        </>
      ),
      zones: [
        { id: 'Right Thumb',         label: 'Thumb',         shape: 'rect', x: 23,  y: 100, w: 34, h: 76,  rx: 14 },
        { id: 'Right Index Finger',  label: 'Index Finger',  shape: 'rect', x: 44,  y: 34,  w: 34, h: 96,  rx: 14 },
        { id: 'Right Middle Finger', label: 'Middle Finger', shape: 'rect', x: 72,  y: 20,  w: 34, h: 108, rx: 14 },
        { id: 'Right Ring Finger',   label: 'Ring Finger',   shape: 'rect', x: 100, y: 32,  w: 34, h: 98,  rx: 14 },
        { id: 'Right Pinky Finger',  label: 'Pinky',         shape: 'rect', x: 128, y: 52,  w: 34, h: 86,  rx: 14 },
        { id: 'Right Palm',         label: 'Palm',           shape: 'rect', x: 38,  y: 122, w: 124, h: 102, rx: 30 },
      ],
    },

    // ─── LEFT LEG ──────────────────────────────
    'left-leg': {
      title: 'Where on your left leg?',
      viewBox: '0 0 130 360',
      svgW: 118, svgH: 330,
      art: (
        <>
          {/* Thigh */}
          <rect x="20" y="10" width="90" height="120" rx="32"
            fill={C.leg} stroke={C.legStroke} strokeWidth="2.5" />
          {/* Knee */}
          <ellipse cx="65" cy="142" rx="40" ry="22"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
          {/* Shin */}
          <rect x="24" y="138" width="82" height="116" rx="30"
            fill={C.head} stroke={C.headStroke} strokeWidth="2.5" />
          {/* Ankle */}
          <rect x="30" y="248" width="70" height="28" rx="14"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
        </>
      ),
      zones: [
        { id: 'Left Thigh',        label: 'Thigh',     shape: 'rect',    x: 18, y:  8, w: 94,  h: 122, rx: 32 },
        { id: 'Left Knee',         label: 'Knee',      shape: 'ellipse', cx: 65, cy: 142, rx2: 44, ry: 28 },
        { id: 'Left Shin (front)', label: 'Shin',      shape: 'rect',    x: 34, y: 162, w: 58, h:  88, rx: 22 },
        { id: 'Left Calf (back)',  label: 'Calf',      shape: 'rect',    x: 18, y: 162, w: 34, h:  88, rx: 18 },
        { id: 'Left Ankle',        label: 'Ankle',     shape: 'rect',    x: 28, y: 246, w: 74, h:  32, rx: 14 },
      ],
    },

    // ─── RIGHT LEG ─────────────────────────────
    'right-leg': {
      title: 'Where on your right leg?',
      viewBox: '0 0 130 360',
      svgW: 118, svgH: 330,
      art: (
        <>
          <rect x="20" y="10" width="90" height="120" rx="32"
            fill={C.leg} stroke={C.legStroke} strokeWidth="2.5" />
          <ellipse cx="65" cy="142" rx="40" ry="22"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
          <rect x="24" y="138" width="82" height="116" rx="30"
            fill={C.head} stroke={C.headStroke} strokeWidth="2.5" />
          <rect x="30" y="248" width="70" height="28" rx="14"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
        </>
      ),
      zones: [
        { id: 'Right Thigh',        label: 'Thigh',  shape: 'rect',    x: 18, y:  8, w: 94,  h: 122, rx: 32 },
        { id: 'Right Knee',         label: 'Knee',   shape: 'ellipse', cx: 65, cy: 142, rx2: 44, ry: 28 },
        { id: 'Right Shin (front)', label: 'Shin',   shape: 'rect',    x: 38, y: 162, w: 58, h:  88, rx: 22 },
        { id: 'Right Calf (back)',  label: 'Calf',   shape: 'rect',    x: 78, y: 162, w: 34, h:  88, rx: 18 },
        { id: 'Right Ankle',        label: 'Ankle',  shape: 'rect',    x: 28, y: 246, w: 74, h:  32, rx: 14 },
      ],
    },

    // ─── LEFT FOOT ─────────────────────────────
    'left-foot': {
      title: 'Where on your left foot?',
      viewBox: '0 0 250 160',
      svgW: 230, svgH: 148,
      art: (
        <>
          {/* Shoe / foot block - side view */}
          <rect x="10" y="60" width="220" height="72" rx="28"
            fill={C.foot} stroke={C.footStroke} strokeWidth="2.5" />
          {/* Top of foot rises at right (toe end) */}
          <rect x="120" y="20" width="120" height="90" rx="28"
            fill={C.head} stroke={C.headStroke} strokeWidth="2.5" />
          {/* Toe bumps */}
          {[142, 158, 172, 185, 197].map((x, i) => (
            <ellipse key={i} cx={x} cy={22} rx={10 - i} ry={14 - i * 1.5}
              fill={C.hand} stroke={C.handStroke} strokeWidth="1.8" />
          ))}
          {/* Ankle */}
          <ellipse cx="42" cy="62" rx="26" ry="18"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
        </>
      ),
      zones: [
        { id: 'Left Toes',         label: 'Toes',        shape: 'rect',    x: 128, y: 8,  w: 112, h: 56, rx: 22 },
        { id: 'Left Top of Foot',  label: 'Top of Foot', shape: 'rect',    x: 116, y: 56, w: 116, h: 54, rx: 22 },
        { id: 'Left Heel',         label: 'Heel',        shape: 'ellipse', cx: 28, cy: 96, rx2: 30, ry: 36 },
        { id: 'Left Arch / Sole',  label: 'Arch / Sole', shape: 'rect',    x: 58, y: 102, w: 160, h: 36, rx: 14 },
        { id: 'Left Ankle',        label: 'Ankle',       shape: 'ellipse', cx: 42, cy: 62, rx2: 32, ry: 26 },
      ],
    },

    // ─── RIGHT FOOT ────────────────────────────
    'right-foot': {
      title: 'Where on your right foot?',
      viewBox: '0 0 250 160',
      svgW: 230, svgH: 148,
      art: (
        <>
          {/* Mirror of left foot */}
          <rect x="20" y="60" width="220" height="72" rx="28"
            fill={C.foot} stroke={C.footStroke} strokeWidth="2.5" />
          <rect x="10" y="20" width="120" height="90" rx="28"
            fill={C.head} stroke={C.headStroke} strokeWidth="2.5" />
          {[108, 92, 78, 65, 53].map((x, i) => (
            <ellipse key={i} cx={x} cy={22} rx={10 - i} ry={14 - i * 1.5}
              fill={C.hand} stroke={C.handStroke} strokeWidth="1.8" />
          ))}
          <ellipse cx="208" cy="62" rx="26" ry="18"
            fill={C.head} stroke={C.headStroke} strokeWidth="2" />
        </>
      ),
      zones: [
        { id: 'Right Toes',        label: 'Toes',        shape: 'rect',    x: 10, y: 8,  w: 112, h: 56, rx: 22 },
        { id: 'Right Top of Foot', label: 'Top of Foot', shape: 'rect',    x: 18, y: 56, w: 116, h: 54, rx: 22 },
        { id: 'Right Heel',        label: 'Heel',        shape: 'ellipse', cx: 222, cy: 96, rx2: 30, ry: 36 },
        { id: 'Right Arch / Sole', label: 'Arch / Sole', shape: 'rect',    x: 32, y: 102, w: 160, h: 36, rx: 14 },
        { id: 'Right Ankle',       label: 'Ankle',       shape: 'ellipse', cx: 208, cy: 62, rx2: 32, ry: 26 },
      ],
    },
  };

  return defs[part];
}

// ─────────────────────────────────────────────
//  DRILL-DOWN RENDERER
// ─────────────────────────────────────────────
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
      fill: isHov ? 'rgba(139,92,246,0.5)' : 'rgba(139,92,246,0.09)',
      stroke: isHov ? C.subZoneStroke : 'rgba(139,92,246,0.45)',
      strokeWidth: isHov ? 3 : 1.5,
      strokeDasharray: isHov ? undefined : '6 4',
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

        {/* Labels */}
        {def.zones.map(z => {
          let lx = 0, ly = 0;
          if (z.shape === 'rect')    { lx = (z.x ?? 0) + (z.w ?? 0) / 2; ly = (z.y ?? 0) + (z.h ?? 0) / 2; }
          if (z.shape === 'ellipse') { lx = z.cx ?? 0; ly = z.cy ?? 0; }
          if (z.shape === 'circle')  { lx = z.cx ?? 0; ly = z.cy ?? 0; }
          const isHov = hov === z.id;
          return (
            <text key={`lbl-${z.id}`}
              x={lx} y={ly + 5}
              textAnchor="middle"
              fontSize="11"
              fontWeight="bold"
              fill={isHov ? '#4c1d95' : '#7c3aed'}
              opacity={isHov ? 1 : 0.8}
              className="pointer-events-none select-none"
            >
              {z.label}
            </text>
          );
        })}
      </svg>

      {/* Pill buttons */}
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
            <MainBody onDrillDown={setDrillDown} onDirect={onSelect} />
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
              onSelect={onSelect}
              onBack={() => setDrillDown(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
