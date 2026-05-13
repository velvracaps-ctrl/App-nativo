import { useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useRealtimeAdmin = (onDataChange?: () => void) => {
  const queryClient = useQueryClient();

  const handleChange = useCallback(() => {
    onDataChange?.();
  }, [onDataChange]);

  useEffect(() => {
    console.log('[REALTIME-ADMIN] Iniciando subscrições admin em tempo real...');

    // Canal para mudanças em profiles (novos usuários)
    const profilesChannel = supabase
      .channel('admin-profiles-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'profiles',
        },
        (payload) => {
          console.log('[REALTIME-ADMIN] New user:', payload.new);
          
          queryClient.invalidateQueries({ queryKey: ['admin-metrics'] });
          queryClient.invalidateQueries({ queryKey: ['admin-users'] });
          handleChange();
          
          toast.info('👤 Novo usuário registrado!', {
            duration: 3000,
          });
        }
      )
      .subscribe();

    // Canal para mudanças em user_roles (upgrades)
    const rolesChannel = supabase
      .channel('admin-roles-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_roles',
        },
        (payload) => {
          console.log('[REALTIME-ADMIN] Role change:', payload);
          
          queryClient.invalidateQueries({ queryKey: ['admin-metrics'] });
          queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
          handleChange();
          
          if (payload.eventType === 'INSERT') {
            const role = (payload.new as any).role;
            if (role === 'premium' || role === 'elite') {
              toast.success(`💰 Nova assinatura ${role.toUpperCase()}!`, {
                duration: 4000,
              });
            }
          }
        }
      )
      .subscribe();

    // Canal para mudanças em matches
    const matchesChannel = supabase
      .channel('admin-matches-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'matches',
        },
        (payload) => {
          console.log('[REALTIME-ADMIN] Match update:', payload.eventType);
          
          queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
          queryClient.invalidateQueries({ queryKey: ['admin-metrics'] });
          handleChange();
        }
      )
      .subscribe();

    // Canal para mudanças em predictions
    const predictionsChannel = supabase
      .channel('admin-predictions-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'predictions',
        },
        (payload) => {
          console.log('[REALTIME-ADMIN] Prediction update:', payload.eventType);
          
          queryClient.invalidateQueries({ queryKey: ['admin-predictions'] });
          queryClient.invalidateQueries({ queryKey: ['admin-metrics'] });
          handleChange();
        }
      )
      .subscribe();

    // Canal para mudanças em prediction_results
    const resultsChannel = supabase
      .channel('admin-results-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'prediction_results',
        },
        (payload) => {
          console.log('[REALTIME-ADMIN] Result update:', payload.eventType);
          
          queryClient.invalidateQueries({ queryKey: ['admin-accuracy'] });
          queryClient.invalidateQueries({ queryKey: ['admin-validation'] });
          handleChange();
        }
      )
      .subscribe();

    // Canal para mudanças em virtual_bets
    const betsChannel = supabase
      .channel('admin-bets-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'virtual_bets',
        },
        (payload) => {
          console.log('[REALTIME-ADMIN] Bet update:', payload.eventType);
          
          queryClient.invalidateQueries({ queryKey: ['admin-bets'] });
          queryClient.invalidateQueries({ queryKey: ['admin-metrics'] });
          handleChange();
        }
      )
      .subscribe();

    // Canal para mudanças em accuracy_metrics
    const accuracyChannel = supabase
      .channel('admin-accuracy-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'accuracy_metrics',
        },
        (payload) => {
          console.log('[REALTIME-ADMIN] Accuracy update:', payload);
          
          queryClient.invalidateQueries({ queryKey: ['admin-accuracy'] });
          queryClient.invalidateQueries({ queryKey: ['accuracy-metrics'] });
          handleChange();
        }
      )
      .subscribe();

    return () => {
      console.log('[REALTIME-ADMIN] Removendo subscrições admin...');
      supabase.removeChannel(profilesChannel);
      supabase.removeChannel(rolesChannel);
      supabase.removeChannel(matchesChannel);
      supabase.removeChannel(predictionsChannel);
      supabase.removeChannel(resultsChannel);
      supabase.removeChannel(betsChannel);
      supabase.removeChannel(accuracyChannel);
    };
  }, [queryClient, handleChange]);
};
