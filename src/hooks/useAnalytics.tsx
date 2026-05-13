import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface AnalyticsData {
  totalBets: number;
  winRate: number;
  totalProfit: number;
  roi: number;
  bestMarket: { name: string; winRate: number } | null;
  bestLeague: { name: string; winRate: number } | null;
  weeklyPerformance: { day: string; profit: number }[];
  marketBreakdown: { market: string; bets: number; winRate: number }[];
}

export const useAnalytics = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user) return;

      try {
        // Buscar todas as simulações do usuário
        const { data: bets, error } = await supabase
          .from("virtual_bets")
          .select(`
            *,
            matches (
              league,
              match_date
            )
          `)
          .eq("user_id", user.id);

        if (error) throw error;

        if (!bets || bets.length === 0) {
          setAnalytics({
            totalBets: 0,
            winRate: 0,
            totalProfit: 0,
            roi: 0,
            bestMarket: null,
            bestLeague: null,
            weeklyPerformance: [],
            marketBreakdown: [],
          });
          setLoading(false);
          return;
        }

        // Calcular métricas
        const totalBets = bets.length;
        const wonBets = bets.filter((b) => b.result === "won").length;
        const winRate = (wonBets / totalBets) * 100;
        const totalProfit = bets.reduce(
          (sum, b) => sum + (Number(b.profit_loss) || 0),
          0
        );
        const totalInvested = bets.reduce(
          (sum, b) => sum + Number(b.bet_amount),
          0
        );
        const roi = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;

        // Melhor mercado
        const marketStats = new Map<
          string,
          { total: number; won: number }
        >();
        bets.forEach((bet) => {
          const current = marketStats.get(bet.market_type) || {
            total: 0,
            won: 0,
          };
          marketStats.set(bet.market_type, {
            total: current.total + 1,
            won: current.won + (bet.result === "won" ? 1 : 0),
          });
        });

        let bestMarket: { name: string; winRate: number } | null = null;
        let bestMarketRate = 0;
        marketStats.forEach((stats, market) => {
          const rate = (stats.won / stats.total) * 100;
          if (rate > bestMarketRate && stats.total >= 3) {
            bestMarketRate = rate;
            bestMarket = { name: market, winRate: rate };
          }
        });

        // Melhor liga
        const leagueStats = new Map<string, { total: number; won: number }>();
        bets.forEach((bet) => {
          const league = (bet.matches as any)?.league || "Unknown";
          const current = leagueStats.get(league) || { total: 0, won: 0 };
          leagueStats.set(league, {
            total: current.total + 1,
            won: current.won + (bet.result === "won" ? 1 : 0),
          });
        });

        let bestLeague: { name: string; winRate: number } | null = null;
        let bestLeagueRate = 0;
        leagueStats.forEach((stats, league) => {
          const rate = (stats.won / stats.total) * 100;
          if (rate > bestLeagueRate && stats.total >= 3) {
            bestLeagueRate = rate;
            bestLeague = { name: league, winRate: rate };
          }
        });

        // Performance semanal
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          return date.toISOString().split("T")[0];
        });

        const weeklyPerformance = last7Days.map((date) => {
          const dayBets = bets.filter((b) => {
            const betDate = new Date(b.created_at).toISOString().split("T")[0];
            return betDate === date;
          });
          const profit = dayBets.reduce(
            (sum, b) => sum + (Number(b.profit_loss) || 0),
            0
          );
          const dayName = new Date(date).toLocaleDateString("pt-BR", {
            weekday: "short",
          });
          return { day: dayName, profit };
        });

        // Breakdown por mercado
        const marketBreakdown = Array.from(marketStats.entries()).map(
          ([market, stats]) => ({
            market,
            bets: stats.total,
            winRate: (stats.won / stats.total) * 100,
          })
        );

        setAnalytics({
          totalBets,
          winRate,
          totalProfit,
          roi,
          bestMarket,
          bestLeague,
          weeklyPerformance,
          marketBreakdown,
        });
      } catch (error) {
        console.error("[ANALYTICS] Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [user]);

  return { analytics, loading };
};
