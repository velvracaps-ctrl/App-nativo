import { Button } from "@/components/ui/button";
import { CrownIcon, LoaderIcon } from "@/components/icons";
import { useSubscription, SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { isIOS, isNative } from "@/lib/platform";

interface UpgradeButtonProps {
  tier?: "premium" | "elite";
  children?: React.ReactNode;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
  showIcon?: boolean;
}

/**
 * One-click upgrade button that goes directly to Stripe checkout.
 * Reduces friction: User clicks → Checkout opens (2 actions max)
 */
export const UpgradeButton = ({
  tier = "premium",
  children,
  variant = "default",
  size = "default",
  className,
  showIcon = true,
}: UpgradeButtonProps) => {
  const { createCheckout } = useSubscription();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const priceId = SUBSCRIPTION_TIERS[tier].priceId;
  // App Store reader-app compliance: nenhum CTA de assinatura no iOS nativo.
  const isIOSNative = isNative && isIOS;

  const handleUpgrade = async () => {
    if (isIOSNative) {
      toast.info("Disponível em tipstermax.app", {
        description: "Assine pelo navegador e faça login aqui.",
      });
      return;
    }
    // If not logged in, redirect to auth first
    if (!user) {
      toast.info("Faça login para continuar");
      navigate("/auth", { state: { returnTo: "/plans" } });
      return;
    }

    setIsLoading(true);
    try {
      await createCheckout(priceId);
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error("Erro ao iniciar checkout. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const defaultText = tier === "elite" ? "Conhecer Elite" : "Conhecer Premium";

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleUpgrade}
      disabled={isLoading}
      className={cn(
        variant === "default" && "bg-primary hover:bg-primary/90 text-primary-foreground",
        className
      )}
    >
      {isLoading ? (
        <LoaderIcon className="h-4 w-4" size={16} />
      ) : (
        <>
          {showIcon && <CrownIcon className="h-4 w-4 mr-2" size={16} />}
          {children || defaultText}
        </>
      )}
    </Button>
  );
};
