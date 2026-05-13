import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient, useQuery, useMutation } from '@tanstack/react-query';

interface Follower {
  id: string;
  follower_id: string;
  tipster_id: string;
  created_at: string;
}

export const useFollowers = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch users I'm following
  const { data: following = [], isLoading: loadingFollowing } = useQuery({
    queryKey: ['following', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('tipster_followers')
        .select('tipster_id')
        .eq('follower_id', user.id);

      if (error) {
        console.error('[FOLLOWERS] Error fetching following:', error);
        return [];
      }
      return data?.map(f => f.tipster_id) || [];
    },
    enabled: !!user,
    staleTime: 30000,
  });

  // Fetch my followers
  const { data: followers = [], isLoading: loadingFollowers } = useQuery({
    queryKey: ['followers', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('tipster_followers')
        .select('follower_id')
        .eq('tipster_id', user.id);

      if (error) {
        console.error('[FOLLOWERS] Error fetching followers:', error);
        return [];
      }
      return data?.map(f => f.follower_id) || [];
    },
    enabled: !!user,
    staleTime: 30000,
  });

  // Follow user mutation
  const followMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      if (!user) throw new Error('Não autenticado');
      if (targetUserId === user.id) throw new Error('Você não pode seguir a si mesmo');

      const { error } = await supabase
        .from('tipster_followers')
        .insert({
          follower_id: user.id,
          tipster_id: targetUserId
        });

      if (error) throw error;
      return targetUserId;
    },
    onSuccess: (targetUserId) => {
      queryClient.invalidateQueries({ queryKey: ['following', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['following-posts'] });
      toast({
        title: "Seguindo!",
        description: "Você começou a seguir este usuário."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Unfollow user mutation
  const unfollowMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      if (!user) throw new Error('Não autenticado');

      const { error } = await supabase
        .from('tipster_followers')
        .delete()
        .eq('follower_id', user.id)
        .eq('tipster_id', targetUserId);

      if (error) throw error;
      return targetUserId;
    },
    onSuccess: (targetUserId) => {
      queryClient.invalidateQueries({ queryKey: ['following', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['following-posts'] });
      toast({
        title: "Deixou de seguir",
        description: "Você deixou de seguir este usuário."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const isFollowing = (userId: string): boolean => {
    return following.includes(userId);
  };

  const toggleFollow = (userId: string) => {
    if (isFollowing(userId)) {
      unfollowMutation.mutate(userId);
    } else {
      followMutation.mutate(userId);
    }
  };

  return {
    following,
    followers,
    loadingFollowing,
    loadingFollowers,
    isFollowing,
    toggleFollow,
    followUser: followMutation.mutate,
    unfollowUser: unfollowMutation.mutate,
    isToggling: followMutation.isPending || unfollowMutation.isPending,
    followingCount: following.length,
    followersCount: followers.length
  };
};
