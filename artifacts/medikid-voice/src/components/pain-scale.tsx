import { motion } from 'framer-motion';

interface PainScaleProps {
  onSelect: (level: number) => void;
}

export function PainScale({ onSelect }: PainScaleProps) {
  const painLevels = [
    { level: 0,  text: "Good",   face: "😄", bg: "bg-green-500",  activeBg: "active:bg-green-600"  },
    { level: 2,  text: "A little", face: "🙂", bg: "bg-lime-500",   activeBg: "active:bg-lime-600"   },
    { level: 4,  text: "Some",   face: "😐", bg: "bg-yellow-500", activeBg: "active:bg-yellow-600" },
    { level: 6,  text: "More",   face: "☹️", bg: "bg-orange-500", activeBg: "active:bg-orange-600" },
    { level: 8,  text: "Big",    face: "😫", bg: "bg-red-500",    activeBg: "active:bg-red-600"    },
    { level: 10, text: "Worst",  face: "😭", bg: "bg-rose-600",   activeBg: "active:bg-rose-700"   },
  ];

  const container = {
    hidden: { opacity: 0 },
    show:   { opacity: 1, transition: { staggerChildren: 0.07 } },
  };
  const item = {
    hidden: { opacity: 0, y: 18 },
    show:   { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-3 w-full"
    >
      {painLevels.map((p) => (
        <motion.button
          key={p.level}
          variants={item}
          onClick={() => onSelect(p.level)}
          data-testid={`button-pain-${p.level}`}
          className={`
            flex flex-col items-center justify-center p-4 rounded-3xl
            ${p.bg} ${p.activeBg}
            active:scale-95
            transition-all duration-100 focus:outline-none
            shadow-md
          `}
        >
          <span className="text-5xl mb-1.5 drop-shadow-sm">{p.face}</span>
          <span className="font-black text-lg text-white text-center drop-shadow-sm">{p.text}</span>
        </motion.button>
      ))}
    </motion.div>
  );
}
