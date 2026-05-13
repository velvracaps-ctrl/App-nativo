import { Card } from "@/components/ui/card";
import { TrendUpIcon, CheckCircleIcon, UsersIcon } from "@/components/icons";
import { useSubscription } from "@/hooks/useSubscription";
import { useSocialProof, SOCIAL_PROOF } from "@/hooks/useSocialProof";
import { UpgradeButton } from "./UpgradeButton";

export const PremiumTeaser = () => {
  const { subscriptionStatus, loading } = useSubscription();
  const socialProof = useSocialProof();

  if (subscriptionStatus.subscribed || loading) {
    return null;
  }

  return (
    <Card className="border-border/40">
      <div className="p-4 space-y-3">
        {/* Value Proposition */}
        <div className="space-y-1">
          <h3 className="font-medium text-sm">Inteligência avançada</h3>
          <p className="text-xs text-muted-foreground">
            Contexto completo, fundamentos e modelos preditivos para decisões mais informadas.
          </p>
        </div>

        {/* Proof metrics */}
        <div className="flex items-center gap-4 py-2 border-y border-border/30">
          <div className="flex items-center gap-1.5 text-xs">
            <TrendUpIcon size={14} className="text-primary" />
            <span className="text-muted-foreground">
              <strong className="text-foreground">{socialProof.accuracyRate}%</strong> precisão
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <UsersIcon size={14} />
            <span>{socialProof.activeUsers.toLocaleString('pt-BR')} usuários</span>
          </div>
        </div>

        {/* Benefits */}
        <div className="space-y-1.5">
          {[
            "Todos os mercados analisados",
            "Alertas de oportunidades",
          ].map((benefit, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <CheckCircleIcon size={14} className="text-primary shrink-0" />
              <span className="text-xs text-muted-foreground">{benefit}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <UpgradeButton className="w-full h-8 text-sm" showIcon={false}>
          Explorar Pro
        </UpgradeButton>

        {/* Trust */}
        <p className="text-center text-[10px] text-muted-foreground">
          7 dias para avaliar • Sem compromisso
        </p>
      </div>
    </Card>
  );
};
