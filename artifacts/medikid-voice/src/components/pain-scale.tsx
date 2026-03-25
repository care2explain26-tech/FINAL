import { motion } from 'framer-motion';

interface PainScaleProps {
  onSelect: (level: number) => void;
}

export function PainScale({ onSelect }: PainScaleProps) {
  const painLevels = [
    { level: 0, text: "No hurt", emoji: "😃", color: "border-green-400 text-green-700 hover:bg-green-50" },
    { level: 2, text: "A little", emoji: "🙂", color: "border-lime-400 text-lime-700 hover:bg-lime-50" },
    { level: 4, text: "Some", emoji: "😐", color: "border-yellow-400 text-yellow-700 hover:bg-yellow-50" },
    { level: 6, text: "More", emoji: "☹️", color: "border-orange-400 text-orange-700 hover:bg-orange-50" },
    { level: 8, text: "A lot", emoji: "😫", color: "border-red-400 text-red-700 hover:bg-red-50" },
    { level: 10, text: "Worst", emoji: "😭", color: "border-rose-500 text-rose-800 hover:bg-rose-50" },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={container} 
      initial="hidden" 
      animate="show"
      className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full mt-6"
    >
      {painLevels.map((p) => (
        <motion.button 
          key={p.level}
          variants={item}
          onClick={() => onSelect(p.level)}
          className={`
            flex flex-col items-center justify-center p-4 rounded-3xl 
            border-b-[6px] border-x-2 border-t-2 bg-white
            active:border-b-2 active:translate-y-[4px]
            transition-all duration-100 focus:outline-none
            shadow-sm hover:shadow-md
            ${p.color}
          `}
        >
          <span className="text-5xl mb-2 drop-shadow-sm">{p.emoji}</span>
          <span className="font-black text-sm text-center uppercase tracking-wide">
            {p.level} - {p.text}
          </span>
        </motion.button>
      ))}
    </motion.div>
  );
}
