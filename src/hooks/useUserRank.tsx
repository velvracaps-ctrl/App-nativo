import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { subDays } from 'date-fns';

export const useUserRank = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['user-weekly-rank', userId],
    queryFn: async () => {
      if (!userId) return null;

      // Get posts from last 7 days
      const weekAgo = subDays(new Date(), 7).toISOString();

      const { data, error } = await supabase
        .from('community_posts')
        .select('user_id, validation_status')
        .in('validation_status', ['correct', 'incorrect'])
        .gte('validated_at', weekAgo);

      if (error) {
        console.error('[USER_RANK] Error:', error);
        return null;
      }

      if (!data?.length) return null;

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

      // Convert to sorted array (min 3 predictions)
      const rankings = Array.from(userStats.entries())
        .filter(([_, stats]) => stats.total >= 3)
        .map(([uid, stats]) => ({
          user_id: uid,
          accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
          total: stats.total,
        }))
        .sort((a, b) => {
          if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
          return b.total - a.total;
        });

      // Find user's rank
      const userIndex = rankings.findIndex(r => r.user_id === userId);
      
      if (userIndex === -1) return null;

      return {
        rank: userIndex + 1,
        totalRanked: rankings.length,
        accuracy: rankings[userIndex].accuracy,
        predictions: rankings[userIndex].total,
      };
    },
    enabled: !!userId,
    staleTime: 60000,
  });
};
