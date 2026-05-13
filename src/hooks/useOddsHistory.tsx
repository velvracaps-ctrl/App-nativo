import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface OddsHistoryPoint {
  odds: number;
  probability: number;
  recorded_at: string;
}

export const useOddsHistory = (predictionId: string) => {
  const [history, setHistory] = useState<OddsHistoryPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!predictionId) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('odds_history')
          .select('odds, probability, recorded_at')
          .eq('prediction_id', predictionId)
          .order('recorded_at', { ascending: true });

        if (error) throw error;
        setHistory(data || []);
      } catch (error) {
        console.error('Error fetching odds history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [predictionId]);

  return { history, loading };
};
