import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export const useStreak = () => {
  const { user } = useAuth();
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setStreak(0);
      setLoading(false);
      return;
    }

    const calculateStreak = async () => {
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Buscar simulações dos últimos 30 dias
        const { data: bets, error } = await supabase
          .from("virtual_bets")
          .select("created_at")
          .eq("user_id", user.id)
          .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (!bets || bets.length === 0) {
          setStreak(0);
          return;
        }

        // Calcular sequência de dias consecutivos
        let currentStreak = 0;
        let checkDate = new Date(today);
        
        const betDates = new Set(
          bets.map(bet => {
            const date = new Date(bet.created_at);
            date.setHours(0, 0, 0, 0);
            return date.getTime();
          })
        );

        // Verificar se apostou hoje
        if (betDates.has(checkDate.getTime())) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          // Se não apostou hoje, verificar se apostou ontem
          checkDate.setDate(checkDate.getDate() - 1);
          if (!betDates.has(checkDate.getTime())) {
            setStreak(0);
            return;
          }
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        }

        // Contar dias consecutivos anteriores
        while (betDates.has(checkDate.getTime()) && currentStreak < 30) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        }

        setStreak(currentStreak);
      } catch (error) {
        console.error("Error calculating streak:", error);
        setStreak(0);
      } finally {
        setLoading(false);
      }
    };

    calculateStreak();
  }, [user]);

  return { streak, loading };
};
