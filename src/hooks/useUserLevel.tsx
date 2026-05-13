import { useState, useEffect } from "react";
import { useAuth } from "./useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const XP_PER_LEVEL = 1000;

const XP_REWARDS = {
  BET_PLACED: 10,
  BET_WON: 50,
  DAILY_LOGIN: 25,
  PREDICTION_VIEWED: 5,
  SHARE: 20,
  REFERRAL: 100,
};

export const useUserLevel = () => {
  const { user } = useAuth();
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    const fetchUserXP = async () => {
      if (!user) return;

      // Calcular XP baseado em atividades
      const { data: bets } = await supabase
        .from('virtual_bets')
        .select('result')
        .eq('user_id', user.id);

      if (bets) {
        let totalXP = 0;
        totalXP += bets.length * XP_REWARDS.BET_PLACED;
        totalXP += bets.filter(b => b.result === 'won').length * XP_REWARDS.BET_WON;
        
        setXp(totalXP);
        setLevel(Math.floor(totalXP / XP_PER_LEVEL) + 1);
      }
    };

    fetchUserXP();
  }, [user]);

  const addXP = (amount: number, reason: string) => {
    const newXP = xp + amount;
    const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;
    
    setXp(newXP);
    
    if (newLevel > level) {
      setLevel(newLevel);
      toast({
        title: "🎉 Level Up!",
        description: `Você alcançou o nível ${newLevel}!`,
      });
    } else {
      toast({
        description: `+${amount} XP • ${reason}`,
      });
    }
  };

  return {
    xp,
    level,
    addXP,
    XP_REWARDS,
  };
};
