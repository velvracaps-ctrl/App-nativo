import { useEffect, useRef, useState } from "react";
import { haptic } from "@/lib/native";
import { isMobile } from "@/lib/platform";

interface Options {
  onRefresh: () => Promise<void> | void;
  /** Distância mínima de arrasto para disparar (default 70px) */
  threshold?: number;
  /** Distância máxima do indicador (default 110px) */
  maxPull?: number;
  /** Desabilita o gesto */
  disabled?: boolean;
}

/**
 * Pull-to-refresh universal para qualquer container scrollable.
 * Anexa a `targetRef` (default: window/document.scrollingElement).
 * Retorna { pull, refreshing, bind } — use `bind` no elemento alvo.
 */
export const usePullToRefresh = ({
  onRefresh,
  threshold = 70,
  maxPull = 110,
  disabled = false,
}: Options) => {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const tracking = useRef(false);
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (disabled || !isMobile) return;
    const target = containerRef.current ?? document.scrollingElement ?? document.body;
    if (!target) return;

    const getScrollTop = () =>
      containerRef.current
        ? containerRef.current.scrollTop
        : window.scrollY || document.documentElement.scrollTop;

    const onStart = (e: TouchEvent) => {
      if (refreshing) return;
      if (getScrollTop() > 0) return;
      const t = e.touches[0];
      if (!t) return;
      startY.current = t.clientY;
      tracking.current = true;
    };
    const onMove = (e: TouchEvent) => {
      if (!tracking.current || refreshing) return;
      const t = e.touches[0];
      if (!t) return;
      const dy = t.clientY - startY.current;
      if (dy <= 0) {
        setPull(0);
        return;
      }
      // Resistência: o arrasto vai diminuindo
      const damped = Math.min(maxPull, Math.pow(dy, 0.85));
      setPull(damped);
      if (damped > 6) {
        // bloqueia scroll bounce nativo enquanto puxamos
        if (e.cancelable) e.preventDefault();
      }
    };
    const onEnd = async () => {
      if (!tracking.current) return;
      tracking.current = false;
      const distance = pull;
      if (distance >= threshold && !refreshing) {
        setRefreshing(true);
        haptic("medium");
        try {
          await onRefresh();
        } finally {
          setRefreshing(false);
          setPull(0);
        }
      } else {
        setPull(0);
      }
    };

    const el: any = containerRef.current ?? window;
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [disabled, refreshing, pull, threshold, maxPull, onRefresh]);

  return {
    pull,
    refreshing,
    progress: Math.min(1, pull / threshold),
    bind: (el: HTMLElement | null) => {
      containerRef.current = el;
    },
  };
};