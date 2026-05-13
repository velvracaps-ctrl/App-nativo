import { useEffect, useState, useCallback, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface BattleNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  match_id: string | null;
}

type BattleResultCallback = (type: 'victory' | 'defeat', stakeAmount?: number) => void;

export const useBattleNotifications = (onBattleResult?: BattleResultCallback) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [unreadCount, setUnreadCount] = useState(0);
  const onBattleResultRef = useRef(onBattleResult);

  // Keep ref updated
  useEffect(() => {
    onBattleResultRef.current = onBattleResult;
  }, [onBattleResult]);

  // Fetch battle notifications
  const { data: notifications = [], refetch } = useQuery({
    queryKey: ['battle-notifications', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('user_notifications')
        .select('*')
        .eq('user_id', user.id)
        .in('type', ['battle_accepted', 'battle_won', 'battle_lost', 'battle_challenge'])
        .order('created_at', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      return (data || []) as BattleNotification[];
    },
    enabled: !!user,
  });

  // Count unread notifications
  useEffect(() => {
    const count = notifications.filter(n => !n.is_read).length;
    setUnreadCount(count);
  }, [notifications]);

  // Real-time subscription for new notifications
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('battle-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'user_notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const newNotification = payload.new as BattleNotification;
          
          // Check if it's a battle notification
          if (['battle_accepted', 'battle_won', 'battle_lost', 'battle_challenge'].includes(newNotification.type)) {
            // Show toast notification
            toast({
              title: newNotification.title,
              description: newNotification.message,
              duration: 5000,
            });

            // Trigger animations for battle results
            if (newNotification.type === 'battle_won') {
              // Extract stake amount from message if possible
              const stakeMatch = newNotification.message.match(/(\d+)/);
              const stakeAmount = stakeMatch ? parseInt(stakeMatch[1], 10) : 0;
              onBattleResultRef.current?.('victory', stakeAmount);
            } else if (newNotification.type === 'battle_lost') {
              const stakeMatch = newNotification.message.match(/(\d+)/);
              const stakeAmount = stakeMatch ? parseInt(stakeMatch[1], 10) : 0;
              onBattleResultRef.current?.('defeat', stakeAmount);
            }

            // Invalidate queries to refetch data
            queryClient.invalidateQueries({ queryKey: ['battle-notifications'] });
            queryClient.invalidateQueries({ queryKey: ['battles'] });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast, queryClient]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('user_notifications')
      .update({ is_read: true })
      .eq('id', notificationId)
      .eq('user_id', user.id);

    if (!error) {
      refetch();
    }
  }, [user, refetch]);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    if (!user) return;

    const { error } = await supabase
      .from('user_notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .in('type', ['battle_accepted', 'battle_won', 'battle_lost', 'battle_challenge'])
      .eq('is_read', false);

    if (!error) {
      refetch();
    }
  }, [user, refetch]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    refetch
  };
};
