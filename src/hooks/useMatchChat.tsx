import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface ChatMessage {
  id: string;
  match_id: string;
  user_id: string;
  message: string;
  created_at: string;
}

export const useMatchChat = (matchId: string | null) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch initial messages
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['match-chat', matchId],
    queryFn: async () => {
      if (!matchId) return [];

      const { data, error } = await supabase
        .from('match_chat_messages')
        .select('*')
        .eq('match_id', matchId)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) {
        console.error('[CHAT] Error fetching messages:', error);
        throw error;
      }
      return data || [];
    },
    enabled: !!matchId,
    staleTime: 10000,
  });

  // Real-time subscription
  useEffect(() => {
    if (!matchId) return;

    console.log('[CHAT] Setting up realtime subscription for match:', matchId);

    const channel = supabase
      .channel(`match-chat-${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'match_chat_messages',
          filter: `match_id=eq.${matchId}`
        },
        (payload) => {
          console.log('[CHAT] New message received:', payload);
          queryClient.setQueryData(['match-chat', matchId], (old: ChatMessage[] = []) => {
            // Avoid duplicates
            if (old.some(m => m.id === payload.new.id)) return old;
            return [...old, payload.new as ChatMessage];
          });
        }
      )
      .subscribe((status) => {
        console.log('[CHAT] Subscription status:', status);
      });

    return () => {
      console.log('[CHAT] Cleaning up subscription');
      supabase.removeChannel(channel);
    };
  }, [matchId, queryClient]);

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!user || !matchId) throw new Error('Não autenticado ou partida não selecionada');

      const { data, error } = await supabase
        .from('match_chat_messages')
        .insert({
          match_id: matchId,
          user_id: user.id,
          message: message.trim()
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao enviar",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const sendMessage = useCallback((message: string) => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message);
  }, [sendMessageMutation]);

  return {
    messages,
    isLoading,
    sendMessage,
    isSending: sendMessageMutation.isPending
  };
};
