import { motion } from "framer-motion";
import { Home, BookOpen, Stethoscope, Users } from "lucide-react";

interface LocationSelectProps {
  onSelect: (location: string) => void;
  onCaregiver: () => void;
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
    id: "clinic",
    label: "Clinic",
    desc: "Doctor's clinic",
    Icon: Stethoscope,
    bg: "bg-purple-100",
    border: "border-purple-400",
    iconColor: "text-purple-500",
    illustrationBg: "bg-purple-200",
  },
];

export default function LocationSelect({ onSelect, onCaregiver }: LocationSelectProps) {
  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden flex flex-col items-center pt-10 pb-24 px-4">
      <div className="w-full max-w-2xl flex justify-end mb-2">
        <button
          onClick={onCaregiver}
          data-testid="button-caregiver-area"
          className="flex items-center gap-1.5 text-blue-700 font-bold hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-full transition-colors text-sm border border-blue-200"
        >
          <Users className="w-4 h-4" />
          Caregiver / Clinician
        </button>
      </div>
      <motion.div
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl md:text-5xl font-black text-purple-800 tracking-tight drop-shadow-sm mb-2">
          Care2Explain
        </h1>
        <p className="text-lg md:text-xl text-purple-500 font-bold mb-6">
          Where are you today?
        </p>
        <p className="text-base md:text-lg text-purple-600 font-semibold">
          Tap the picture that shows where you are!
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-2xl mx-auto w-full">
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
