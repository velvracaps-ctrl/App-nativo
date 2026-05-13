import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SparkleIcon, ChartBarsIcon, TrendUpIcon, CloseIcon } from "@/components/icons";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface ValueMessage {
  Icon: React.FC<{ size?: number; className?: string }>;
  message: string;
  subtext?: string;
}

/**
 * PremiumValueFeedback - Periodic, informative value reminders
 * Shows what Premium users are getting, reinforcing subscription value
 */
export const PremiumValueFeedback = () => {
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const [currentMessage, setCurrentMessage] = useState<ValueMessage | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const generateValueMessage = useCallback(async (): Promise<ValueMessage | null> => {
    if (!user) return null;

    // Get today's available premium predictions
    const today = new Date().toISOString().split('T')[0];
    const { count: premiumToday } = await supabase
      .from('predictions')
      .select('id', { count: 'exact', head: true })
      .eq('is_premium', true)
      .gte('created_at', today);

    // Get user's notification count (proxy for alerts received)
    const { count: alertsCount } = await supabase
      .from('user_notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    // Get live matches count
    const { count: liveCount } = await supabase
      .from('matches')
      .select('id', { count: 'exact', head: true })
      .in('status', ['LIVE', '1H', '2H', 'HT']);

    const messages: ValueMessage[] = [];

    if (premiumToday && premiumToday > 0) {
      messages.push({
        Icon: SparkleIcon,
        message: `${premiumToday} análises Premium disponíveis hoje`,
        subtext: "Acesso completo liberado"
      });
    }

    if (alertsCount && alertsCount > 0) {
      messages.push({
        Icon: ChartBarsIcon,
        message: `${alertsCount} alertas recebidos esta semana`,
        subtext: "Você está sempre informado"
      });
    }

    if (liveCount && liveCount > 0) {
      messages.push({
        Icon: TrendUpIcon,
        message: `${liveCount} jogos ao vivo com análise completa`,
        subtext: "Dados em tempo real"
      });
    }

    // Default message if no specific data
    if (messages.length === 0) {
      messages.push({
        Icon: SparkleIcon,
        message: "Acesso Premium ativo",
        subtext: "Todas as análises disponíveis"
      });
    }

    // Return random message
    return messages[Math.floor(Math.random() * messages.length)];
  }, [user]);

  useEffect(() => {
    if (!subscriptionStatus.subscribed || dismissed) return;

    // Show first message after 30 seconds
    const initialDelay = setTimeout(async () => {
      const message = await generateValueMessage();
      setCurrentMessage(message);
    }, 30000);

    // Then refresh every 5 minutes
    const interval = setInterval(async () => {
      const message = await generateValueMessage();
      setCurrentMessage(message);
    }, 5 * 60 * 1000);

    return () => {
      clearTimeout(initialDelay);
      clearInterval(interval);
    };
  }, [subscriptionStatus.subscribed, dismissed, generateValueMessage]);

  // Auto-hide after 8 seconds
  useEffect(() => {
    if (!currentMessage) return;
    const timer = setTimeout(() => setCurrentMessage(null), 8000);
    return () => clearTimeout(timer);
  }, [currentMessage]);

  if (!subscriptionStatus.subscribed || !currentMessage) return null;

  const { Icon } = currentMessage;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-20 left-2 right-2 sm:left-4 sm:right-4 md:left-auto md:right-4 md:w-80 z-40 max-w-[calc(100vw-1rem)]"
      >
        <div className="bg-card border border-border/50 rounded-xl p-3 shadow-lg w-full">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10 shrink-0">
              <Icon size={16} className="text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {currentMessage.message}
              </p>
              {currentMessage.subtext && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {currentMessage.subtext}
                </p>
              )}
            </div>
            <button
              onClick={() => {
                setCurrentMessage(null);
                setDismissed(true);
              }}
              className="p-1 rounded-lg hover:bg-muted/50 transition-colors shrink-0"
              aria-label="Fechar"
            >
              <CloseIcon size={14} className="text-muted-foreground" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
