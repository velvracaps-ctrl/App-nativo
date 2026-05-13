import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { subDays } from 'date-fns';

export type AccuracyPeriod = 'week' | 'month' | 'all';

interface UserAccuracy {
  user_id: string;
  total_predictions: number;
  correct_predictions: number;
  accuracy_rate: number;
}

export const useUserAccuracy = (limit: number = 20, period: AccuracyPeriod = 'all') => {
  return useQuery({
    queryKey: ['user-accuracy-ranking', limit, period],
    queryFn: async () => {
      // Calculate date filter based on period
      let dateFilter: string | null = null;
      if (period === 'week') {
        dateFilter = subDays(new Date(), 7).toISOString();
      } else if (period === 'month') {
        dateFilter = subDays(new Date(), 30).toISOString();
      }

      // Build query
      let query = supabase
        .from('community_posts')
        .select('user_id, validation_status, validated_at')
        .in('validation_status', ['correct', 'incorrect']);

      // Apply date filter if period is not 'all'
      if (dateFilter) {
        query = query.gte('validated_at', dateFilter);
      }

      const { data, error } = await query;

      if (error) {
        console.error('[ACCURACY] Error fetching posts:', error);
        throw error;
      }

      if (!data?.length) return [];

      // Calculate accuracy per user
      const userStats = new Map<string, { correct: number; total: number }>();

      data.forEach(post => {
        const stats = userStats.get(post.user_id) || { correct: 0, total: 0 };
        stats.total++;
        if (post.validation_status === 'correct') {
          stats.correct++;
        }
        userStats.set(post.user_id, stats);
      });

      // Convert to array and calculate accuracy rate
      const accuracyList: UserAccuracy[] = Array.from(userStats.entries())
        .map(([user_id, stats]) => ({
          user_id,
          total_predictions: stats.total,
          correct_predictions: stats.correct,
          accuracy_rate: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0
        }))
        // Filter users with at least 3 predictions for meaningful ranking
        .filter(u => u.total_predictions >= 3)
        // Sort by accuracy rate, then by total predictions
        .sort((a, b) => {
          if (b.accuracy_rate !== a.accuracy_rate) {
            return b.accuracy_rate - a.accuracy_rate;
          }
          return b.total_predictions - a.total_predictions;
        })
        .slice(0, limit);

      return accuracyList;
    },
    staleTime: 60000, // 1 minute
  });
};
