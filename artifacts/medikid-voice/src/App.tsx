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
import History from "@/pages/history";
import { Character } from "@/lib/characters";

const queryClient = new QueryClient();

type AppStep = "location" | "character" | "home" | "history";

function Router() {
  const [step, setStep] = useState<AppStep>("location");
  const [prevStep, setPrevStep] = useState<AppStep>("location");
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

  const goToCaregiver = () => {
    setPrevStep(step);
    setStep("history");
  };

  const slideVariants = {
    enter: { opacity: 0, x: 80 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -80 },
  };

  return (
    <AnimatePresence mode="wait">
      {step === "location" && (
        <motion.div key="location" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="min-h-screen">
          <LocationSelect onSelect={handleLocationSelect} onCaregiver={goToCaregiver} />
        </motion.div>
      )}

      {step === "character" && (
        <motion.div key="character" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="min-h-screen">
          <CharacterSelect
            onSelect={handleCharacterSelect}
            onBack={() => setStep("location")}
            onCaregiver={goToCaregiver}
          />
        </motion.div>
      )}

      {step === "home" && selectedCharacter && (
        <motion.div key="home" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="min-h-screen">
          <Switch>
            <Route path="/">
              <Home
                character={selectedCharacter}
                location={selectedLocation}
                onChangeBuddy={handleChangeBuddy}
                onHistory={goToCaregiver}
              />
            </Route>
            <Route component={NotFound} />
          </Switch>
        </motion.div>
      )}

      {step === "history" && (
        <motion.div key="history" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="min-h-screen">
          <History onBack={() => setStep(prevStep)} />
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
