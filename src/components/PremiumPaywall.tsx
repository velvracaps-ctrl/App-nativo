import { Card } from "@/components/ui/card";
import { CheckIcon, BrainIcon, TrendUpIcon, UsersIcon } from "@/components/icons";
import { SOCIAL_PROOF } from "@/hooks/useSocialProof";
import { UpgradeButton } from "./UpgradeButton";

interface PremiumPaywallProps {
  feature: string;
  description: string;
  benefits?: string[];
  variant?: "card" | "overlay" | "inline";
}

export const PremiumPaywall = ({ 
  feature, 
  description, 
  benefits = [],
  variant = "card" 
}: PremiumPaywallProps) => {
  const defaultBenefits = [
    "Contexto completo",
    "Fundamentos detalhados",
    "Histórico de análises",
  ];

  const displayBenefits = benefits.length > 0 ? benefits : defaultBenefits;

  // Inline: minimal, value-focused
  if (variant === "inline") {
    return (
      <div className="flex items-center justify-between p-3 bg-muted/30 border border-border/40 rounded-lg gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <BrainIcon size={16} className="text-primary shrink-0" />
          <span className="text-sm font-medium truncate">{feature}</span>
        </div>
        <UpgradeButton size="sm" showIcon={false}>Explorar</UpgradeButton>
      </div>
    );
  }

  // Overlay: intelligence-focused
  if (variant === "overlay") {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-sm z-50 rounded-lg">
        <div className="text-center space-y-4 max-w-xs p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
              <BrainIcon size={20} className="text-primary" />
            </div>
            <h3 className="font-semibold">{feature}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          
          <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <TrendUpIcon size={12} className="text-primary" />
              <span>{SOCIAL_PROOF.accuracyRate}% precisão</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <UsersIcon size={12} />
              <span>{SOCIAL_PROOF.activeUsers.toLocaleString('pt-BR')}</span>
            </div>
          </div>

          <UpgradeButton className="w-full">
            Acessar inteligência completa
          </UpgradeButton>
          
          <p className="text-[10px] text-muted-foreground">
            7 dias para avaliar • Cancele quando quiser
          </p>
        </div>
      </div>
    );
  }

  // Card: value proposition focused
  return (
    <Card className="p-4 border border-border/40">
      <div className="text-center space-y-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary/10">
            <BrainIcon size={16} className="text-primary" />
          </div>
          <h3 className="font-medium text-sm">{feature}</h3>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>

        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 py-2">
          {displayBenefits.slice(0, 3).map((benefit, idx) => (
            <div key={idx} className="flex items-center gap-1">
              <CheckIcon size={12} className="text-primary" />
              <span className="text-[11px] text-muted-foreground">{benefit}</span>
            </div>
          ))}
        </div>

        <UpgradeButton size="sm" className="w-full">
          Explorar Pro
        </UpgradeButton>
        
        <p className="text-[10px] text-muted-foreground">
          7 dias para avaliar
        </p>
      </div>
    </Card>
  );
};
