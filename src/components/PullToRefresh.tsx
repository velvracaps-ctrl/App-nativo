import { useState, useRef, TouchEvent, ReactNode, useEffect } from "react";
import { RefreshIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: ReactNode;
  threshold?: number;
}

export const PullToRefresh = ({ 
  onRefresh, 
  children, 
  threshold = 80 
}: PullToRefreshProps) => {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startY = useRef(0);
  const reachedThreshold = useRef(false);
  const tap = useHaptics();

  const handleTouchStart = (e: TouchEvent) => {
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY;
      reachedThreshold.current = false;
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (window.scrollY === 0 && startY.current > 0) {
      const currentY = e.touches[0].clientY;
      const distance = currentY - startY.current;
      
      if (distance > 0 && distance < threshold * 1.5) {
        setPullDistance(distance);
        // Vibra UMA vez quando cruza o threshold (feedback "pode soltar")
        if (distance >= threshold && !reachedThreshold.current) {
          reachedThreshold.current = true;
          tap("medium");
        } else if (distance < threshold && reachedThreshold.current) {
          reachedThreshold.current = false;
        }
      }
    }
  };

  const handleTouchEnd = async () => {
    if (pullDistance >= threshold && !isRefreshing) {
      setIsRefreshing(true);
      tap("success");
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    }
    setPullDistance(0);
    startY.current = 0;
    reachedThreshold.current = false;
  };

  const progress = Math.min((pullDistance / threshold) * 100, 100);

  return (
    <div
      className="relative"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull indicator */}
      <div
        className={cn(
          "absolute left-0 right-0 top-0 flex items-center justify-center transition-all duration-200",
          pullDistance > 0 || isRefreshing ? "opacity-100" : "opacity-0"
        )}
        style={{
          height: `${Math.min(pullDistance, threshold)}px`,
          transform: `translateY(-${threshold - Math.min(pullDistance, threshold)}px)`,
        }}
      >
        <div className="flex flex-col items-center gap-1">
<RefreshIcon
            size={24}
            className={cn(
              "text-primary transition-transform",
              isRefreshing && "animate-spin",
              pullDistance >= threshold && "scale-110"
            )}
          />
          <span className="text-xs text-muted-foreground">
            {isRefreshing
              ? "Atualizando..."
              : pullDistance >= threshold
              ? "Solte para atualizar"
              : "Puxe para atualizar"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div
        className="transition-transform duration-200"
        style={{
          transform: `translateY(${isRefreshing ? threshold : Math.min(pullDistance, threshold)}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
