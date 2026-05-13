import { useState, useEffect } from "react";
import { useAuth } from "./useAuth";
import { useSubscription } from "./useSubscription";
import { supabase } from "@/integrations/supabase/client";

interface DailyLimits {
  matchesViewed: number;
  predictionsAccessed: number;
  virtualBets: number;
}

const FREE_LIMITS = {
  matchesViewed: 10,
  predictionsAccessed: 20,
  virtualBets: 5,
};

export const useDailyLimits = () => {
  const { user } = useAuth();
  const { subscriptionStatus, isAdmin } = useSubscription();
  const [limits, setLimits] = useState<DailyLimits>({
    matchesViewed: 0,
    predictionsAccessed: 0,
    virtualBets: 0,
  });
  const [hasRoleAccess, setHasRoleAccess] = useState(false);

  // Verificar roles diretas no banco
  useEffect(() => {
    const checkRoles = async () => {
      if (!user) {
        setHasRoleAccess(false);
        return;
      }

      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      if (data) {
        const roles = data.map(r => r.role);
        setHasRoleAccess(roles.includes('admin') || roles.includes('elite') || roles.includes('premium'));
      }
    };

    checkRoles();
  }, [user]);

  const isPremiumUser = isAdmin || hasRoleAccess || (subscriptionStatus.subscribed && 
    (subscriptionStatus.tier?.name === 'Premium' || subscriptionStatus.tier?.name === 'Elite'));

  // Carregar limites do localStorage
  useEffect(() => {
    if (!user || isPremiumUser) return;

    const today = new Date().toDateString();
    const storedData = localStorage.getItem('dailyLimits');
    
    if (storedData) {
      const { date, limits: storedLimits } = JSON.parse(storedData);
      
      // Se for um novo dia, resetar os limites
      if (date !== today) {
        const newLimits = {
          matchesViewed: 0,
          predictionsAccessed: 0,
          virtualBets: 0,
        };
        setLimits(newLimits);
        localStorage.setItem('dailyLimits', JSON.stringify({ date: today, limits: newLimits }));
      } else {
        setLimits(storedLimits);
      }
    } else {
      const newLimits = {
        matchesViewed: 0,
        predictionsAccessed: 0,
        virtualBets: 0,
      };
      setLimits(newLimits);
      localStorage.setItem('dailyLimits', JSON.stringify({ date: today, limits: newLimits }));
    }
  }, [user, isPremiumUser]);

  const incrementLimit = (type: keyof DailyLimits) => {
    if (isPremiumUser) return true; // Sem limites para premium

    const today = new Date().toDateString();
    const newLimits = {
      ...limits,
      [type]: limits[type] + 1,
    };

    setLimits(newLimits);
    localStorage.setItem('dailyLimits', JSON.stringify({ date: today, limits: newLimits }));
    
    return true;
  };

  const canAccess = (type: keyof DailyLimits): boolean => {
    if (isPremiumUser) return true; // Sem limites para premium
    
    return limits[type] < FREE_LIMITS[type];
  };

  const getRemaining = (type: keyof DailyLimits): number => {
    if (isPremiumUser) return Infinity;
    
    return Math.max(0, FREE_LIMITS[type] - limits[type]);
  };

  return {
    limits,
    freeLimits: FREE_LIMITS,
    incrementLimit,
    canAccess,
    getRemaining,
    isPremiumUser,
  };
};
