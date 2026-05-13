import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { FlameIcon } from "@/components/icons";

interface EventBasedUpdatesProps {
  matchId: string;
  onEventDetected?: (event: string) => void;
}

export const useEventBasedUpdates = ({ matchId, onEventDetected }: EventBasedUpdatesProps) => {
  const previousStateRef = useRef<any>(null);

  useEffect(() => {
    if (!matchId) return;

    // Subscrever às mudanças em tempo real do jogo
    const channel = supabase
      .channel(`match-events-${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'matches',
          filter: `id=eq.${matchId}`
        },
        (payload) => {
          const newMatch = payload.new as any;
          const oldMatch = previousStateRef.current || payload.old;

          // Detectar eventos importantes
          const events = detectEvents(oldMatch, newMatch);
          
          if (events.length > 0) {
            events.forEach(event => {
              // Notificar sobre o evento
              toast.success(event.title, {
                description: event.description,
                icon: <FlameIcon className="h-4 w-4" />,
                duration: 6000,
              });

              // Callback externo se fornecido
              if (onEventDetected) {
                onEventDetected(event.type);
              }
            });

            // Trigger de atualização de predições se evento crítico
            if (events.some(e => e.critical)) {
              triggerPredictionUpdate(matchId);
            }
          }

          // Atualizar referência
          previousStateRef.current = newMatch;
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [matchId, onEventDetected]);
};

// Detectar eventos importantes comparando estados
function detectEvents(oldMatch: any, newMatch: any) {
  if (!oldMatch || !newMatch) return [];

  const events: Array<{ type: string; title: string; description: string; critical: boolean }> = [];

  // Gol marcado
  const oldGoalsHome = oldMatch.goals_home?.length || 0;
  const newGoalsHome = newMatch.goals_home?.length || 0;
  const oldGoalsAway = oldMatch.goals_away?.length || 0;
  const newGoalsAway = newMatch.goals_away?.length || 0;

  if (newGoalsHome > oldGoalsHome) {
    const lastGoal = newMatch.goals_home[newMatch.goals_home.length - 1];
    events.push({
      type: 'GOAL_HOME',
      title: `⚽ Gol! ${newMatch.home_team}`,
      description: `${lastGoal.player} - ${lastGoal.time}'`,
      critical: true
    });
  }

  if (newGoalsAway > oldGoalsAway) {
    const lastGoal = newMatch.goals_away[newMatch.goals_away.length - 1];
    events.push({
      type: 'GOAL_AWAY',
      title: `⚽ Gol! ${newMatch.away_team}`,
      description: `${lastGoal.player} - ${lastGoal.time}'`,
      critical: true
    });
  }

  // Cartão vermelho
  const oldRedCardsHome = oldMatch.cards_home?.filter((c: any) => c.type === 'red').length || 0;
  const newRedCardsHome = newMatch.cards_home?.filter((c: any) => c.type === 'red').length || 0;
  const oldRedCardsAway = oldMatch.cards_away?.filter((c: any) => c.type === 'red').length || 0;
  const newRedCardsAway = newMatch.cards_away?.filter((c: any) => c.type === 'red').length || 0;

  if (newRedCardsHome > oldRedCardsHome) {
    events.push({
      type: 'RED_CARD_HOME',
      title: `🟥 Cartão Vermelho - ${newMatch.home_team}`,
      description: 'Jogo mudou completamente!',
      critical: true
    });
  }

  if (newRedCardsAway > oldRedCardsAway) {
    events.push({
      type: 'RED_CARD_AWAY',
      title: `🟥 Cartão Vermelho - ${newMatch.away_team}`,
      description: 'Jogo mudou completamente!',
      critical: true
    });
  }

  // Mudança de período (fim do 1º tempo, etc)
  if (oldMatch.period !== newMatch.period) {
    events.push({
      type: 'PERIOD_CHANGE',
      title: `📊 Mudança de Período`,
      description: `Agora: ${newMatch.period}`,
      critical: false
    });
  }

  // Minutos importantes (45', 60', 75', 90')
  const importantMinutes = [45, 60, 75, 90];
  if (importantMinutes.includes(newMatch.elapsed) && oldMatch.elapsed !== newMatch.elapsed) {
    events.push({
      type: 'IMPORTANT_MINUTE',
      title: `⏱️ ${newMatch.elapsed}' de jogo`,
      description: 'Momento crucial da partida',
      critical: false
    });
  }

  // Múltiplos cartões amarelos (pressão)
  const oldYellowCardsHome = oldMatch.cards_home?.filter((c: any) => c.type === 'yellow').length || 0;
  const newYellowCardsHome = newMatch.cards_home?.filter((c: any) => c.type === 'yellow').length || 0;
  const oldYellowCardsAway = oldMatch.cards_away?.filter((c: any) => c.type === 'yellow').length || 0;
  const newYellowCardsAway = newMatch.cards_away?.filter((c: any) => c.type === 'yellow').length || 0;

  if (newYellowCardsHome - oldYellowCardsHome >= 2) {
    events.push({
      type: 'MULTIPLE_YELLOWS_HOME',
      title: `🟨 Pressão aumentando`,
      description: `${newMatch.home_team} com múltiplos cartões`,
      critical: false
    });
  }

  if (newYellowCardsAway - oldYellowCardsAway >= 2) {
    events.push({
      type: 'MULTIPLE_YELLOWS_AWAY',
      title: `🟨 Pressão aumentando`,
      description: `${newMatch.away_team} com múltiplos cartões`,
      critical: false
    });
  }

  return events;
}

// Validar predições ao vivo e regenerar se acertou
async function triggerPredictionUpdate(matchId: string) {
  try {
    console.log(`[EVENT-UPDATE] Validando predições ao vivo para ${matchId}...`);
    
    // Primeiro: validar predições atuais
    const { data, error } = await supabase.functions.invoke('validate-live-predictions', {
      body: { matchId }
    });

    if (error) {
      console.error('[EVENT-UPDATE] Erro na validação:', error);
      return;
    }

    console.log('[EVENT-UPDATE] Resultado:', data);

    // Se houver hits, já foi regenerado automaticamente
    if (data?.hits > 0) {
      console.log(`[EVENT-UPDATE] ${data.hits} palpites acertados! Novas predições geradas.`);
      
      // Toast opcional para notificar o usuário
      const { toast } = await import("sonner");
      toast.success("🎯 Palpites Acertados!", {
        description: `${data.hits} análises corretas. Atualizando predições...`,
        duration: 5000,
      });
    }
  } catch (error) {
    console.error('[EVENT-UPDATE] Erro:', error);
  }
}