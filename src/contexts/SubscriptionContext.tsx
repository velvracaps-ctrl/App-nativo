import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SubscriptionTier {
  name: string;
  priceId: string;
  productId: string;
  price: string;
}

export const SUBSCRIPTION_TIERS: Record<string, SubscriptionTier> = {
  premium: {
    name: 'Premium',
    priceId: 'price_1TVxjDB7UMtrGAl0bsYyGEAa',
    productId: 'prod_UUxedrUTebXD9k',
    price: 'R$ 49,90',
  },
  premiumAnnual: {
    name: 'Premium Anual',
    priceId: 'price_1TVxjmB7UMtrGAl0XRc2aN14',
    productId: 'prod_UUxfgM2qmSRIzJ',
    price: 'R$ 499,00',
  },
  elite: {
    name: 'Elite',
    priceId: 'price_1TVxkUB7UMtrGAl0Bq5JHKHu',
    productId: 'prod_UUxfph6eFR9nBk',
    price: 'R$ 199,90',
  },
};

export interface SubscriptionStatus {
  subscribed: boolean;
  productId?: string;
  subscriptionEnd?: string;
  tier?: SubscriptionTier;
  isAdmin?: boolean;
}

interface SubscriptionContextType {
  subscriptionStatus: SubscriptionStatus;
  loading: boolean;
  isAdmin: boolean;
  isElite: boolean;
  isPremium: boolean;
  tierMismatch: boolean;
  checkSubscription: () => Promise<void>;
  createCheckout: (priceId: string) => Promise<void>;
  manageSubscription: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus>({
    subscribed: false,
  });
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [roles, setRoles] = useState<string[]>([]);
  const [tierMismatch, setTierMismatch] = useState(false);
  const isCheckingRef = useRef(false);
  const lastCheckRef = useRef<number>(0);
  const initialCheckDoneRef = useRef(false);
  // Cache de user_roles para evitar múltiplas consultas (telas escuras durante carregamento)
  const rolesCacheRef = useRef<{
    userId: string | null;
    roles: string[];
    fetchedAt: number;
    inflight: Promise<string[]> | null;
  }>({ userId: null, roles: [], fetchedAt: 0, inflight: null });
  const ROLES_TTL_MS = 60_000; // 1 min

