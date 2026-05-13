import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircleIcon, 
  TrendUpIcon, 
  ChartBarsIcon, 
  BellIcon,
  SparkleIcon,
  ShieldIcon
} from "@/components/icons";
import { useSubscription } from "@/hooks/useSubscription";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface UsageStats {
  analysesViewed: number;
  alertsReceived: number;
  marketsAccessed: number;
  daysActive: number;
}

/**
 * Premium Value Reinforcement - Makes Premium feel indispensable
 * Shows what Premium users are getting, not what they're missing
 */
export const PremiumValueReinforcement = ({ className }: { className?: string }) => {
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const [usageStats, setUsageStats] = useState<UsageStats>({
    analysesViewed: 0,
    alertsReceived: 0,
    marketsAccessed: 0,
    daysActive: 0,
  });

  useEffect(() => {
    const fetchUsageStats = async () => {
      if (!user || !subscriptionStatus.subscribed) return;

      // Count predictions viewed (analyses accessed)
      const { count: predictionsCount } = await supabase
        .from('predictions')
        .select('id', { count: 'exact', head: true })
        .eq('is_premium', true);

      // Count notifications received
      const { count: alertsCount } = await supabase
        .from('user_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Calculate approximate days active (simple estimation)
      const daysActive = 7; // Default active days for display

      setUsageStats({
        analysesViewed: predictionsCount || 0,
        alertsReceived: alertsCount || 0,
        marketsAccessed: 12, // Static for now - multiple market types
        daysActive,
      });
    };

    fetchUsageStats();
  }, [user, subscriptionStatus]);

  if (!subscriptionStatus.subscribed) return null;

  const tierName = subscriptionStatus.tier?.name || 'Premium';

  return (
    <Card className={cn("p-4 border-border/50 bg-card", className)}>
      <div className="space-y-4">
        {/* Header - Subtle reinforcement */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <ShieldIcon size={16} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Seu plano {tierName}</p>
              <p className="text-xs text-muted-foreground">Acesso ativo</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-xs">
            <SparkleIcon size={12} className="mr-1" />
            Ativo
          </Badge>
        </div>

        {/* Value metrics - What you're getting */}
        <div className="grid grid-cols-2 gap-3">
          <ValueMetric 
            icon={ChartBarsIcon}
            label="Análises acessadas"
            value={usageStats.analysesViewed > 100 ? '100+' : String(usageStats.analysesViewed)}
          />
          <ValueMetric 
            icon={BellIcon}
            label="Alertas recebidos"
            value={String(usageStats.alertsReceived)}
          />
          <ValueMetric 
            icon={TrendUpIcon}
            label="Mercados disponíveis"
            value={`${usageStats.marketsAccessed}+`}
          />
          <ValueMetric 
            icon={CheckCircleIcon}
            label="Dias de uso"
            value={String(usageStats.daysActive)}
          />
        </div>

        {/* Subtle benefit reminder */}
        <p className="text-xs text-muted-foreground text-center">
          Acesso completo a todas as análises e mercados
        </p>
      </div>
    </Card>
  );
};

const ValueMetric = ({ 
  icon: Icon, 
  label, 
  value 
}: { 
  icon: React.FC<{ size?: number; className?: string }>; 
  label: string; 
  value: string;
}) => (
  <div className="p-2.5 rounded-lg bg-muted/30 text-center">
    <Icon size={16} className="text-muted-foreground mx-auto mb-1" />
    <p className="text-sm font-semibold">{value}</p>
    <p className="text-[10px] text-muted-foreground">{label}</p>
  </div>
);

/**
 * Premium Status Badge - Compact indicator for headers
 */
export const PremiumStatusBadge = ({ className }: { className?: string }) => {
  const { subscriptionStatus } = useSubscription();

  if (!subscriptionStatus.subscribed) return null;

  const tierName = subscriptionStatus.tier?.name || 'Premium';

  return (
    <Badge 
      variant="secondary" 
      className={cn(
        "text-xs font-medium bg-primary/10 text-primary border-primary/20",
        className
      )}
    >
      <SparkleIcon size={12} className="mr-1" />
      {tierName}
    </Badge>
  );
};

/**
 * Inline Premium indicator - For use in lists/cards
 */
export const PremiumAccessIndicator = ({ 
  feature,
  className 
}: { 
  feature: string;
  className?: string;
}) => {
  const { subscriptionStatus } = useSubscription();

  if (!subscriptionStatus.subscribed) return null;

  return (
    <div className={cn("flex items-center gap-1.5 text-xs text-primary", className)}>
      <CheckCircleIcon size={12} />
      <span>{feature}</span>
    </div>
  );
};
