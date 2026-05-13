import { useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Reaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}

interface ReactionCount {
  emoji: string;
  count: number;
  hasReacted: boolean;
}

export const AVAILABLE_EMOJIS = ['👍', '❤️', '😂', '🔥', '⚽', '🎯', '💪', '👏'];

export const useChatReactions = (messageIds: string[]) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch reactions for messages
  const { data: reactions = [] } = useQuery({
    queryKey: ['chat-reactions', messageIds],
    queryFn: async () => {
      if (messageIds.length === 0) return [];

      const { data, error } = await supabase
        .from('chat_message_reactions')
        .select('*')
        .in('message_id', messageIds);

      if (error) throw error;
      return data as Reaction[];
    },
    enabled: messageIds.length > 0,
    staleTime: 5000,
  });

  // Real-time subscription for reactions
  useEffect(() => {
    if (messageIds.length === 0) return;

    const channel = supabase
      .channel(`chat-reactions-${messageIds[0]}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_message_reactions',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newReaction = payload.new as Reaction;
            if (messageIds.includes(newReaction.message_id)) {
              queryClient.setQueryData(['chat-reactions', messageIds], (old: Reaction[] = []) => {
                if (old.some(r => r.id === newReaction.id)) return old;
                return [...old, newReaction];
              });
            }
          } else if (payload.eventType === 'DELETE') {
            const deletedId = payload.old.id;
            queryClient.setQueryData(['chat-reactions', messageIds], (old: Reaction[] = []) => {
              return old.filter(r => r.id !== deletedId);
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [messageIds, queryClient]);

  // Add reaction mutation
  const addReactionMutation = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('chat_message_reactions')
        .insert({
          message_id: messageId,
          user_id: user.id,
          emoji
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['chat-reactions', messageIds], (old: Reaction[] = []) => {
        return [...old, data];
      });
    }
  });

  // Remove reaction mutation
  const removeReactionMutation = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('chat_message_reactions')
        .delete()
        .eq('message_id', messageId)
        .eq('user_id', user.id)
        .eq('emoji', emoji);

      if (error) throw error;
      return { messageId, emoji };
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['chat-reactions', messageIds], (old: Reaction[] = []) => {
        return old.filter(r => 
          !(r.message_id === data.messageId && r.user_id === user?.id && r.emoji === data.emoji)
        );
      });
    }
  });

  // Get reactions for a specific message
  const getReactionsForMessage = useCallback((messageId: string): ReactionCount[] => {
    const messageReactions = reactions.filter(r => r.message_id === messageId);
    
    const emojiCounts = messageReactions.reduce((acc, r) => {
      if (!acc[r.emoji]) {
        acc[r.emoji] = { count: 0, users: [] };
      }
      acc[r.emoji].count++;
      acc[r.emoji].users.push(r.user_id);
      return acc;
    }, {} as Record<string, { count: number; users: string[] }>);

    return Object.entries(emojiCounts).map(([emoji, data]) => ({
      emoji,
      count: data.count,
      hasReacted: data.users.includes(user?.id || '')
    }));
  }, [reactions, user?.id]);

  // Toggle reaction (add if not exists, remove if exists)
  const toggleReaction = useCallback(async (messageId: string, emoji: string) => {
    if (!user) return;

    const existingReaction = reactions.find(
      r => r.message_id === messageId && r.user_id === user.id && r.emoji === emoji
    );

    if (existingReaction) {
      await removeReactionMutation.mutateAsync({ messageId, emoji });
    } else {
      await addReactionMutation.mutateAsync({ messageId, emoji });
    }
  }, [user, reactions, addReactionMutation, removeReactionMutation]);

  return {
    reactions,
    getReactionsForMessage,
    toggleReaction,
    isLoading: addReactionMutation.isPending || removeReactionMutation.isPending
  };
};