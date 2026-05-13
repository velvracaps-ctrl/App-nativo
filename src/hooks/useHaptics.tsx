import { useCallback } from "react";
import { haptic, type HapticIntensity } from "@/lib/native";

/**
 * Hook utilitário para feedback háptico em qualquer componente.
 * No web/iOS Safari vira no-op silencioso.
 *
 * @example
 * const tap = useHaptics();
 * <button onClick={() => { tap("light"); doStuff(); }}>...</button>
 */
export const useHaptics = () => {
  return useCallback((intensity: HapticIntensity = "light") => {
    void haptic(intensity);
  }, []);
};
