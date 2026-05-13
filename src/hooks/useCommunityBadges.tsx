import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { getBadgeImage } from '@/utils/badgeImages';

interface CommunityStats {
  totalPredictions: number;
  correctPredictions: number;
  accuracyRate: number;
  totalLikesReceived: number;
  totalCommentsReceived: number;
}

export const useCommunityBadges = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const fetchUserCommunityStats = useCallback(async (userId: string): Promise<CommunityStats> => {
    // Fetch validated predictions
    const { data: posts, error: postsError } = await supabase
      .from('community_posts')
      .select('validation_status, likes_count, comments_count')
      .eq('user_id', userId)
      .in('validation_status', ['correct', 'incorrect']);

    if (postsError) {
      console.error('[COMMUNITY_BADGES] Error fetching posts:', postsError);
      return { totalPredictions: 0, correctPredictions: 0, accuracyRate: 0, totalLikesReceived: 0, totalCommentsReceived: 0 };
    }

    const totalPredictions = posts?.length || 0;
    const correctPredictions = posts?.filter(p => p.validation_status === 'correct').length || 0;
    const accuracyRate = totalPredictions > 0 ? (correctPredictions / totalPredictions) * 100 : 0;
    const totalLikesReceived = posts?.reduce((sum, p) => sum + (p.likes_count || 0), 0) || 0;
    const totalCommentsReceived = posts?.reduce((sum, p) => sum + (p.comments_count || 0), 0) || 0;

    return { totalPredictions, correctPredictions, accuracyRate, totalLikesReceived, totalCommentsReceived };
  }, []);

  const checkAndAwardCommunityBadges = useCallback(async (userId?: string) => {
    const targetUserId = userId || user?.id;
    if (!targetUserId) return [];

    try {
      // Fetch user stats
      const stats = await fetchUserCommunityStats(targetUserId);

      // Fetch all community badges
      const { data: allBadges, error: badgesError } = await supabase
        .from('badges')
        .select('*')
        .like('requirement_type', 'community_%');

      if (badgesError) throw badgesError;

      // Fetch user's current badges
      const { data: userBadges, error: userBadgesError } = await supabase
        .from('user_badges')
        .select('badge_id')
        .eq('user_id', targetUserId);

      if (userBadgesError) throw userBadgesError;

      const earnedBadgeIds = new Set(userBadges?.map(b => b.badge_id) || []);
      const newBadgesAwarded: string[] = [];

      for (const badge of allBadges || []) {
        if (earnedBadgeIds.has(badge.id)) continue;

        let shouldAward = false;

        switch (badge.requirement_type) {
          case 'community_predictions':
            shouldAward = stats.totalPredictions >= badge.requirement_value;
            break;
          case 'community_accuracy_60':
            shouldAward = stats.totalPredictions >= badge.requirement_value && stats.accuracyRate >= 60;
            break;
          case 'community_accuracy_70':
            shouldAward = stats.totalPredictions >= badge.requirement_value && stats.accuracyRate >= 70;
            break;
          case 'community_accuracy_80':
            shouldAward = stats.totalPredictions >= badge.requirement_value && stats.accuracyRate >= 80;
            break;
          case 'community_likes_received':
            shouldAward = stats.totalLikesReceived >= badge.requirement_value;
            break;
          case 'community_comments_received':
            shouldAward = stats.totalCommentsReceived >= badge.requirement_value;
            break;
        }

        if (shouldAward) {
          const { error: insertError } = await supabase
            .from('user_badges')
            .insert({ user_id: targetUserId, badge_id: badge.id });

          if (!insertError) {
            newBadgesAwarded.push(badge.name);
            
            // Show toast if awarding to current user
            if (targetUserId === user?.id) {
              toast({
                title: `🏆 Nova conquista: ${badge.icon} ${badge.name}`,
                description: badge.description,
              });
            }
          }
        }
      }

      if (newBadgesAwarded.length > 0) {
        queryClient.invalidateQueries({ queryKey: ['user-badges'] });
        queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      }

      return newBadgesAwarded;
    } catch (error) {
      console.error('[COMMUNITY_BADGES] Error checking badges:', error);
      return [];
    }
  }, [user, fetchUserCommunityStats, toast, queryClient]);

  return {
    checkAndAwardCommunityBadges,
    fetchUserCommunityStats,
  };
};
