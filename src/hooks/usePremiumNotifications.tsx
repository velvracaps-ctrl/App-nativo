import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BellIcon, TrendUpIcon, AlertIcon, StarIcon } from "@/components/icons";

export const usePremiumNotifications = () => {
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const [hasPermission, setHasPermission] = useState(false);

  const isPremium = subscriptionStatus.subscribed && 
    (subscriptionStatus.tier?.name === 'Premium' || subscriptionStatus.tier?.name === 'Elite');

  useEffect(() => {
    if (!isPremium || !user) return;

    // Verificar se a API de Notificação está disponível
    const isNotificationSupported = 'Notification' in window;
    
    if (!isNotificationSupported) {
      console.log('Browser notifications not supported');
      return;
    }

    // Solicitar permissão para notificações
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        setHasPermission(permission === 'granted');
        if (permission === 'granted') {
          toast.success('Notificações premium ativadas!', {
            description: 'Você receberá alertas de mudanças importantes nas probabilidades',
            icon: <BellIcon className="h-4 w-4" />,
          });
        }
      }).catch(err => {
        console.log('Error requesting notification permission:', err);
      });
    } else if (Notification.permission === 'granted') {
      setHasPermission(true);
    }

    // Subscrever às notificações via Supabase Realtime
    const channel = supabase
      .channel('premium-notifications')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'predictions',
          filter: `is_premium=eq.true`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            showNotification(
              'Nova Predição Premium!',
              'Uma nova análise premium está disponível',
              <StarIcon className="h-4 w-4 text-accent" />
            );
          } else if (payload.eventType === 'UPDATE') {
            const newProb = payload.new.probability;
            const oldProb = payload.old?.probability;
            
            if (Math.abs(newProb - (oldProb || 0)) >= 0.1) {
              showNotification(
                'Mudança Significativa!',
                `Probabilidade alterada de ${((oldProb || 0) * 100).toFixed(1)}% para ${(newProb * 100).toFixed(1)}%`,
                <TrendUpIcon className="h-4 w-4 text-primary" />
              );
            }
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [isPremium, user]);

  const showNotification = (title: string, body: string, icon?: React.ReactNode) => {
    // Toast notification (sempre)
    toast.success(title, {
      description: body,
      icon: icon || <BellIcon className="h-4 w-4" />,
      duration: 5000,
    });

    // Browser notification (se permitido e suportado)
    if (hasPermission && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        new Notification(title, {
          body,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
        });
      } catch (err) {
        console.log('Error showing browser notification:', err);
      }
    }
  };

  const notifyOddsChange = (matchName: string, oldOdds: number, newOdds: number) => {
    const change = ((newOdds - oldOdds) / oldOdds) * 100;
    const changeText = change > 0 ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`;
    
    showNotification(
      `Mudança de Odds: ${matchName}`,
      `Odds alteradas em ${changeText} (${oldOdds.toFixed(2)} → ${newOdds.toFixed(2)})`,
      <AlertIcon className="h-4 w-4 text-accent" />
    );
  };

  const notifyHighConfidencePrediction = (matchName: string, probability: number) => {
    showNotification(
      'Palpite de Alta Confiança!',
      `${matchName}: ${(probability * 100).toFixed(1)}% de probabilidade`,
      <StarIcon className="h-4 w-4 text-accent" />
    );
  };

  return {
    isPremium,
    hasPermission,
    notifyOddsChange,
    notifyHighConfidencePrediction,
  };
};