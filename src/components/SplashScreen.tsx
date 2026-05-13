import { useEffect, useState } from "react";
import tipsterMaxLogo from "@/assets/tipstermax-logo.png";

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadingOut(true), 1600);
    const doneTimer = setTimeout(() => onComplete(), 2100);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background transition-opacity duration-500 px-6 overflow-hidden ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
      aria-hidden={fadingOut}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[260px] h-[260px] sm:w-[360px] sm:h-[360px] md:w-[420px] md:h-[420px] rounded-full bg-primary/10 blur-3xl animate-pulse-glow" />
      </div>

      {/* Logo */}
      <div className="relative flex flex-col items-center gap-4 sm:gap-5 animate-splash-in max-w-full">
        <div className="relative">
          <div className="absolute inset-0 rounded-2xl bg-primary/30 blur-2xl animate-pulse-glow" />
          <img
            src={tipsterMaxLogo}
            alt="TipsterMax"
            className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-2xl object-cover shadow-2xl"
          />
        </div>
        <div className="flex flex-col items-center gap-1.5 sm:gap-2 text-center">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            TipsterMax
          </h1>
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.25em] sm:tracking-[0.3em] text-muted-foreground">
            Premium Sports Intelligence
          </p>
        </div>
      </div>

      {/* Loading dot */}
      <div
        className="absolute flex gap-1.5"
        style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 3rem)" }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-loading-dot" style={{ animationDelay: "0ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-loading-dot" style={{ animationDelay: "150ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-loading-dot" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );
};