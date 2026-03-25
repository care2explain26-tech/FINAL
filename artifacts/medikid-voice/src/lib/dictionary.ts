export type TranslationEntry = {
  id: string;
  keywords: string[];
  icon: string;
  text: string;
  isPainScale?: boolean;
};

export const dictionary: TranslationEntry[] = [
  {
    id: "blood-test",
    keywords: ["blood test", "blood draw", "needle", "syringe", "bloodwork"],
    icon: "💉🩸",
    text: "Arm poke! A tiny pinch, then a super cool bandage!"
  },
  {
    id: "mri",
    keywords: ["mri", "mri scan", "magnet"],
    icon: "🧲🏥",
    text: "Big magnet camera! You lie still like a statue, it's just really noisy!"
  },
  {
    id: "xray",
    keywords: ["x-ray", "xray", "x ray", "bones"],
    icon: "📸🦴",
    text: "Bone picture! Don't move, quick flash, and we see inside!"
  },
  {
    id: "shot",
    keywords: ["injection", "shot", "vaccine", "poke"],
    icon: "💉🦸",
    text: "Superhero pinch! Nurse cleans your skin, fast poke, and all done!"
  },
  {
    id: "surgery",
    keywords: ["surgery", "operation"],
    icon: "🏥😴",
    text: "You take a magic sleep, the doctor fixes you up, and you wake up feeling better!"
  },
  {
    id: "cast",
    keywords: ["cast", "broken arm", "broken leg", "fracture"],
    icon: "🦴🪄",
    text: "Magic sleeve! Keeps your bone cozy and safe while it heals!"
  },
  {
    id: "stitches",
    keywords: ["stitches", "sutures", "cut"],
    icon: "🧵✨",
    text: "Tiny, gentle threads that hug your skin together so it can heal!"
  },
  {
    id: "anesthesia",
    keywords: ["anesthesia", "medicine sleep", "going to sleep"],
    icon: "😴💊",
    text: "Special sleep medicine so you feel absolutely nothing while doctors work!"
  },
  {
    id: "iv",
    keywords: ["iv", "iv drip", "drip", "fluids"],
    icon: "💧🧃",
    text: "Medicine water going through a tiny soft straw right into your arm!"
  },
  {
    id: "ultrasound",
    keywords: ["ultrasound", "scan", "jelly", "sonogram"],
    icon: "📡🧴",
    text: "Squishy, wiggly jelly on your tummy, then a magic wand takes pictures!"
  },
  {
    id: "pain",
    keywords: ["ouch", "pain", "hurt", "hurts", "sore", "ache", "owie"],
    icon: "🤕",
    text: "Oh no! Can you show me how much it hurts on these faces?",
    isPainScale: true
  }
];
