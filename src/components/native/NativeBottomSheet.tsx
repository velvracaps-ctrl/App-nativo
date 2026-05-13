import { useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import { motion, AnimatePresence, useMotionValue, animate, type PanInfo } from "framer-motion";
import { createPortal } from "react-dom";
import { useHaptics } from "@/hooks/useHaptics";
import { cn } from "@/lib/utils";

/**
 * NativeBottomSheet — Sheet arrastável com snap points reais (estilo Waze).
 *
 * Padrões de uso:
 * - snapPoints em vh (ex.: [15, 50, 92])
 * - Conteúdo principal "atrás" do sheet permanece visível
 * - Backdrop apenas no snap maior
 * - Hápticos automáticos ao trocar de snap
 */

export interface NativeBottomSheetProps {
  open?: boolean;
  snapPoints?: number[]; // em vh, ordenados crescente
  defaultSnap?: number; // índice em snapPoints
  onSnapChange?: (index: number) => void;
  onClose?: () => void;
  dismissible?: boolean; // permite fechar arrastando além do menor snap
  backdropOnLastSnap?: boolean; // backdrop só no maior snap (default true)
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  /** Z-index base. Sheet usa z, backdrop usa z-1. Default 60. */
  zIndex?: number;
}

const SPRING = { type: "spring" as const, stiffness: 320, damping: 32, mass: 0.9 };

export const NativeBottomSheet = ({
  open = true,
  snapPoints = [18, 55, 92],
  defaultSnap = 1,
  onSnapChange,
  onClose,
  dismissible = false,
  backdropOnLastSnap = true,
  title,
  subtitle,
  children,
  className,
  zIndex = 60,
}: NativeBottomSheetProps) => {
  const tap = useHaptics();
  const [snapIndex, setSnapIndex] = useState(defaultSnap);
  const [vh, setVh] = useState(() =>
    typeof window !== "undefined" ? window.innerHeight : 800,
  );
  const y = useMotionValue(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Atualiza vh em resize
  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Converte snap (vh) → translateY (px a partir do bottom)
  // y = 0 significa altura = maior snap. Subimos para snaps menores aumentando y.
  const maxHeight = (snapPoints[snapPoints.length - 1] / 100) * vh;
  const yForSnap = useCallback(
    (idx: number) => {
      const targetHeight = (snapPoints[idx] / 100) * vh;
      return maxHeight - targetHeight;
    },
    [snapPoints, vh, maxHeight],
  );

  // Anima até snap ao montar / mudar snap externo
  useEffect(() => {
    if (!open) return;
    const controls = animate(y, yForSnap(snapIndex), SPRING);
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapIndex, open, vh]);

  const snapTo = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(snapPoints.length - 1, idx));
      if (clamped !== snapIndex) {
        tap("selection");
        setSnapIndex(clamped);
        onSnapChange?.(clamped);
      } else {
        // Re-anima até a posição (caso o usuário tenha arrastado)
        animate(y, yForSnap(clamped), SPRING);
      }
    },
    [snapIndex, snapPoints.length, tap, onSnapChange, y, yForSnap],
  );

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const currentY = y.get();
    const velocity = info.velocity.y;
    // Decide próximo snap baseado em posição + velocidade
    let targetIndex = snapIndex;

    // Velocidade alta → pula direto
    if (Math.abs(velocity) > 600) {
      if (velocity > 0) targetIndex = Math.max(0, snapIndex - 1);
      else targetIndex = Math.min(snapPoints.length - 1, snapIndex + 1);
    } else {
      // Acha o snap mais próximo por posição
      let bestIdx = 0;
      let bestDist = Infinity;
      snapPoints.forEach((_, idx) => {
        const d = Math.abs(yForSnap(idx) - currentY);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      targetIndex = bestIdx;
    }

    // Dismiss: se está no menor snap e arrastou pra baixo com força
    if (
      dismissible &&
      snapIndex === 0 &&
      targetIndex === 0 &&
      currentY > yForSnap(0) + 60 &&
      velocity > 200
    ) {
      onClose?.();
      return;
    }

    snapTo(targetIndex);
  };

  const showBackdrop = backdropOnLastSnap && snapIndex === snapPoints.length - 1;

  if (!open) return null;

  const sheet = (
    <>
      <AnimatePresence>
        {showBackdrop && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => snapTo(snapIndex - 1)}
            className="fixed inset-0 bg-background/40 backdrop-blur-sm"
            style={{ zIndex: zIndex - 1 }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <motion.div
        ref={containerRef}
        role="dialog"
        aria-modal="false"
        aria-label={title ?? "Painel"}
        drag="y"
        dragConstraints={{ top: 0, bottom: maxHeight }}
        dragElastic={{ top: 0.04, bottom: dismissible ? 0.18 : 0.06 }}
        dragMomentum={false}
        onDragStart={() => tap("light")}
        onDragEnd={handleDragEnd}
        style={{ y, height: maxHeight, zIndex }}
        className={cn(
          "fixed left-0 right-0 bottom-0",
          "bg-card text-card-foreground",
          "rounded-t-3xl shadow-2xl border-t border-border/40",
          "flex flex-col touch-none",
          "will-change-transform",
          className,
        )}
      >
        {/* Handle */}
        <button
          type="button"
          onClick={() => snapTo(snapIndex === snapPoints.length - 1 ? 0 : snapIndex + 1)}
          aria-label="Expandir ou recolher"
          className="w-full pt-2.5 pb-1 flex justify-center cursor-grab active:cursor-grabbing focus-visible:outline-none"
        >
          <span className="block h-1 w-9 rounded-full bg-foreground/15" />
        </button>

        {/* Header opcional */}
        {(title || subtitle) && (
          <div className="px-5 pb-2 pt-1 select-none">
            {title && <h3 className="text-lg font-semibold leading-tight">{title}</h3>}
            {subtitle && (
              <p className="text-sm text-muted-foreground leading-snug mt-0.5">{subtitle}</p>
            )}
          </div>
        )}

        {/* Conteúdo scrollável */}
        <div
          ref={contentRef}
          className={cn(
            "flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]",
            // No snap maior, libera touch para scroll interno
            snapIndex === snapPoints.length - 1 ? "touch-auto" : "touch-pan-y",
          )}
        >
          {children}
        </div>
      </motion.div>
    </>
  );

  if (typeof document === "undefined") return null;
  return createPortal(sheet, document.body);
};

export default NativeBottomSheet;