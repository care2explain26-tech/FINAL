import { motion } from "framer-motion";
import { ChevronLeft, Users } from "lucide-react";
import { Character, characters } from "@/lib/characters";

interface CharacterSelectProps {
  onSelect: (character: Character) => void;
  onBack: () => void;
  onCaregiver: () => void;
}

export default function CharacterSelect({ onSelect, onBack, onCaregiver }: CharacterSelectProps) {
  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden flex flex-col items-center pt-10 pb-24 px-4">
      <div className="w-full max-w-6xl flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          data-testid="button-back-to-location"
          className="flex items-center gap-1 text-purple-600 font-bold hover:text-purple-800 bg-purple-50 hover:bg-purple-100 px-3 py-2 rounded-full transition-colors text-sm border border-purple-200"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onCaregiver}
          data-testid="button-caregiver-area-character"
          className="flex items-center gap-1.5 text-blue-700 font-bold hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-full transition-colors text-sm border border-blue-200"
        >
          <Users className="w-4 h-4" />
          Caregiver / Clinician
        </button>
      </div>

      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl md:text-6xl font-black text-purple-800 tracking-tight drop-shadow-sm mb-4">
          Pick Your Buddy!
        </h1>
        <p className="text-xl md:text-2xl text-purple-600 font-bold">
          Who will help explain things today?
        </p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 max-w-6xl mx-auto w-full">
        {characters.map((character, index) => (
          <motion.div
            key={character.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1, type: "spring" }}
            whileHover={{ y: -10, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(character)}
            data-testid={`button-character-${character.id}`}
            className={`cursor-pointer rounded-[2rem] border-4 ${character.color} ${character.bgColor} p-6 flex flex-col items-center text-center shadow-xl hover:shadow-2xl transition-shadow`}
          >
            <div className="w-32 h-32 md:w-40 md:h-40 mb-4 rounded-full overflow-hidden bg-white/50 border-4 border-white/50 shadow-inner p-2">
              <img
                src={`${import.meta.env.BASE_URL}${character.image}`}
                alt={character.name}
                className="w-full h-full object-contain drop-shadow-md"
              />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-purple-800 mb-2">
              {character.name}
            </h2>
            <p className="text-purple-600 font-bold text-sm md:text-base">
              {character.tagline}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
