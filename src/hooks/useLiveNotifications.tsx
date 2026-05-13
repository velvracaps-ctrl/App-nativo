import { useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { FlameIcon, AlertIcon, ClockIcon, BellIcon } from "@/components/icons";

// Goal icon inline
const GoalIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

interface LiveEvent {
  type: string;
  title: string;
  description: string;
  critical: boolean;
  matchId: string;
  teamName?: string;
}

// Verificar se notificações do navegador são suportadas
const isBrowserNotificationsSupported = (): boolean => {
  return typeof window !== 'undefined' && 'Notification' in window;
};

// Solicitar permissão para notificações
const requestNotificationPermission = async (): Promise<boolean> => {
  if (!isBrowserNotificationsSupported()) return false;
  
  try {
    const NotificationAPI = window.Notification;
    if (NotificationAPI.permission === 'granted') return true;
    if (NotificationAPI.permission === 'denied') return false;
    
    const permission = await NotificationAPI.requestPermission();
    return permission === 'granted';
  } catch (error) {
    console.log('[NOTIFICATIONS] Permission request failed:', error);
    return false;
  }
};

// Enviar notificação nativa do navegador
const sendBrowserNotification = (title: string, body: string, icon?: string) => {
  if (!isBrowserNotificationsSupported()) return;
  
  try {
    const NotificationAPI = window.Notification;
    if (NotificationAPI.permission !== 'granted') return;
    
    const notification = new NotificationAPI(title, {
      body,
      icon: icon || '/favicon.ico',
      tag: `live-event-${Date.now()}`,
      requireInteraction: false,
      silent: false
    });

    // Auto-fechar após 5 segundos
    setTimeout(() => notification.close(), 5000);
  } catch (error) {
    console.log('[NOTIFICATIONS] Browser notification not available');
  }
};

// Tocar som de notificação
const playNotificationSound = (type: 'goal' | 'card' | 'default') => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'goal') {
      // Som de gol - acordes alegres
      oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
      oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
      oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.4);
    } else if (type === 'card') {
      // Som de alerta
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } else {
      // Som padrão
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.15);
    }
  } catch (error) {
    console.log('[NOTIFICATIONS] Sound not available');
  }
};

