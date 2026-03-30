import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import CharacterSelect from "@/pages/character-select";
import LocationSelect from "@/pages/location-select";
import { Character } from "@/lib/characters";

const queryClient = new QueryClient();

type AppStep = "location" | "character" | "home";

function Router() {
  const [step, setStep] = useState<AppStep>("location");
  const [selectedLocation, setSelectedLocation] = useState<string>("");
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  const handleLocationSelect = (loc: string) => {
    setSelectedLocation(loc);
    setStep("character");
  };

  const handleCharacterSelect = (char: Character) => {
    setSelectedCharacter(char);
    setStep("home");
  };

  const handleChangeBuddy = () => {
    setSelectedCharacter(null);
    setStep("character");
  };

  const slideVariants = {
    enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 100 : -100 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -100 : 100 }),
  };

  const stepIndex: Record<AppStep, number> = { location: 0, character: 1, home: 2 };

  return (
    <AnimatePresence mode="wait" custom={1}>
      {step === "location" && (
        <motion.div
          key="location"
          custom={stepIndex.location}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          <LocationSelect onSelect={handleLocationSelect} />
        </motion.div>
      )}

      {step === "character" && (
        <motion.div
          key="character"
          custom={stepIndex.character}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          <CharacterSelect onSelect={handleCharacterSelect} />
        </motion.div>
      )}

      {step === "home" && selectedCharacter && (
        <motion.div
          key="home"
          custom={stepIndex.home}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          <Switch>
            <Route path="/">
              <Home
                character={selectedCharacter}
                location={selectedLocation}
                onChangeBuddy={handleChangeBuddy}
              />
            </Route>
            <Route component={NotFound} />
          </Switch>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
