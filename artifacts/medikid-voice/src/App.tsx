import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import CharacterSelect from "@/pages/character-select";
import { Character } from "@/lib/characters";

// The app is purely frontend, but keeping the provider prevents 
// existing template components from breaking.
const queryClient = new QueryClient();

function Router() {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  return (
    <AnimatePresence mode="wait">
      {selectedCharacter === null ? (
        <motion.div
          key="character-select"
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          <CharacterSelect onSelect={setSelectedCharacter} />
        </motion.div>
      ) : (
        <motion.div
          key="home"
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          <Switch>
            <Route path="/">
              <Home 
                character={selectedCharacter} 
                onChangeBuddy={() => setSelectedCharacter(null)} 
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
