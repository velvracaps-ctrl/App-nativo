import { useState, useCallback } from 'react';

export type AnimationType = 'victory' | 'defeat' | null;

interface BattleAnimationState {
  type: AnimationType;
  stakeAmount: number;
}

export const useBattleAnimations = () => {
  const [animation, setAnimation] = useState<BattleAnimationState>({
    type: null,
    stakeAmount: 0
  });

  const triggerVictory = useCallback((stakeAmount: number = 0) => {
    setAnimation({ type: 'victory', stakeAmount });
  }, []);

  const triggerDefeat = useCallback((stakeAmount: number = 0) => {
    setAnimation({ type: 'defeat', stakeAmount });
  }, []);

  const clearAnimation = useCallback(() => {
    setAnimation({ type: null, stakeAmount: 0 });
  }, []);

  return {
    animationType: animation.type,
    stakeAmount: animation.stakeAmount,
    triggerVictory,
    triggerDefeat,
    clearAnimation,
    isAnimating: animation.type !== null
  };
};
