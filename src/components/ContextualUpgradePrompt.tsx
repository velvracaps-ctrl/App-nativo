import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useUpgradeTriggers } from "@/hooks/useUpgradeTriggers";
import { useSubscription } from "@/hooks/useSubscription";
import { UpgradeButton } from "./UpgradeButton";
import { CloseIcon, TrendUpIcon, ChartBarsIcon, BrainIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface ContextualUpgradePromptProps {
  context: "predictions" | "matches" | "returning" | "engaged" | "analysis";
  className?: string;
  variant?: "subtle" | "prominent" | "inline";
}

/**
 * Contextual upgrade prompt that appears at moments of high perceived value.
 * Never feels like an interruption - always a natural next step.
 */
export const ContextualUpgradePrompt = ({
  context,
  className,
  variant = "subtle",
}: ContextualUpgradePromptProps) => {
  const { shouldShowContextualUpgrade, trackEngagement } = useUpgradeTriggers();
  const { subscriptionStatus } = useSubscription();
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);
  
  const isPremium = subscriptionStatus.subscribed;
  
  useEffect(() => {
    // Delay appearance for natural feel
    const timer = setTimeout(() => {
      if (shouldShowContextualUpgrade(context) && !isPremium && !dismissed) {
        setVisible(true);
      }
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [context, shouldShowContextualUpgrade, isPremium, dismissed]);
  
  if (!visible || isPremium) return null;
  
  const contextConfig = {
    predictions: {
      Icon: TrendUpIcon,
      title: "Quer ir mais fundo nas análises?",
      message: "O Premium libera insights avançados em tempo real.",
      cta: "Explorar Premium",
    },
    matches: {
      Icon: ChartBarsIcon,
      title: "Quer ir mais fundo nas análises?",
      message: "O Premium libera insights avançados em tempo real.",
      cta: "Explorar Premium",
    },
    returning: {
      Icon: BrainIcon,
      title: "Quer ir mais fundo nas análises?",
      message: "O Premium libera insights avançados em tempo real.",
      cta: "Explorar Premium",
    },
    engaged: {
      Icon: TrendUpIcon,
      title: "Quer ir mais fundo nas análises?",
      message: "O Premium libera insights avançados em tempo real.",
      cta: "Explorar Premium",
    },
    analysis: {
      Icon: BrainIcon,
      title: "Quer ir mais fundo nas análises?",
      message: "O Premium libera insights avançados em tempo real.",
      cta: "Explorar Premium",
    },
  };
  
  const config = contextConfig[context];
  const Icon = config.Icon;
  
  const handleDismiss = () => {
    setDismissed(true);
    setVisible(false);
  };
  
  // Inline variant - minimal, in-flow
  if (variant === "inline") {
    return (
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className={cn(
              "flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50",
              className
            )}>
              <Icon className="h-4 w-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
              <p className="text-sm text-muted-foreground flex-1">{config.message}</p>
              <UpgradeButton variant="ghost" size="sm" showIcon={false} className="shrink-0">
                {config.cta}
              </UpgradeButton>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 shrink-0 text-muted-foreground"
                onClick={handleDismiss}
              >
                <CloseIcon className="h-3 w-3" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
  
  // Subtle variant - small, non-intrusive, never blocks
  if (variant === "subtle") {
    return (
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
            className={className}
          >
            <Card className="p-4 border-border/50 bg-card/80">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded bg-muted shrink-0">
                    <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{config.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{config.message}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <UpgradeButton variant="outline" size="sm" className="text-xs h-8 flex-1">
                    {config.cta}
                  </UpgradeButton>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-8 text-muted-foreground"
                    onClick={handleDismiss}
                  >
                    Agora não
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
  
  // Prominent variant - larger but still calm
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3 }}
          className={className}
        >
          <Card className="p-5 border-border/50 bg-card relative overflow-hidden">
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 h-6 w-6 p-0 text-muted-foreground"
              onClick={handleDismiss}
            >
              <CloseIcon className="h-3 w-3" />
            </Button>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <Icon className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="font-medium">{config.title}</h4>
                  <p className="text-sm text-muted-foreground">{config.message}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <UpgradeButton variant="outline" className="flex-1">
                  {config.cta}
                </UpgradeButton>
                <Button 
                  variant="ghost" 
                  onClick={handleDismiss}
                  className="text-muted-foreground"
                >
                  Agora não
                </Button>
              </div>
              
              <p className="text-center text-[11px] text-muted-foreground">
                Cancele quando quiser
              </p>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Inline upgrade hint for after viewing content
 */
export const AfterContentUpgradeHint = ({
  contentType,
  className,
}: {
  contentType: "prediction" | "analysis" | "match";
  className?: string;
}) => {
  const { subscriptionStatus } = useSubscription();
  const { predictionsViewed } = useUpgradeTriggers();
  
  if (subscriptionStatus.subscribed) return null;
  if (predictionsViewed < 2) return null;
  
  const messages = {
    prediction: "Quer ver os fundamentos desta análise?",
    analysis: "Análise completa disponível no Premium",
    match: "Mais insights sobre esta partida no Premium",
  };
  
  return (
    <div className={cn(
      "flex items-center justify-between p-2 rounded bg-muted/30 border border-border/50",
      className
    )}>
      <span className="text-xs text-muted-foreground">{messages[contentType]}</span>
      <UpgradeButton variant="ghost" size="sm" showIcon={false} className="text-xs h-auto py-1">
        Explorar →
      </UpgradeButton>
    </div>
  );
};