import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ACTIVE_STATUSES } from "@/lib/matchStatus";
import { useToolCache } from "@/hooks/useToolCache";

export interface ElitePredictionRow {
  id: string;
  market_name: string;
  market_type: string;
  probability: number;
  odds: number | null;
  confidence_level: string;
  match_id: string;
  home_team: string;
  away_team: string;
  match_date: string;
  league: string;
  status: string;
}

/**
 * Compartilha a mesma estratégia do AdvancedAnalytics:
 * 1) tenta jogos próximos / ao vivo com prob >= 0.55 e odds válidas
 * 2) fallback: predições recentes de alta confiança
 */
export const useElitePredictions = () => {
  const { data: predictions, setData: setPredictions, savedAt, fromCache } =
    useToolCache<ElitePredictionRow[]>("elite-predictions", []);
  const [loading, setLoading] = useState(predictions.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const hasCachedDataRef = useRef(predictions.length > 0);

  useEffect(() => {
    let cancelled = false;

    const mapRows = (rows: any[]): ElitePredictionRow[] =>
      rows.map((p: any) => ({
        id: p.id,
        market_name: p.market_name,
        market_type: p.market_type,
        probability: p.probability,
        odds: p.odds,
        confidence_level: p.confidence_level,
        match_id: p.match_id,
        home_team: p.matches.home_team,
        away_team: p.matches.away_team,
        match_date: p.matches.match_date,
        league: p.matches.league,
        status: p.matches.status,
      }));

    const fetchData = async () => {
      try {
        if (!hasCachedDataRef.current) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const baseSelect = `id, market_name, market_type, probability, odds, confidence_level, match_id,
             matches!inner (home_team, away_team, match_date, league, status)`;

        const candidates = [
          await (supabase
            .from("predictions")
            .select(baseSelect) as any)
            .in("matches.status", ACTIVE_STATUSES)
            .gte("probability", 0.55)
            .not("odds", "is", null)
            .gt("odds", 1)
            .order("probability", { ascending: false })
            .limit(100),
          await (supabase
            .from("predictions")
            .select(baseSelect) as any)
            .gte("probability", 0.6)
            .not("odds", "is", null)
            .gt("odds", 1)
            .order("created_at", { ascending: false })
            .limit(80),
          await (supabase
            .from("predictions")
            .select(baseSelect) as any)
            .not("odds", "is", null)
            .gt("odds", 1)
            .order("created_at", { ascending: false })
            .limit(80),
        ];

        const firstNonEmpty = candidates.find((result: any) => (result.data?.length || 0) > 0);

        if (!cancelled) {
          setPredictions(firstNonEmpty?.data ? mapRows(firstNonEmpty.data) : []);
          hasCachedDataRef.current = true;
        }
      } catch (error) {
        console.error("useElitePredictions error", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  return { predictions, loading, refreshing, savedAt, fromCache };
};