export const useLiveNotifications = () => {
  const previousMatchStatesRef = useRef<Map<string, any>>(new Map());
  const notificationPermissionRef = useRef<boolean>(false);

  // Solicitar permissão ao inicializar
  useEffect(() => {
    requestNotificationPermission().then(granted => {
      notificationPermissionRef.current = granted;
      if (granted) {
        console.log('[NOTIFICATIONS] Browser notifications enabled');
      }
    });
  }, []);

  const showEventNotification = useCallback((event: LiveEvent) => {
    // Toast com animação especial para gols
    if (event.type.includes('GOAL')) {
      toast.success(event.title, {
        description: event.description,
        icon: <GoalIcon size={20} className="text-green-500 animate-bounce" />,
        duration: 8000,
        className: 'goal-notification animate-pulse border-green-500 bg-green-500/10',
      });
      playNotificationSound('goal');
      sendBrowserNotification(`⚽ ${event.title}`, event.description);
    } else if (event.type.includes('RED_CARD')) {
      toast.error(event.title, {
        description: event.description,
        icon: <AlertIcon size={20} className="text-red-500" />,
        duration: 6000,
        className: 'border-red-500 bg-red-500/10',
      });
      playNotificationSound('card');
      sendBrowserNotification(`🟥 ${event.title}`, event.description);
    } else if (event.type.includes('YELLOW')) {
      toast.warning(event.title, {
        description: event.description,
        icon: <AlertIcon size={20} className="text-yellow-500" />,
        duration: 4000,
      });
    } else if (event.type === 'PERIOD_CHANGE') {
      toast.info(event.title, {
        description: event.description,
        icon: <ClockIcon size={20} />,
        duration: 4000,
      });
    } else if (event.type === 'IMPORTANT_MINUTE') {
      toast(event.title, {
        description: event.description,
        icon: <FlameIcon size={20} className="text-orange-500" />,
        duration: 3000,
      });
    } else {
      toast(event.title, {
        description: event.description,
        icon: <BellIcon size={20} />,
        duration: 4000,
      });
      playNotificationSound('default');
    }
  }, []);

  const detectEvents = useCallback((matchId: string, oldMatch: any, newMatch: any): LiveEvent[] => {
    if (!oldMatch || !newMatch) return [];
    
    const events: LiveEvent[] = [];

    // Detectar gols - home
    const oldGoalsHome = Array.isArray(oldMatch.goals_home) ? oldMatch.goals_home.length : 0;
    const newGoalsHome = Array.isArray(newMatch.goals_home) ? newMatch.goals_home.length : 0;
    
    if (newGoalsHome > oldGoalsHome) {
      const lastGoal = newMatch.goals_home[newMatch.goals_home.length - 1];
      events.push({
        type: 'GOAL_HOME',
        title: `⚽ GOOOOL! ${newMatch.home_team}`,
        description: `${lastGoal?.player || 'Gol marcado'} ${lastGoal?.minute ? `- ${lastGoal.minute}'` : ''}`,
        critical: true,
        matchId,
        teamName: newMatch.home_team
      });
    }

    // Detectar gols - away
    const oldGoalsAway = Array.isArray(oldMatch.goals_away) ? oldMatch.goals_away.length : 0;
    const newGoalsAway = Array.isArray(newMatch.goals_away) ? newMatch.goals_away.length : 0;
    
    if (newGoalsAway > oldGoalsAway) {
      const lastGoal = newMatch.goals_away[newMatch.goals_away.length - 1];
      events.push({
        type: 'GOAL_AWAY',
        title: `⚽ GOOOOL! ${newMatch.away_team}`,
        description: `${lastGoal?.player || 'Gol marcado'} ${lastGoal?.minute ? `- ${lastGoal.minute}'` : ''}`,
        critical: true,
        matchId,
        teamName: newMatch.away_team
      });
    }

    // Detectar mudança de placar (fallback se goals array não mudar)
    const oldTotalScore = (oldMatch.home_score || 0) + (oldMatch.away_score || 0);
    const newTotalScore = (newMatch.home_score || 0) + (newMatch.away_score || 0);
    
    if (newTotalScore > oldTotalScore && events.length === 0) {
      if ((newMatch.home_score || 0) > (oldMatch.home_score || 0)) {
        events.push({
          type: 'GOAL_HOME',
          title: `⚽ GOOOOL! ${newMatch.home_team}`,
          description: `Placar: ${newMatch.home_score} x ${newMatch.away_score}`,
          critical: true,
          matchId,
          teamName: newMatch.home_team
        });
      } else {
        events.push({
          type: 'GOAL_AWAY',
          title: `⚽ GOOOOL! ${newMatch.away_team}`,
          description: `Placar: ${newMatch.home_score} x ${newMatch.away_score}`,
          critical: true,
          matchId,
          teamName: newMatch.away_team
        });
      }
    }

    // Detectar cartões vermelhos
    const checkRedCards = (cards: any[]) => cards?.filter((c: any) => 
      c.card === 'Red Card' || c.type === 'red' || c.color === 'red'
    ).length || 0;
    
    const oldRedHome = checkRedCards(oldMatch.cards_home);
    const newRedHome = checkRedCards(newMatch.cards_home);
    const oldRedAway = checkRedCards(oldMatch.cards_away);
    const newRedAway = checkRedCards(newMatch.cards_away);

    if (newRedHome > oldRedHome) {
      const lastCard = newMatch.cards_home?.find((c: any) => 
        c.card === 'Red Card' || c.type === 'red'
      );
      events.push({
        type: 'RED_CARD_HOME',
        title: `🟥 EXPULSÃO! ${newMatch.home_team}`,
        description: lastCard?.player ? `${lastCard.player} expulso!` : 'Jogador expulso - jogo mudou!',
        critical: true,
        matchId,
        teamName: newMatch.home_team
      });
    }

    if (newRedAway > oldRedAway) {
      const lastCard = newMatch.cards_away?.find((c: any) => 
        c.card === 'Red Card' || c.type === 'red'
      );
      events.push({
        type: 'RED_CARD_AWAY',
        title: `🟥 EXPULSÃO! ${newMatch.away_team}`,
        description: lastCard?.player ? `${lastCard.player} expulso!` : 'Jogador expulso - jogo mudou!',
        critical: true,
        matchId,
        teamName: newMatch.away_team
      });
    }

    // Detectar mudança de período
    if (oldMatch.period !== newMatch.period && newMatch.period) {
      let periodMessage = newMatch.period;
      if (newMatch.period === 'HT' || newMatch.period === 'Intervalo') {
        periodMessage = 'Intervalo';
      } else if (newMatch.period === '2H' || newMatch.period === '2nd Half') {
        periodMessage = '2º Tempo iniciado';
      } else if (newMatch.period === 'FT' || newMatch.period === 'Match Finished') {
        periodMessage = 'Partida Encerrada';
      }
      
      events.push({
        type: 'PERIOD_CHANGE',
        title: `📊 ${newMatch.home_team} vs ${newMatch.away_team}`,
        description: periodMessage,
        critical: false,
        matchId
      });
    }

    // Minutos importantes
    const importantMinutes = [45, 60, 75, 90];
    if (importantMinutes.includes(newMatch.elapsed) && oldMatch.elapsed !== newMatch.elapsed) {
      events.push({
        type: 'IMPORTANT_MINUTE',
        title: `⏱️ ${newMatch.elapsed}' - Momento Crucial`,
        description: `${newMatch.home_team} ${newMatch.home_score || 0} x ${newMatch.away_score || 0} ${newMatch.away_team}`,
        critical: false,
        matchId
      });
    }

    return events;
  }, []);

  // Subscrever a TODOS os jogos ao vivo
  useEffect(() => {
    console.log('[LIVE-NOTIFICATIONS] Iniciando monitoramento global de jogos ao vivo...');

    const channel = supabase
      .channel('global-live-matches-notifications')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'matches',
        },
        (payload) => {
          const newMatch = payload.new as any;
          
          // Só processar jogos ao vivo
          if (newMatch.status !== 'live') return;

          const matchId = newMatch.id;
          const oldMatch = previousMatchStatesRef.current.get(matchId) || payload.old;
          
          // Detectar eventos
          const events = detectEvents(matchId, oldMatch, newMatch);
          
          if (events.length > 0) {
            console.log('[LIVE-NOTIFICATIONS] Eventos detectados:', events);
            events.forEach(event => {
              showEventNotification(event);
            });
          }

          // Salvar estado atual
          previousMatchStatesRef.current.set(matchId, newMatch);
        }
      )
      .subscribe((status) => {
        console.log('[LIVE-NOTIFICATIONS] Subscription status:', status);
      });

    return () => {
      console.log('[LIVE-NOTIFICATIONS] Removendo subscrição...');
      supabase.removeChannel(channel);
    };
  }, [detectEvents, showEventNotification]);

  return {
    requestPermission: requestNotificationPermission,
    isSupported: isBrowserNotificationsSupported()
  };
};