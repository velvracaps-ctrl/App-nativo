import { useState, useCallback, useEffect, createContext, useContext, ReactNode } from "react";
import { useAuth } from "./useAuth";
import { useSubscription } from "./useSubscription";

/**
 * Contextual upgrade triggers that appear at moments of high perceived value.
 * Triggers feel like natural next steps, never interruptions.
 */

interface TriggerContext {
  source: string;
  value?: string;
  confidence?: string;
}

interface UpgradeTrigger {
  id: string;
  type: "inline" | "toast" | "modal";
  message: string;
  context: TriggerContext;
  priority: number;
  timestamp: number;
}

interface UpgradeTriggersState {
  // Current active trigger (if any)
  activeTrigger: UpgradeTrigger | null;
  
  // User engagement signals
  engagementScore: number;
  sessionsCount: number;
  matchesViewed: number;
  predictionsViewed: number;
  
  // Trigger functions
  trackEngagement: (action: EngagementAction) => void;
  triggerUpgrade: (context: TriggerContext) => void;
  dismissTrigger: () => void;
  
  // Should show upgrade (based on context)
  shouldShowContextualUpgrade: (context: string) => boolean;
}

type EngagementAction = 
  | "view_match"
  | "view_prediction"
  | "view_analysis"
  | "interact_chart"
  | "scroll_deep"
  | "time_on_page"
  | "return_visit";

const UpgradeTriggersContext = createContext<UpgradeTriggersState | null>(null);

// High-value moments for contextual upgrades
const HIGH_VALUE_MOMENTS = {
  // After viewing multiple predictions
  after_predictions: { threshold: 3, message: "Você está explorando bem. Análises completas ajudam na decisão." },
  // After viewing high-confidence prediction
  high_confidence: { threshold: 80, message: "Esta análise tem alta confiança. Premium revela os fundamentos." },
  // After returning to app
  return_visit: { threshold: 2, message: "Bom te ver de volta. Continue aprendendo com análises detalhadas." },
  // After significant time on page
  engaged_user: { threshold: 60, message: "Você está engajado. Premium oferece contexto completo." },
} as const;

interface UpgradeTriggersProviderProps {
  children: ReactNode;
}

export const UpgradeTriggersProvider = ({ children }: UpgradeTriggersProviderProps) => {
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  
  const [activeTrigger, setActiveTrigger] = useState<UpgradeTrigger | null>(null);
  const [engagementScore, setEngagementScore] = useState(0);
  const [matchesViewed, setMatchesViewed] = useState(0);
  const [predictionsViewed, setPredictionsViewed] = useState(0);
  const [sessionsCount, setSessionsCount] = useState(0);
  const [lastTriggerTime, setLastTriggerTime] = useState(0);
  
  // Don't show triggers to premium users
  const isPremium = subscriptionStatus.subscribed;
  
  // Load session data
  useEffect(() => {
    const stored = localStorage.getItem("upgrade_engagement");
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setSessionsCount(data.sessions || 0);
        setMatchesViewed(data.matches || 0);
        setPredictionsViewed(data.predictions || 0);
      } catch (e) {
        // Invalid data, start fresh
      }
    }
    
    // Track new session
    setSessionsCount(prev => {
      const newCount = prev + 1;
      saveEngagement({ sessions: newCount });
      return newCount;
    });
  }, []);
  
  const saveEngagement = useCallback((updates: Record<string, number>) => {
    const stored = localStorage.getItem("upgrade_engagement");
    const current = stored ? JSON.parse(stored) : {};
    localStorage.setItem("upgrade_engagement", JSON.stringify({ ...current, ...updates }));
  }, []);
  
  const trackEngagement = useCallback((action: EngagementAction) => {
    if (isPremium) return;
    
    const scoreMap: Record<EngagementAction, number> = {
      view_match: 1,
      view_prediction: 2,
      view_analysis: 3,
      interact_chart: 2,
      scroll_deep: 1,
      time_on_page: 1,
      return_visit: 3,
    };
    
    setEngagementScore(prev => prev + scoreMap[action]);
    
    if (action === "view_match") {
      setMatchesViewed(prev => {
        const newCount = prev + 1;
        saveEngagement({ matches: newCount });
        return newCount;
      });
    }
    
    if (action === "view_prediction" || action === "view_analysis") {
      setPredictionsViewed(prev => {
        const newCount = prev + 1;
        saveEngagement({ predictions: newCount });
        return newCount;
      });
    }
  }, [isPremium, saveEngagement]);
  
  const triggerUpgrade = useCallback((context: TriggerContext) => {
    if (isPremium) return;
    
    // Rate limit: max 1 trigger per 5 minutes
    const now = Date.now();
    if (now - lastTriggerTime < 5 * 60 * 1000) return;
    
    const trigger: UpgradeTrigger = {
      id: `trigger-${now}`,
      type: "inline",
      message: getContextualMessage(context),
      context,
      priority: 1,
      timestamp: now,
    };
    
    setActiveTrigger(trigger);
    setLastTriggerTime(now);
  }, [isPremium, lastTriggerTime]);
  
  const dismissTrigger = useCallback(() => {
    setActiveTrigger(null);
  }, []);
  
  const shouldShowContextualUpgrade = useCallback((context: string): boolean => {
    if (isPremium) return false;
    
    // Show after viewing 3+ predictions
    if (context === "predictions" && predictionsViewed >= 3) return true;
    
    // Show after viewing 5+ matches
    if (context === "matches" && matchesViewed >= 5) return true;
    
    // Show for engaged returning users
    if (context === "returning" && sessionsCount >= 2) return true;
    
    // Show after high engagement
    if (context === "engaged" && engagementScore >= 10) return true;
    
    return false;
  }, [isPremium, predictionsViewed, matchesViewed, sessionsCount, engagementScore]);
  
  return (
    <UpgradeTriggersContext.Provider
      value={{
        activeTrigger,
        engagementScore,
        sessionsCount,
        matchesViewed,
        predictionsViewed,
        trackEngagement,
        triggerUpgrade,
        dismissTrigger,
        shouldShowContextualUpgrade,
      }}
    >
      {children}
    </UpgradeTriggersContext.Provider>
  );
};

export const useUpgradeTriggers = () => {
  const context = useContext(UpgradeTriggersContext);
  if (!context) {
    // Return no-op version for components outside provider
    return {
      activeTrigger: null,
      engagementScore: 0,
      sessionsCount: 0,
      matchesViewed: 0,
      predictionsViewed: 0,
      trackEngagement: () => {},
      triggerUpgrade: () => {},
      dismissTrigger: () => {},
      shouldShowContextualUpgrade: () => false,
    };
  }
  return context;
};

// Helper to get contextual message
function getContextualMessage(context: TriggerContext): string {
  const { source, confidence } = context;
  
  if (confidence && parseInt(confidence) >= 80) {
    return "Esta análise tem alta confiança. Veja os fundamentos completos.";
  }
  
  switch (source) {
    case "prediction_view":
      return "Interessado nesta análise? Premium revela o contexto completo.";
    case "match_detail":
      return "Análises detalhadas ajudam nas suas decisões.";
    case "multiple_views":
      return "Você está explorando bem. Continue com acesso ilimitado.";
    case "return_visit":
      return "Bom te ver de novo. Aproveite análises completas.";
    default:
      return "Desbloqueie análises completas com Premium.";
  }
}
