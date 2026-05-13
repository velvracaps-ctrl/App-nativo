import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type WorldCupTheme = "dark" | "light";

interface WorldCupModeContextType {
  isWorldCupMode: boolean;
  isTraveler: boolean;
  toggleWorldCupMode: () => void;
  enableWorldCupMode: () => void;
  disableWorldCupMode: () => void;
  setTravelerProfile: (isTraveler: boolean) => void;
  wcTheme: WorldCupTheme;
  setWcTheme: (theme: WorldCupTheme) => void;
  toggleWcTheme: () => void;
}

const WorldCupModeContext = createContext<WorldCupModeContextType | undefined>(undefined);

const STORAGE_KEY = "tipstermax-worldcup-mode";
const TRAVELER_KEY = "tipstermax-worldcup-traveler";
const THEME_KEY = "tipstermax-worldcup-theme";

export const WorldCupModeProvider = ({ children }: { children: ReactNode }) => {
  const [isWorldCupMode, setIsWorldCupMode] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored === "true";
    }
    return false;
  });

  const [isTraveler, setIsTraveler] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(TRAVELER_KEY);
      return stored === "true";
    }
    return false;
  });

  const [wcTheme, setWcThemeState] = useState<WorldCupTheme>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === "light" || stored === "dark") return stored;
    }
    return "dark";
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(isWorldCupMode));
    if (isWorldCupMode) {
      document.documentElement.classList.add("worldcup-mode");
    } else {
      document.documentElement.classList.remove("worldcup-mode");
      document.documentElement.classList.remove("worldcup-light");
    }
  }, [isWorldCupMode]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, wcTheme);
    if (isWorldCupMode && wcTheme === "light") {
      document.documentElement.classList.add("worldcup-light");
    } else {
      document.documentElement.classList.remove("worldcup-light");
    }
  }, [wcTheme, isWorldCupMode]);

  const toggleWorldCupMode = () => setIsWorldCupMode((prev) => !prev);
  const enableWorldCupMode = () => setIsWorldCupMode(true);
  const disableWorldCupMode = () => setIsWorldCupMode(false);
  const setTravelerProfile = (value: boolean) => {
    setIsTraveler(value);
    localStorage.setItem(TRAVELER_KEY, String(value));
  };
  const setWcTheme = (theme: WorldCupTheme) => setWcThemeState(theme);
  const toggleWcTheme = () =>
    setWcThemeState((prev) => (prev === "dark" ? "light" : "dark"));

  return (
    <WorldCupModeContext.Provider
      value={{
        isWorldCupMode,
        isTraveler,
        toggleWorldCupMode,
        enableWorldCupMode,
        disableWorldCupMode,
        setTravelerProfile,
        wcTheme,
        setWcTheme,
        toggleWcTheme,
      }}
    >
      {children}
    </WorldCupModeContext.Provider>
  );
};

export const useWorldCupMode = () => {
  const context = useContext(WorldCupModeContext);
  if (context === undefined) {
    throw new Error("useWorldCupMode must be used within a WorldCupModeProvider");
  }
  return context;
};
