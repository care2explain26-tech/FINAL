import { motion } from "framer-motion";

interface BodyMapProps {
  onSelect: (part: string) => void;
}

const bodyParts = [
  { id: "head", label: "Head", x: 140, y: 20, w: 60, h: 60, rx: 30 },
  { id: "neck", label: "Neck", x: 157, y: 82, w: 26, h: 18, rx: 8 },
  { id: "chest", label: "Chest / Tummy", x: 110, y: 104, w: 120, h: 80, rx: 20 },
  { id: "left-arm", label: "Left Arm", x: 60, y: 104, w: 44, h: 100, rx: 18 },
  { id: "right-arm", label: "Right Arm", x: 236, y: 104, w: 44, h: 100, rx: 18 },
  { id: "left-hand", label: "Left Hand", x: 54, y: 206, w: 36, h: 28, rx: 12 },
  { id: "right-hand", label: "Right Hand", x: 250, y: 206, w: 36, h: 28, rx: 12 },
  { id: "left-leg", label: "Left Leg", x: 120, y: 192, w: 48, h: 110, rx: 18 },
  { id: "right-leg", label: "Right Leg", x: 172, y: 192, w: 48, h: 110, rx: 18 },
  { id: "left-foot", label: "Left Foot", x: 110, y: 304, w: 52, h: 24, rx: 10 },
  { id: "right-foot", label: "Right Foot", x: 178, y: 304, w: 52, h: 24, rx: 10 },
];

export function BodyMap({ onSelect }: BodyMapProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-3 w-full"
    >
      <p className="text-lg font-black text-purple-700 text-center">
        Tap where it hurts on your body
      </p>

      <div className="relative" style={{ width: 340, height: 345 }}>
        <svg
          viewBox="0 0 340 340"
          width="340"
          height="340"
          xmlns="http://www.w3.org/2000/svg"
          className="select-none"
        >
          {bodyParts.map((part) => (
            <motion.rect
              key={part.id}
              x={part.x}
              y={part.y}
              width={part.w}
              height={part.h}
              rx={part.rx}
              ry={part.rx}
              fill="#ede9fe"
              stroke="#8b5cf6"
              strokeWidth={3}
              className="cursor-pointer"
              whileHover={{ fill: "#c4b5fd", scale: 1.06 }}
              whileTap={{ fill: "#a78bfa", scale: 0.97 }}
              onClick={() => onSelect(part.label)}
              style={{ transformOrigin: `${part.x + part.w / 2}px ${part.y + part.h / 2}px` }}
            />
          ))}

          {/* Labels */}
          {bodyParts.map((part) => (
            <text
              key={`label-${part.id}`}
              x={part.x + part.w / 2}
              y={part.y + part.h / 2 + 5}
              textAnchor="middle"
              fontSize={part.w > 80 ? 11 : 9}
              fontWeight="bold"
              fill="#5b21b6"
              className="pointer-events-none select-none"
            >
              {part.label.length > 12 ? part.label.split(" ")[0] : part.label}
            </text>
          ))}
        </svg>
      </div>

      {/* Also offer quick pill buttons for clarity */}
      <div className="flex flex-wrap gap-2 justify-center mt-1">
        {["Head", "Left Arm", "Right Arm", "Chest / Tummy", "Left Leg", "Right Leg", "Left Hand", "Right Hand", "Left Foot", "Right Foot"].map((part) => (
          <motion.button
            key={part}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(part)}
            data-testid={`button-bodypart-${part.toLowerCase().replace(/\s+/g, "-").replace("/", "")}`}
            className="px-3 py-1.5 rounded-full bg-purple-100 border-2 border-purple-300 text-purple-800 font-bold text-sm hover:bg-purple-200 transition-colors focus:outline-none"
          >
            {part}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
