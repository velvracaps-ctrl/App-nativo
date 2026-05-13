import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface MatchStatistics {
  id: string;
  match_id: string;
  home_wins: number;
  away_wins: number;
  draws: number;
  home_recent_form: string | null;
  away_recent_form: string | null;
  home_goals_scored_avg: number | null;
  home_goals_conceded_avg: number | null;
  away_goals_scored_avg: number | null;
  away_goals_conceded_avg: number | null;
  home_injuries: string[] | null;
  away_injuries: string[] | null;
  home_suspensions: string[] | null;
  away_suspensions: string[] | null;
}

export const useMatchStatistics = (matchId: string) => {
  const [statistics, setStatistics] = useState<MatchStatistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const { data, error } = await supabase
          .from('match_statistics')
          .select('*')
          .eq('match_id', matchId)
          .maybeSingle();

        if (error) throw error;
        setStatistics(data);
      } catch (error) {
        console.error('Error fetching match statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    if (matchId) {
      fetchStatistics();
    }
  }, [matchId]);

  return { statistics, loading };
};
