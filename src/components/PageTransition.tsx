import { motion } from "framer-motion";
import { ReactNode, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isIOS, isAndroid, isNative } from "@/lib/platform";
import { haptic } from "@/lib/native";
import { getBackFallback } from "@/lib/backFallback";

interface PageTransitionProps {
  children: ReactNode;
}

// Rotas raiz (acessíveis via bottom nav) — não recebem swipe-back nem slide forte
const ROOT_ROUTES = new Set([
  "/",
  "/index",
  "/news",
  "/dashboard",
  "/community",
  "/profile",
  "/copa-2026",
  "/auth",
  "/forgot-password",
  "/reset-password",
]);

const iosVariants = {
  initial: { opacity: 1, x: "100%" },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0.6, x: "-30%" },
};

const androidVariants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 1.02 },
};

const webVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export const PageTransition = ({ children }: PageTransitionProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const isRoot = ROOT_ROUTES.has(location.pathname);

  // iOS-style edge swipe-back gesture (apenas em telas internas)
  useEffect(() => {
    if (isRoot) return;
    if (!isIOS && !isNative) return;
    const el = containerRef.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let tracking = false;
    let triggered = false;

    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      // edge: 24px da borda esquerda
      if (t.clientX > 24) return;
      startX = t.clientX;
      startY = t.clientY;
      tracking = true;
      triggered = false;
    };
    const onMove = (e: TouchEvent) => {
      if (!tracking || triggered) return;
      const t = e.touches[0];
      if (!t) return;
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      if (dx > 70 && dy < 60) {
        triggered = true;
        tracking = false;
        haptic("light");
        if (window.history.length > 1 && location.key !== "default") {
          navigate(-1);
        } else {
          navigate(getBackFallback(location.pathname));
        }
      }
    };
    const onEnd = () => {
      tracking = false;
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [isRoot, navigate]);

  const variants = isIOS ? iosVariants : isAndroid ? androidVariants : webVariants;
  // Em rotas raiz, usa fade leve (evita slide forte no bottom nav)
  const activeVariants = isRoot ? webVariants : variants;
  const duration = isIOS && !isRoot ? 0.32 : isAndroid && !isRoot ? 0.22 : 0.2;
  const ease = isIOS ? [0.32, 0.72, 0, 1] : "easeInOut";

  return (
    <motion.div
      ref={containerRef}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={activeVariants}
      transition={{
        type: "tween",
        ease: ease as any,
        duration,
      }}
      className="min-h-full will-change-transform"
    >
      {children}
    </motion.div>
  );
};