  // Busca roles uma única vez (com cache + deduplicação de requisições simultâneas)
  const fetchRolesCached = useCallback(
    async (userId: string, force = false): Promise<string[]> => {
      const cache = rolesCacheRef.current;
      const now = Date.now();
      const fresh =
        cache.userId === userId &&
        !force &&
        now - cache.fetchedAt < ROLES_TTL_MS;

      if (fresh) return cache.roles;
      if (cache.inflight && cache.userId === userId && !force) {
        return cache.inflight;
      }

      const promise = (async () => {
        const { data: rolesData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', userId);
        const list = rolesData?.map((r) => r.role as string) || [];
        rolesCacheRef.current = {
          userId,
          roles: list,
          fetchedAt: Date.now(),
          inflight: null,
        };
        return list;
      })();

      rolesCacheRef.current = {
        userId,
        roles: cache.userId === userId ? cache.roles : [],
        fetchedAt: cache.userId === userId ? cache.fetchedAt : 0,
        inflight: promise,
      };
      return promise;
    },
    []
  );

  // Verificação rápida apenas no banco (sem Stripe)
  const quickCheck = useCallback(async (userId: string) => {
    const roles = await fetchRolesCached(userId);
    const userIsAdmin = roles.includes('admin');
    const hasElite = roles.includes('elite');
    const hasPremium = roles.includes('premium');

    setIsAdmin(userIsAdmin);
    setRoles(roles);

    if (userIsAdmin) {
      setSubscriptionStatus({
        subscribed: true,
        productId: SUBSCRIPTION_TIERS.elite.productId,
        tier: SUBSCRIPTION_TIERS.elite,
        isAdmin: true,
      });
      return true;
    }

    if (hasElite || hasPremium) {
      setSubscriptionStatus({
        subscribed: true,
        productId: hasElite ? SUBSCRIPTION_TIERS.elite.productId : SUBSCRIPTION_TIERS.premium.productId,
        tier: hasElite ? SUBSCRIPTION_TIERS.elite : SUBSCRIPTION_TIERS.premium,
        isAdmin: false,
      });
      return true;
    }

    return false;
  }, [fetchRolesCached]);

  // Verificação completa (com Stripe) - lazy load
  const fullCheck = useCallback(async (session: any) => {
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        console.error('Stripe check error:', error);
        return;
      }

      let tier: SubscriptionTier | undefined;
      if (data.product_id) {
        tier = Object.values(SUBSCRIPTION_TIERS).find(
          t => t.productId === data.product_id
        );
      }

      setSubscriptionStatus({
        subscribed: data.subscribed,
        productId: data.product_id,
        subscriptionEnd: data.subscription_end,
        tier,
      });

      // Consistency check: reutiliza cache de roles (sem nova consulta se ainda fresh)
      try {
        const currentRoles = await fetchRolesCached(session.user.id);
        setRoles(currentRoles);

        const stripeTierName = tier?.name?.toLowerCase().includes('elite')
          ? 'elite'
          : tier?.name?.toLowerCase().includes('premium')
            ? 'premium'
            : null;

        const roleHasElite = currentRoles.includes('elite');
        const roleHasPremium = currentRoles.includes('premium');
        const roleHasAdmin = currentRoles.includes('admin');

        const mismatch =
          !roleHasAdmin &&
          ((stripeTierName === 'elite' && !roleHasElite) ||
            (stripeTierName === 'premium' && !roleHasPremium && !roleHasElite) ||
            (!stripeTierName && (roleHasElite || roleHasPremium) && !data.subscribed));

        setTierMismatch(mismatch);
        if (mismatch) {
          console.warn('[Subscription] Tier mismatch detectado', {
            stripeTier: stripeTierName,
            roles: currentRoles,
            subscribed: data.subscribed,
          });
        }
      } catch (consistencyErr) {
        console.error('Consistency check error:', consistencyErr);
      }
    } catch (stripeError) {
      console.error('Stripe API error:', stripeError);
    }
  }, [fetchRolesCached]);

  const checkSubscription = useCallback(async () => {
    const now = Date.now();
    if (isCheckingRef.current || (now - lastCheckRef.current) < 5000) {
      return;
    }
    
    isCheckingRef.current = true;
    lastCheckRef.current = now;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setSubscriptionStatus({ subscribed: false });
        setIsAdmin(false);
        setRoles([]);
        rolesCacheRef.current = { userId: null, roles: [], fetchedAt: 0, inflight: null };
        setLoading(false);
        isCheckingRef.current = false;
        return;
      }

      // Quick check primeiro (rápido)
      const hasRole = await quickCheck(session.user.id);
      setLoading(false);

      // Se não tem role no banco, verificar Stripe em background com delay mínimo
      if (!hasRole && !initialCheckDoneRef.current) {
        initialCheckDoneRef.current = true;
        // Delay de 50ms (era 100ms) para não bloquear UI
        setTimeout(() => fullCheck(session), 50);
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
      setSubscriptionStatus({ subscribed: false });
      setLoading(false);
    } finally {
      isCheckingRef.current = false;
    }
  }, [quickCheck, fullCheck]);

  const createCheckout = async (priceId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      throw new Error('You must be logged in to subscribe');
    }

    const { data, error } = await supabase.functions.invoke('create-checkout', {
      body: { priceId },
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (error) throw error;
    if (data?.url) {
      window.open(data.url, '_blank');
    }
  };

  const manageSubscription = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      throw new Error('You must be logged in to manage subscription');
    }

    const { data, error } = await supabase.functions.invoke('customer-portal', {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (error) throw error;
    if (data?.url) {
      window.open(data.url, '_blank');
    }
  };

  useEffect(() => {
    checkSubscription();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        // Reset lastCheck to allow immediate check after sign in
        lastCheckRef.current = 0;
        // Invalida cache de roles ao trocar de sessão
        rolesCacheRef.current = { userId: null, roles: [], fetchedAt: 0, inflight: null };
        checkSubscription();
      } else if (event === 'SIGNED_OUT') {
        setSubscriptionStatus({ subscribed: false });
        setIsAdmin(false);
        setRoles([]);
        rolesCacheRef.current = { userId: null, roles: [], fetchedAt: 0, inflight: null };
      }
    });

    // Check every 60 seconds instead of constantly
    const interval = setInterval(checkSubscription, 60000);

    return () => {
      subscription.unsubscribe();
      clearInterval(interval);
    };
  }, [checkSubscription]);

  return (
    <SubscriptionContext.Provider value={{
      subscriptionStatus,
      loading,
      isAdmin,
      isElite: isAdmin || roles.includes('elite') || subscriptionStatus.tier?.name?.toLowerCase().includes('elite') === true,
      isPremium: isAdmin || roles.includes('elite') || roles.includes('premium') || subscriptionStatus.subscribed === true,
      tierMismatch,
      checkSubscription,
      createCheckout,
      manageSubscription,
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
