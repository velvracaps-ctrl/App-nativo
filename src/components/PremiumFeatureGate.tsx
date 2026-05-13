import { ReactNode, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { PremiumPaywall } from "./PremiumPaywall";
import { supabase } from "@/integrations/supabase/client";

interface PremiumFeatureGateProps {
  children: ReactNode;
  feature: string;
  description: string;
  benefits?: string[];
  requiredTier?: "premium" | "elite";
  fallback?: ReactNode;
  variant?: "card" | "overlay" | "inline";
}

export const PremiumFeatureGate = ({
  children,
  feature,
  description,
  benefits,
  requiredTier = "premium",
  fallback,
  variant = "card",
}: PremiumFeatureGateProps) => {
  const { user, loading: authLoading } = useAuth() as any;
  const { subscriptionStatus, loading: subLoading, isAdmin } = useSubscription();
  const [hasRoleAccess, setHasRoleAccess] = useState<boolean | null>(null);

  // Verificar roles diretamente no banco de dados
  useEffect(() => {
    let cancelled = false;
    const checkRoles = async () => {
      if (!user) {
        if (!cancelled) setHasRoleAccess(null);
        return;
      }

      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      if (cancelled) return;
      const roles = (data || []).map((r: any) => r.role);
      const hasAccess = roles.includes('admin') ||
                       roles.includes('elite') ||
                       (requiredTier === 'premium' && roles.includes('premium'));
      setHasRoleAccess(hasAccess);
    };

    checkRoles();
    return () => { cancelled = true; };
  }, [user, requiredTier]);

  // Verificar se o usuário tem o nível necessário
  const hasAccess = () => {
    if (isAdmin) return true;
    if (hasRoleAccess) return true;

    if (!subscriptionStatus.subscribed) return false;
    const tierName = subscriptionStatus.tier?.name?.toLowerCase() || '';
    if (requiredTier === "elite") {
      return tierName.includes("elite");
    }
    return tierName.includes("premium") || tierName.includes("elite");
  };

  // Enquanto auth, subscription ou roles ainda carregam, NÃO mostrar paywall
  // (evita flash de cadeado em usuários Elite). Mostra o conteúdo otimisticamente.
  if (authLoading || subLoading || (user && hasRoleAccess === null)) {
    return <>{children}</>;
  }

  if (hasAccess()) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <PremiumPaywall
      feature={feature}
      description={description}
      benefits={benefits}
      variant={variant}
    />
  );
};
