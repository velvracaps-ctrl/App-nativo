import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckIcon, LoaderIcon, CrownIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState } from "react";
import { useCurrency } from "@/hooks/useCurrency";
import { isIOS, isNative } from "@/lib/platform";

interface PlanCardProps {
  name: string;
  price: string;
  period: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
  priceId?: string;
}

export const PlanCard = ({
  name,
  price,
  period,
  features,
  highlighted = false,
  badge,
  priceId,
}: PlanCardProps) => {
  const { subscriptionStatus, createCheckout, manageSubscription } = useSubscription();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { getCurrencySymbol } = useCurrency();

  const isCurrentPlan = subscriptionStatus.tier?.name === name;
  const isFree = name === "Free";
  // App Store reader-app compliance: nenhum CTA de assinatura no iOS nativo.
  const isIOSNative = isNative && isIOS;

  const handleSubscribe = async () => {
    if (!isFree && isIOSNative) {
      toast.info("Disponível em tipstermax.app", {
        description: "Assine pelo navegador e faça login aqui.",
      });
      return;
    }
    if (!user) {
      toast.error("Faça login para assinar");
      navigate("/auth");
      return;
    }

    if (isFree) {
      toast.info("Você já está no plano Free");
      return;
    }

    if (isCurrentPlan) {
      setIsLoading(true);
      try {
        await manageSubscription();
      } catch (error) {
        toast.error("Erro ao abrir portal");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!priceId) {
      toast.error("Plano não disponível");
      return;
    }

    setIsLoading(true);
    try {
      await createCheckout(priceId);
    } catch (error) {
      toast.error("Erro ao criar checkout");
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonText = () => {
    if (isCurrentPlan) return "Gerenciar assinatura";
    if (isFree) return user ? "Plano Atual" : "Começar grátis";
    return "Evoluir para " + name;
  };

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-200",
        highlighted
          ? "border-primary/50 bg-primary/5"
          : "border-border/50 hover:border-border",
        isCurrentPlan && "ring-2 ring-primary/30"
      )}
    >
      {/* Current plan indicator */}
      {isCurrentPlan && (
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className="text-[10px] bg-primary/20 text-primary border-0">
            Seu plano
          </Badge>
        </div>
      )}

      <div className="p-6 space-y-5">
        {/* 1. Value - Plan name + price */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold">{name}</h3>
            {badge && highlighted && (
              <Badge className="bg-primary/20 text-primary border-0 text-[10px]">
                {badge}
              </Badge>
            )}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold">
              {price.replace('R$', getCurrencySymbol())}
            </span>
            <span className="text-sm text-muted-foreground">/{period}</span>
          </div>
        </div>

        {/* 2. Proof - Features list */}
        <ul className="space-y-2.5">
          {features.slice(0, highlighted ? 6 : 4).map((feature, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckIcon className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" strokeWidth={1.5} />
              <span className="text-sm text-muted-foreground">{feature}</span>
            </li>
          ))}
          {features.length > (highlighted ? 6 : 4) && (
            <li className="text-xs text-muted-foreground pl-6">
              +{features.length - (highlighted ? 6 : 4)} mais recursos
            </li>
          )}
        </ul>

        {/* 3. Action - Single CTA */}
        <Button
          variant={highlighted ? "default" : "outline"}
          className={cn(
            "w-full",
            highlighted && "bg-primary hover:bg-primary/90 text-primary-foreground"
          )}
          onClick={handleSubscribe}
          disabled={isLoading || (isFree && user !== null)}
        >
          {isLoading ? (
            <LoaderIcon className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          ) : (
            <>
              {highlighted && !isCurrentPlan && <CrownIcon className="h-4 w-4 mr-2" strokeWidth={1.5} />}
              {getButtonText()}
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};