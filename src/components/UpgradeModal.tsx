import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CrownIcon, CheckIcon, LoaderIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { Feature } from "@/config/featurePlans";
import { useSubscription, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { isIOS, isNative } from "@/lib/platform";

// Minimal lock icon (proprietary monoline) — matches IntelligentFilters style
const LockIcon = ({ size = 10, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature: Feature;
  currentTier: "free" | "premium" | "elite" | null;
}

type TierKey = "free" | "premium" | "elite";

// Per-feature capability matrix — what each plan delivers SPECIFICALLY for this feature.
// null = not available on that plan.
const FEATURE_MATRIX: Record<string, Record<TierKey, string | null>> = {
  // Quality filters
  "filter-high-confidence": {
    free: "Não disponível",
    premium: "Prévia limitada",
    elite: "Acesso total — palpites 85%+",
  },
  "filter-value-bets": {
    free: "Não disponível",
    premium: "Detecção de EV+ com edge %",
    elite: "EV+ com histórico de ROI",
  },
  "filter-hot-odds": {
    free: "Acesso completo",
    premium: "Acesso completo",
    elite: "Acesso completo",
  },
  "filter-free-only": {
    free: "Acesso completo",
    premium: "Acesso completo",
    elite: "Acesso completo",
  },
  // Premium features
  dashboard: {
    free: "Resumo básico",
    premium: "Gráficos + ROI completo",
    elite: "Relatórios personalizados",
  },
  // Modo Pro (Apostas Premium) — gating real do PremiumBets.tsx
  marketplace: {
    free: null,
    premium: "6 ferramentas analíticas",
    elite: "16 ferramentas + Multi-Agente",
  },
  stats: {
    free: "Estatísticas básicas",
    premium: "Análise completa + export",
    elite: "Comparações ilimitadas",
  },
  "predictions-unlimited": {
    free: "Até 10/dia",
    premium: "Ilimitado",
    elite: "Ilimitado + tempo real",
  },
  // Elite features
  audio: {
    free: null,
    premium: null,
    elite: "Briefings diários 5–10min",
  },
  api: {
    free: null,
    premium: null,
    elite: "REST + Webhooks",
  },
  "advanced-analytics": {
    free: null,
    premium: null,
    elite: "Surebets + combinadas",
  },
  "ai-chat": {
    free: null,
    premium: null,
    elite: "Chat IA ilimitado",
  },
  "partnership-keys": {
    free: null,
    premium: null,
    elite: "Gestão completa",
  },
};

export const UpgradeModal = ({
  open,
  onOpenChange,
  feature,
  currentTier,
}: UpgradeModalProps) => {
  const { t } = useTranslation();
  const { createCheckout } = useSubscription();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const tier = feature.requiredTier as "premium" | "elite";
  const plan = {
    name: tier === "elite" ? t("upgrade.planElite") : t("upgrade.planPremium"),
    price: tier === "elite" ? "R$ 199,90" : "R$ 39,90",
    priceId: SUBSCRIPTION_TIERS[tier].priceId,
  };

  const featureName = t(`features.${feature.id}`, { defaultValue: feature.name });

  // Resolve per-feature matrix (with sensible fallback based on requiredTier)
  const tierRank: Record<TierKey, number> = { free: 0, premium: 1, elite: 2 };
  const requiredRank = tierRank[feature.requiredTier as TierKey] ?? 0;
  const fallbackEntry = (k: TierKey): string | null =>
    tierRank[k] >= requiredRank ? "Incluído" : null;

  const matrix =
    FEATURE_MATRIX[feature.id] ?? {
      free: fallbackEntry("free"),
      premium: fallbackEntry("premium"),
      elite: fallbackEntry("elite"),
    };

  const planMeta: Array<{ key: TierKey; label: string; price: string }> = [
    { key: "free", label: t("upgrade.planFree", { defaultValue: "Free" }), price: "R$ 0" },
    { key: "premium", label: t("upgrade.planPremium", { defaultValue: "Premium" }), price: "R$ 39,90" },
    { key: "elite", label: t("upgrade.planElite", { defaultValue: "Elite" }), price: "R$ 199,90" },
  ];

  const handleUpgrade = async () => {
    if (isNative && isIOS) {
      toast.info("Disponível em tipstermax.app", {
        description: "Assine pelo navegador e faça login aqui.",
      });
      onOpenChange(false);
      return;
    }
    if (!user) {
      toast.info(t("upgrade.loginToContinue"));
      onOpenChange(false);
      navigate("/auth", { state: { returnTo: "/plans" } });
      return;
    }

    setIsLoading(true);
    try {
      await createCheckout(plan.priceId);
      onOpenChange(false);
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error(t("upgrade.checkoutError"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] bg-card border-border/50 max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center space-y-3">
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10">
              <CrownIcon size={20} className="text-primary" />
            </div>
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-lg font-semibold">{featureName}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {t("upgrade.featureAvailableInPlan", { plan: plan.name })}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="space-y-5 mt-4">
          {/* Per-feature capability grid: shows exactly what each plan unlocks for THIS feature */}
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-2 text-center">
              {t("upgrade.featureByPlan", { defaultValue: "Este recurso por plano" })}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {planMeta.map((p) => {
                const isTarget = p.key === tier;
                const isCurrent = p.key === (currentTier ?? "free");
                const value = matrix[p.key];
                const available = value !== null;
                return (
                  <div
                    key={p.key}
                    className={cn(
                      "rounded-lg border p-2.5 flex flex-col gap-2 min-h-[120px]",
                      isTarget
                        ? "border-primary bg-primary/5 shadow-[0_0_0_1px_hsl(var(--primary)/0.4)]"
                        : "border-border/50 bg-card/40"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={cn(
                        "text-[11px] font-semibold uppercase tracking-wide",
                        isTarget ? "text-primary" : "text-foreground"
                      )}>
                        {p.label}
                      </span>
                      {isTarget && <CrownIcon size={12} className="text-primary shrink-0" />}
                    </div>
                    <div className="text-xs font-bold leading-none">
                      {p.price}
                      {p.key !== "free" && (
                        <span className="text-[10px] font-normal text-muted-foreground ml-0.5">
                          {t("upgrade.perMonth")}
                        </span>
                      )}
                    </div>
                    <div className="flex items-start gap-1 mt-0.5">
                      {available ? (
                        <CheckIcon
                          size={11}
                          className={cn(
                            "shrink-0 mt-0.5",
                            isTarget ? "text-primary" : "text-muted-foreground/70"
                          )}
                        />
                      ) : (
                        <LockIcon size={11} className="shrink-0 mt-0.5 text-muted-foreground/60" />
                      )}
                      <span
                        className={cn(
                          "text-[10.5px] leading-snug",
                          available ? "text-muted-foreground" : "text-muted-foreground/60 italic"
                        )}
                      >
                        {value ?? t("upgrade.notAvailable", { defaultValue: "Não disponível" })}
                      </span>
                    </div>
                    {isCurrent && (
                      <span className="mt-auto text-[9px] font-medium text-muted-foreground border border-border/50 rounded px-1 py-0.5 text-center">
                        {t("upgrade.currentPlan", { defaultValue: "Plano atual" })}
                      </span>
                    )}
                    {isTarget && !isCurrent && (
                      <span className="mt-auto text-[9px] font-semibold text-primary bg-primary/10 border border-primary/30 rounded px-1 py-0.5 text-center">
                        {t("upgrade.recommended", { defaultValue: "Recomendado" })}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-center text-[11px] text-muted-foreground">
            {t("upgrade.trial")}
          </p>

          <div className="space-y-2">
            <Button
              onClick={handleUpgrade}
              disabled={isLoading}
              className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isLoading ? (
                <LoaderIcon size={16} className="animate-spin" />
              ) : (
                <>{t("upgrade.explorePlan", { plan: plan.name })}</>
              )}
            </Button>

            <button
              onClick={() => onOpenChange(false)}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              {t("upgrade.continueFree")}
            </button>
          </div>

          <p className="text-center text-[11px] text-muted-foreground">{t("upgrade.noCommitment")}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
