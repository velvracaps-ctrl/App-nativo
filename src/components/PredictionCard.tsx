import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PredictionBadge } from "@/components/PredictionBadge";
import { VirtualBetButton } from "@/components/VirtualBetButton";
import { Button } from "@/components/ui/button";
import { AlertIcon, TrendUpIcon, ShieldIcon, SparkleIcon, EyeIcon, ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useSubscription } from "@/hooks/useSubscription";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SOCIAL_PROOF } from "@/hooks/useSocialProof";

// Inline Activity icon
const ActivityIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M22 12H18L15 21L9 3L6 12H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface PredictionCardProps {
  matchId: string;
  predictionId?: string;
  market_name: string;
  market_type: string;
  probability: number;
  confidence_level: string;
  justification: string;
  odds?: number;
  is_premium?: boolean;
  isPalpiteDoDia?: boolean;
  category?: string | null;
  performance_score?: number | null;
}

export const PredictionCard = ({
  matchId,
  predictionId,
  market_name,
  market_type,
  probability,
  confidence_level,
  justification,
  odds,
  is_premium = false,
  isPalpiteDoDia = false,
  category,
  performance_score,
}: PredictionCardProps) => {
  const probPercent = Math.round(probability * 100);
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const navigate = useNavigate();
  const [hasRoleAccess, setHasRoleAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  const categoryMeta: Record<string, { label: string; className: string }> = {
    elite_value: {
      label: '💎 ELITE VALUE',
      className: 'bg-secondary text-secondary-foreground border-0',
    },
    premium: {
      label: '⭐ PREMIUM',
      className: 'bg-accent text-accent-foreground border-0',
    },
    recommended: {
      label: '✓ RECOMENDADO',
      className: 'bg-primary/15 text-primary border border-primary/40',
    },
    exploratory: {
      label: 'EXPLORATÓRIO',
      className: 'bg-muted text-muted-foreground border border-border',
    },
  };
  const catKey = (category ?? 'exploratory') as keyof typeof categoryMeta;
  const catBadge = categoryMeta[catKey] ?? categoryMeta.exploratory;
  
  useEffect(() => {
    const checkRoles = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      if (data) {
        const roles = data.map(r => r.role);
        setHasRoleAccess(roles.includes('admin') || roles.includes('elite') || roles.includes('premium'));
      }
      setLoading(false);
    };

    checkRoles();
  }, [user]);

  const isPremiumUser = hasRoleAccess || (subscriptionStatus.subscribed && 
    (subscriptionStatus.tier?.name === 'Premium' || subscriptionStatus.tier?.name === 'Elite'));
  
  const shouldShowUpgrade = is_premium && !isPremiumUser && !loading;
  
  const getConfidenceColor = () => {
    if (confidence_level === 'Alta') return 'text-primary';
    if (confidence_level === 'Média') return 'text-secondary';
    return 'text-muted-foreground';
  };

  const getConfidenceIcon = () => {
    if (confidence_level === 'Alta') return <ShieldIcon size={16} />;
    if (confidence_level === 'Média') return <ActivityIcon size={16} />;
    return <TrendUpIcon size={16} />;
  };

  // Soft paywall: Show partial content, not a hard block
  if (shouldShowUpgrade) {
    return (
      <Card className="p-5 border border-border/50 hover:border-primary/30 transition-colors">
        <div className="space-y-4">
          {/* Show the market name and probability - give value first */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <Badge variant="secondary" className="bg-primary/10 text-primary text-xs mb-2">
                PREMIUM
              </Badge>
              <h4 className="font-bold text-lg mb-1">{market_name}</h4>
              <div className="flex items-center gap-2">
                <PredictionBadge probability={probPercent} size="sm" isPremium />
                <Badge variant="outline" className={cn("text-xs", getConfidenceColor())}>
                  {getConfidenceIcon()}
                  <span className="ml-1">{confidence_level}</span>
                </Badge>
                {odds && (
                  <Badge variant="outline" className="text-accent border-accent/50">
                    Odds: {odds.toFixed(2)}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Progress bar - show value */}
          <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-500 rounded-full",
                probPercent >= 70 ? "bg-gradient-to-r from-primary to-primary/80" :
                probPercent >= 50 ? "bg-gradient-to-r from-secondary to-secondary/80" :
                "bg-gradient-to-r from-accent to-accent/80"
              )}
              style={{ width: `${probPercent}%` }}
            />
          </div>

          {/* Partial justification - tease the content */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
              <AlertIcon size={12} />
              ANÁLISE IA
            </div>
            <p className="text-sm text-muted-foreground/80 pl-3 border-l-2 border-muted line-clamp-2">
              {justification.substring(0, 80)}...
            </p>
          </div>

          {/* Upgrade prompt - feels like unlocking more, not restriction */}
          <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 space-y-3">
            <div className="flex items-center gap-2">
              <EyeIcon size={16} className="text-primary" />
              <span className="text-sm font-medium">Desbloquear análise completa</span>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <TrendUpIcon size={12} className="text-green-500" />
                <span className="text-green-600 dark:text-green-400 font-medium">
                  {SOCIAL_PROOF.accuracyRate}%
                </span>
                <span>precisão</span>
              </div>
              <span>•</span>
              <span>{SOCIAL_PROOF.marketsAnalyzed}+ mercados</span>
            </div>

            <Button
              onClick={() => navigate('/plans')}
              size="sm"
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <SparkleIcon size={16} className="mr-2" />
              Ver análise completa
            </Button>
            
            <p className="text-center text-[10px] text-muted-foreground">
              {SOCIAL_PROOF.trialDays} dias grátis para experimentar
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "p-5 border-border hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_15px_hsl(var(--neon-green)/0.2)]",
        isPalpiteDoDia && "border-accent border-2 shadow-[0_0_20px_hsl(var(--accent)/0.3)]"
      )}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {isPalpiteDoDia && (
                <Badge variant="default" className="bg-accent text-accent-foreground animate-pulse">
                  🔥 PALPITE DO DIA
                </Badge>
              )}
              {category && !isPalpiteDoDia && (
                <Badge className={cn("text-[10px] font-bold tracking-wide", catBadge.className)}>
                  {catBadge.label}
                </Badge>
              )}
              {typeof performance_score === 'number' && performance_score >= 75 && (
                <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                  Perf {Math.round(performance_score)}
                </Badge>
              )}
            </div>
            <h4 className="font-bold text-lg mb-1">
              {market_name}
            </h4>
            <div className="flex items-center gap-2 flex-wrap">
              <PredictionBadge
                probability={probPercent}
                size="sm"
                isPremium={is_premium}
              />
              <Badge variant="outline" className={cn("text-xs", getConfidenceColor())}>
                {getConfidenceIcon()}
                <span className="ml-1">{confidence_level}</span>
              </Badge>
              {odds && (
                <Badge
                  variant="outline"
                  className="text-accent border-accent/50"
                >
                  Odds: {odds.toFixed(2)}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full transition-all duration-500 rounded-full",
              probPercent >= 70 ? "bg-gradient-to-r from-primary to-primary/80" :
              probPercent >= 50 ? "bg-gradient-to-r from-secondary to-secondary/80" :
              "bg-gradient-to-r from-accent to-accent/80"
            )}
            style={{ width: `${probPercent}%` }}
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 text-center py-2 border-y border-border">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Probabilidade</div>
            <div className="text-lg font-bold text-primary">{probPercent}%</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Confiança</div>
            <div className={cn("text-lg font-bold", getConfidenceColor())}>{confidence_level}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Categoria</div>
            <div className="text-xs font-semibold text-foreground/80">{market_type}</div>
          </div>
        </div>

        {/* Justification */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
            <AlertIcon size={12} />
            ANÁLISE IA
          </div>
          <div className="text-sm text-foreground/80 pl-3 border-l-2 border-primary/30 leading-relaxed">
            {justification}
          </div>
        </div>

        {/* Machine Learning Indicators */}
        <div className="flex items-center gap-2 pt-2 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-1">
            <ActivityIcon size={12} />
            <span>Modelo: XGBoost + Logistic Regression</span>
          </div>
          <VirtualBetButton
            matchId={matchId}
            predictionId={predictionId}
            marketName={market_name}
            marketType={market_type}
            probability={probability}
            odds={odds}
            size="sm"
            variant="outline"
          />
        </div>
      </div>
    </Card>
  );
};
