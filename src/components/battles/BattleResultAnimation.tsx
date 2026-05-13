import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { TrophyIcon, FlameIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

// Local icon definitions
const SkullIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="10" r="7" stroke="currentColor" strokeWidth={1.5}/>
    <circle cx="9" cy="9" r="1.5" fill="currentColor"/>
    <circle cx="15" cy="9" r="1.5" fill="currentColor"/>
    <path d="M10 14V17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M14 14V17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M8 17L16 17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M12 17V20" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M9.5 12.5C10.5 13.5 13.5 13.5 14.5 12.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const CrownIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M2 17L4 7L8 11L12 4L16 11L20 7L22 17H2Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"/>
    <path d="M4 20H20" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface BattleResultAnimationProps {
  type: 'victory' | 'defeat';
  show: boolean;
  onComplete?: () => void;
  stakeAmount?: number;
}

const BattleResultAnimation: React.FC<BattleResultAnimationProps> = ({
  type,
  show,
  onComplete,
  stakeAmount = 0
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      
      if (type === 'victory') {
        // Fire confetti for victory
        const duration = 3000;
        const end = Date.now() + duration;

        const colors = ['#FFD700', '#FFA500', '#FF6B00', '#22C55E', '#10B981'];

        const frame = () => {
          confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.7 },
            colors: colors
          });
          confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.7 },
            colors: colors
          });

          if (Date.now() < end) {
            requestAnimationFrame(frame);
          }
        };

        // Initial burst
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: colors
        });

        frame();
      }

      // Auto-hide after animation
      const timer = setTimeout(() => {
        setIsVisible(false);
        onComplete?.();
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [show, type, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      {/* Backdrop */}
      <div 
        className={cn(
          "absolute inset-0 transition-opacity duration-500",
          type === 'victory' 
            ? "bg-gradient-to-b from-green-500/20 to-yellow-500/20" 
            : "bg-gradient-to-b from-red-500/20 to-gray-900/40"
        )}
      />

      {/* Content */}
      <div className="relative flex flex-col items-center animate-scale-in">
        {type === 'victory' ? (
          <>
            {/* Victory Icon */}
            <div className="relative">
              <div className="absolute inset-0 bg-yellow-400/30 rounded-full blur-3xl animate-pulse" />
              <div className="relative bg-gradient-to-br from-yellow-400 to-orange-500 p-8 rounded-full shadow-2xl animate-bounce">
                <TrophyIcon className="text-white drop-shadow-lg" size={64} />
              </div>
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 animate-bounce" style={{ animationDelay: '0.1s' }}>
                <CrownIcon className="text-yellow-400" size={40} />
              </div>
            </div>

            {/* Victory Text */}
            <h1 className="mt-6 text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 animate-pulse">
              VITÓRIA!
            </h1>
            
            {stakeAmount > 0 && (
              <p className="mt-3 text-2xl font-bold text-green-400 flex items-center gap-2">
                <FlameIcon size={24} />
                +{stakeAmount} ganhos!
              </p>
            )}

            {/* Decorative elements */}
            <div className="absolute top-1/2 left-1/4 h-2 w-2 bg-yellow-400 rounded-full animate-ping" />
            <div className="absolute top-1/3 right-1/4 h-3 w-3 bg-orange-400 rounded-full animate-ping" style={{ animationDelay: '0.2s' }} />
            <div className="absolute bottom-1/3 left-1/3 h-2 w-2 bg-green-400 rounded-full animate-ping" style={{ animationDelay: '0.4s' }} />
          </>
        ) : (
          <>
            {/* Defeat Icon */}
            <div className="relative">
              <div className="absolute inset-0 bg-red-500/20 rounded-full blur-3xl" />
              <div className="relative bg-gradient-to-br from-gray-700 to-gray-900 p-8 rounded-full shadow-2xl">
                <SkullIcon className="text-red-500 animate-pulse" size={64} />
              </div>
            </div>

            {/* Defeat Text */}
            <h1 className="mt-6 text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-600 to-gray-500">
              DERROTA
            </h1>
            
            {stakeAmount > 0 && (
              <p className="mt-3 text-2xl font-bold text-red-400">
                -{stakeAmount} perdidos
              </p>
            )}

            <p className="mt-4 text-muted-foreground text-lg">
              Tente novamente na próxima!
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default BattleResultAnimation;
