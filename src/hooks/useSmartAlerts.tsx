import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AlertConfig {
  oddsChangeThreshold?: number; // % de mudança nas odds
  probabilityChangeThreshold?: number; // % de mudança na probabilidade
  matchStartingSoon?: number; // minutos antes do jogo
  highValueBets?: boolean; // alertar sobre apostas com ROI alto
}

export const useSmartAlerts = (config: AlertConfig = {}) => {
  const { user } = useAuth();
  
  const {
    oddsChangeThreshold = 10,
    probabilityChangeThreshold = 5,
    matchStartingSoon = 30,
    highValueBets = true,
  } = config;

  useEffect(() => {
    if (!user) return;

    // Monitor de mudanças em predições (odds/probabilidade)
    const predictionsChannel = supabase
      .channel("predictions-alerts")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "predictions",
        },
        async (payload) => {
          const oldPred = payload.old as any;
          const newPred = payload.new as any;

          // Calcular mudanças
          const oddsChange = oldPred.odds && newPred.odds
            ? ((newPred.odds - oldPred.odds) / oldPred.odds) * 100
            : 0;
          
          const probChange = oldPred.probability && newPred.probability
            ? ((newPred.probability - oldPred.probability) / oldPred.probability) * 100
            : 0;

          // Alertar se mudança significativa
          if (Math.abs(oddsChange) >= oddsChangeThreshold) {
            // Buscar info do jogo
            const { data: match } = await supabase
              .from("matches")
              .select("home_team, away_team")
              .eq("id", newPred.match_id)
              .single();

            if (match) {
              toast.info("📊 Odds Mudaram!", {
                description: `${match.home_team} vs ${match.away_team} - ${newPred.market_name}: ${oddsChange > 0 ? "+" : ""}${oddsChange.toFixed(1)}%`,
                duration: 6000,
              });
            }
          }

          if (Math.abs(probChange) >= probabilityChangeThreshold) {
            const { data: match } = await supabase
              .from("matches")
              .select("home_team, away_team")
              .eq("id", newPred.match_id)
              .single();

            if (match) {
              toast.warning("📈 Probabilidade Alterada!", {
                description: `${match.home_team} vs ${match.away_team} - ${newPred.market_name}: ${probChange > 0 ? "+" : ""}${probChange.toFixed(1)}%`,
                duration: 6000,
              });
            }
          }
        }
      )
      .subscribe();

    // Monitor de jogos começando em breve
    const checkUpcomingMatches = async () => {
      const now = new Date();
      const soon = new Date(now.getTime() + matchStartingSoon * 60000);

      const { data: matches } = await supabase
        .from("matches")
        .select("*")
        .eq("status", "upcoming")
        .gte("match_date", now.toISOString())
        .lte("match_date", soon.toISOString());

      matches?.forEach((match) => {
        toast.success("⏰ Jogo Começando!", {
          description: `${match.home_team} vs ${match.away_team} em ${matchStartingSoon} minutos`,
          duration: 8000,
        });
      });
    };

    // Checar a cada 2 minutos
    const interval = setInterval(checkUpcomingMatches, 2 * 60000);
    checkUpcomingMatches(); // Checar imediatamente

    return () => {
      supabase.removeChannel(predictionsChannel);
      clearInterval(interval);
    };
  }, [user, oddsChangeThreshold, probabilityChangeThreshold, matchStartingSoon]);

  return null;
};
