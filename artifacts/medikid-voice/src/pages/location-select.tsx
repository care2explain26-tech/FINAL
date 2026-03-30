import { motion } from "framer-motion";
import { Home, BookOpen, Trees, Stethoscope, Building2, Star } from "lucide-react";

interface LocationSelectProps {
  onSelect: (location: string) => void;
  onHistory: () => void;
}

const locations = [
  {
    id: "home",
    label: "Home",
    desc: "At my house",
    Icon: Home,
    bg: "bg-orange-100",
    border: "border-orange-400",
    iconColor: "text-orange-500",
    illustrationBg: "bg-orange-200",
  },
  {
    id: "school",
    label: "School",
    desc: "At school",
    Icon: BookOpen,
    bg: "bg-blue-100",
    border: "border-blue-400",
    iconColor: "text-blue-500",
    illustrationBg: "bg-blue-200",
  },
  {
    id: "park",
    label: "Park",
    desc: "At the park",
    Icon: Trees,
    bg: "bg-green-100",
    border: "border-green-400",
    iconColor: "text-green-600",
    illustrationBg: "bg-green-200",
  },
  {
    id: "clinic",
    label: "Clinic",
    desc: "Doctor's clinic",
    Icon: Stethoscope,
    bg: "bg-purple-100",
    border: "border-purple-400",
    iconColor: "text-purple-500",
    illustrationBg: "bg-purple-200",
  },
  {
    id: "hospital",
    label: "Hospital",
    desc: "At the hospital",
    Icon: Building2,
    bg: "bg-pink-100",
    border: "border-pink-400",
    iconColor: "text-pink-500",
    illustrationBg: "bg-pink-200",
  },
  {
    id: "playground",
    label: "Playground",
    desc: "At the playground",
    Icon: Star,
    bg: "bg-yellow-100",
    border: "border-yellow-400",
    iconColor: "text-yellow-600",
    illustrationBg: "bg-yellow-200",
  },
];

export default function LocationSelect({ onSelect, onHistory }: LocationSelectProps) {
  return (
    <div className="min-h-screen bg-kids-app font-sans overflow-x-hidden flex flex-col items-center pt-10 pb-24 px-4">
      <div className="w-full max-w-2xl flex justify-end mb-2">
        <button
          onClick={onHistory}
          className="flex items-center gap-1.5 text-purple-600 font-bold hover:text-purple-800 bg-white/70 hover:bg-white px-3 py-2 rounded-full transition-colors text-sm border border-purple-200"
        >
          Chat History
        </button>
      </div>
      <motion.div
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl md:text-5xl font-black text-purple-800 tracking-tight drop-shadow-sm mb-3">
          Where are you today?
        </h1>
        <p className="text-xl md:text-2xl text-purple-600 font-bold">
          Tap the place you are right now!
        </p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-5 max-w-2xl mx-auto w-full">
        {locations.map((loc, index) => {
          const { Icon } = loc;
          return (
            <motion.button
              key={loc.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.08, type: "spring" }}
              whileHover={{ y: -8, scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(loc.label)}
              data-testid={`button-location-${loc.id}`}
              className={`cursor-pointer rounded-[2rem] border-4 ${loc.border} ${loc.bg} p-5 flex flex-col items-center text-center shadow-xl hover:shadow-2xl transition-shadow focus:outline-none`}
            >
              <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full ${loc.illustrationBg} flex items-center justify-center mb-3 shadow-inner`}>
                <Icon className={`w-10 h-10 md:w-12 md:h-12 ${loc.iconColor}`} strokeWidth={1.8} />
              </div>
              <span className="text-2xl md:text-3xl font-black text-purple-800 mb-1">
                {loc.label}
              </span>
              <span className="text-purple-600 font-semibold text-sm md:text-base">
                {loc.desc}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
