import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendUpIcon, 
  BrainIcon, 
  ChartBarsIcon,
  BellIcon,
  SparkleIcon,
  ChevronRightIcon,
  EyeIcon
} from "@/components/icons";

import { cn } from "@/lib/utils";
import { UpgradeButton } from "./UpgradeButton";

interface SoftPaywallProps {
  contentType: "prediction" | "analysis" | "market" | "alert";
  viewedCount?: number;
  freeLimit?: number;
  previewData?: {
    value: string;
    label: string;
    confidence?: string;
  };
  variant?: "card" | "inline" | "banner";
  className?: string;
}

export const SoftPaywall = ({
  contentType,
  viewedCount = 0,
  freeLimit = 10,
  previewData,
  variant = "card",
  className,
}: SoftPaywallProps) => {
  const remaining = Math.max(0, freeLimit - viewedCount);
  const nearLimit = viewedCount >= freeLimit * 0.7;

  // Content type specific messaging - calm, no urgency
  const contentConfig = {
    prediction: {
      title: "Análise completa disponível no Premium",
      description: "Mais dados, mais contexto, mais inteligência.",
      Icon: TrendUpIcon,
      cta: "Desbloquear Premium",
    },
    analysis: {
      title: "Análise completa disponível no Premium",
      description: "Mais dados, mais contexto, mais inteligência.",
      Icon: BrainIcon,
      cta: "Desbloquear Premium",
    },
    market: {
      title: "Análise completa disponível no Premium",
      description: "Mais dados, mais contexto, mais inteligência.",
      Icon: ChartBarsIcon,
      cta: "Desbloquear Premium",
    },
    alert: {
      title: "Análise completa disponível no Premium",
      description: "Mais dados, mais contexto, mais inteligência.",
      Icon: BellIcon,
      cta: "Desbloquear Premium",
    },
  };

  const config = contentConfig[contentType];
  const Icon = config.Icon;

  // Inline variant - minimal, direct checkout
  if (variant === "inline") {
    return (
      <div className={cn(
        "flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50",
        nearLimit && "border-primary/30 bg-primary/5",
        className
      )}>
        <Icon size={16} className="text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{config.title}</p>
          {remaining > 0 && (
            <p className="text-xs text-muted-foreground">
              {remaining} gratuitas restantes
            </p>
          )}
        </div>
        <UpgradeButton variant="ghost" size="sm" showIcon={false}>
          Evoluir
          <ChevronRightIcon size={12} className="ml-1" />
        </UpgradeButton>
      </div>
    );
  }

  // Banner variant - calm, minimal
  if (variant === "banner") {
    return (
      <div className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-lg border border-border/50 bg-muted/30",
        className
      )}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-muted">
            <Icon size={20} className="text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-medium text-sm">{config.title}</h4>
            <p className="text-xs text-muted-foreground">
              {config.description}
            </p>
          </div>
        </div>
        <UpgradeButton variant="outline" size="sm">{config.cta}</UpgradeButton>
      </div>
    );
  }

  // Card variant - calm, no pressure
  return (
    <Card className={cn(
      "overflow-hidden border-border/50 bg-card/50",
      className
    )}>
      <div className="p-5 space-y-4">
        {/* Preview data - subtle */}
        {previewData && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50">
            <div className="flex items-center gap-2">
              <EyeIcon size={16} className="text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">{previewData.label}</p>
                <p className="font-medium text-sm">{previewData.value}</p>
              </div>
            </div>
            {previewData.confidence && (
              <Badge variant="secondary" className="text-xs">
                {previewData.confidence}
              </Badge>
            )}
          </div>
        )}

        {/* Main message - calm */}
        <div className="text-center space-y-2 py-2">
          <div className="inline-flex p-2.5 rounded-full bg-muted mb-1">
            <Icon size={20} className="text-muted-foreground" />
          </div>
          <h4 className="font-medium text-base">{config.title}</h4>
          <p className="text-sm text-muted-foreground">{config.description}</p>
        </div>

        {/* CTA - outline, not aggressive */}
        <UpgradeButton variant="outline" className="w-full">{config.cta}</UpgradeButton>

        {/* Subtle reassurance */}
        <p className="text-center text-[11px] text-muted-foreground">
          Cancele quando quiser
        </p>
      </div>
    </Card>
  );
};

// Smaller component for progressive reveal
export const UpgradeHint = ({ 
  remaining, 
  type = "análises" 
}: { 
  remaining: number;
  type?: string;
}) => {
  if (remaining > 5) return null;

  return (
    <div className="flex items-center justify-between p-2 rounded bg-muted/50 text-xs">
      <span className="text-muted-foreground">
        <strong className="text-foreground">{remaining}</strong> {type} gratuitas restantes
      </span>
      <UpgradeButton variant="ghost" size="sm" showIcon={false} className="text-xs h-auto p-0">
        Ver mais →
      </UpgradeButton>
    </div>
  );
};
