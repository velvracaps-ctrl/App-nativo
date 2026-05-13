import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { TrophyIcon, TrendUpIcon, BellIcon, UsersIcon, AlertIcon } from '@/components/icons';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'match_starting' | 'probability_change' | 'bet_result' | 'system' | 'new_follower';
  match_id?: string;
  is_read: boolean;
  created_at: string;
}

export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      
      setNotifications(data as Notification[] || []);
      setUnreadCount(data?.filter(n => !n.is_read).length || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('user_notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', user.id);

      if (error) throw error;
      await fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('user_notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) throw error;
      await fetchNotifications();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Realtime subscription para novas notificações
    const channel = supabase
      .channel('user-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'user_notifications',
          filter: `user_id=eq.${user?.id}`,
        },
        (payload) => {
          const newNotification = payload.new as Notification;
          
          const getToastConfig = (type: string) => {
            switch (type) {
              case 'match_starting':
                return { 
                  icon: <BellIcon className="text-primary" size={20} />,
                  className: 'border-l-4 border-l-primary bg-card'
                };
              case 'probability_change':
                return { 
                  icon: <TrendUpIcon className="text-amber-500" size={20} />,
                  className: 'border-l-4 border-l-amber-500 bg-card'
                };
              case 'bet_result':
                return { 
                  icon: <TrophyIcon className="text-green-500" size={20} />,
                  className: 'border-l-4 border-l-green-500 bg-card'
                };
              case 'new_follower':
                return { 
                  icon: <UsersIcon className="text-blue-500" size={20} />,
                  className: 'border-l-4 border-l-blue-500 bg-card'
                };
              case 'system':
              default:
                return { 
                  icon: <AlertIcon className="text-muted-foreground" size={20} />,
                  className: 'border-l-4 border-l-muted bg-card'
                };
            }
          };

          const config = getToastConfig(newNotification.type);
          
          toast(newNotification.title, {
            description: newNotification.message,
            duration: 5000,
            icon: config.icon,
            className: config.className,
          });
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    refresh: fetchNotifications,
  };
};
