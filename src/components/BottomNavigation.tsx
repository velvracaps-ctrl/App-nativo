import React, { useState } from "react";
import premiumIcon from "@/assets/premium-icon.png";
import eliteBadge from "@/assets/elite-badge.png";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { cn } from "@/lib/utils";
import { UpgradeModal } from "@/components/UpgradeModal";
import { FEATURES, hasFeatureAccess, getUserTier } from "@/config/featurePlans";
import { useTranslation } from "react-i18next";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { Badge } from "@/components/ui/badge";
import { useHaptics } from "@/hooks/useHaptics";
import { 
  HomeIcon, 
  ProfileIcon, 
  CommunityIcon, 
  NewsIcon 
} from "@/components/icons";

interface RippleStyle {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const BottomNavigation = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const tap = useHaptics();
  const [ripples, setRipples] = useState<{ [key: string]: RippleStyle[] }>({});
  const [upgradeModal, setUpgradeModal] = useState<{
    open: boolean;
    feature: typeof FEATURES[0] | null;
  }>({ open: false, feature: null });

  const userTier = getUserTier(subscriptionStatus.tier?.name);
  const isElite = userTier === "elite";
  const { unreadCount } = useUnreadMessages();

  // Fetch user profile for avatar
  const { data: profile } = useQuery({
    queryKey: ['profile-nav', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('profiles')
        .select('avatar_url, full_name')
        .eq('id', user.id)
        .single();
      return data;
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
  });

  const navItems = [
    { Icon: HomeIcon, label: t('nav.home'), path: "/", feature: FEATURES.find(f => f.id === 'matches')!, isProfile: false },
    { 
      Icon: NewsIcon, 
      label: t('nav.news'), 
      path: "/news", 
      feature: FEATURES.find(f => f.id === 'matches')!,
      isProfile: false
    },
    { 
      Icon: null, 
      customIcon: isElite ? eliteBadge : premiumIcon,
      label: isElite ? "Elite" : t('nav.premium'),
      path: "/marketplace", 
      feature: FEATURES.find(f => f.id === 'premium_predictions')!,
      isProfile: false
    },
    { 
      Icon: CommunityIcon, 
      label: t('nav.community'), 
      path: "/community", 
      feature: FEATURES.find(f => f.id === 'community')!,
      isProfile: false
    },
    { Icon: ProfileIcon, label: t('nav.profile'), path: user ? "/profile" : "/auth", feature: null, isProfile: true },
  ].filter(Boolean);

  const handleNavClick = (item: typeof navItems[0], e: React.MouseEvent<HTMLAnchorElement>) => {
    // Feedback háptico em todo toque na barra inferior (sensação nativa)
    tap("selection");
    if (!item.feature) return;
    
    const hasAccess = hasFeatureAccess(item.feature, userTier);
    if (!hasAccess) {
      e.preventDefault();
      tap("warning");
      setUpgradeModal({ open: true, feature: item.feature });
    }
  };

  // Index do item Pro (centro)
  const proIndex = 2;

  return (
    <>
      <nav 
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/75 dark:bg-white/95 backdrop-blur-2xl backdrop-saturate-200 border-t border-white/[0.08] shadow-[0_-1px_0_hsl(0_0%_100%/0.05)_inset,0_-12px_40px_-12px_rgba(0,0,0,0.7)]"
        style={{ 
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          width: '100%',
          maxWidth: '100vw',
        }}
      >
        {/* Top accent gradient line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent pointer-events-none z-10" />
        {/* Wave effect on top border - larger and seamless */}
        <svg
          className="absolute -top-6 left-0 right-0 w-full h-7 pointer-events-none drop-shadow-[0_-4px_8px_rgba(0,0,0,0.08)] dark:drop-shadow-[0_-4px_8px_rgba(0,0,0,0.15)]"
          viewBox="0 0 400 28"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: '100%', overflow: 'hidden' }}
        >
          {/* Fill - white in dark mode, native background in light mode */}
          <path
            d="M0,28 L0,28 L130,28 C155,28 165,0 200,0 C235,0 245,28 270,28 L400,28 L400,28 Z"
            className="fill-background dark:fill-white/95"
          />
          {/* Border only along the top contour (doesn't cut through the wave) */}
          <path
            d="M0 28 H130 C155 28 165 0 200 0 C235 0 245 28 270 28 H400"
            className="fill-none stroke-border/30 dark:stroke-gray-200/30"
            strokeWidth="1"
          />
        </svg>
        <div className="flex items-center justify-around h-14 px-1 max-w-full">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            const hasAccess = !item.feature || hasFeatureAccess(item.feature, userTier);
            const isPro = index === proIndex;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={(e) => handleNavClick(item, e)}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 flex-1 h-full",
                  "transition-all duration-200 ease-out",
                  "active:scale-[0.96]",
                  !hasAccess && "opacity-35",
                  isPro && "-mt-5"
                )}
              >
                {item.isProfile && user && profile?.avatar_url ? (
                  <div className="relative">
                    <Avatar className={cn(
                      "transition-all duration-200",
                      isActive
                        ? isElite
                          ? "ring-2 ring-[hsl(var(--elite-gold))] ring-offset-1 ring-offset-background dark:ring-offset-white shadow-[0_0_18px_-2px_hsl(var(--elite-gold)/0.55)]"
                          : "ring-2 ring-primary dark:ring-primary ring-offset-1 ring-offset-background dark:ring-offset-white shadow-[0_0_18px_-2px_hsl(var(--primary)/0.55)]"
                        : "",
                      "h-8 w-8"
                    )}>
                      <AvatarImage src={profile.avatar_url} alt={profile.full_name || "Perfil"} />
                      <AvatarFallback className="text-[10px] bg-muted">
                        <ProfileIcon size={16} />
                      </AvatarFallback>
                    </Avatar>
                    {unreadCount > 0 && (
                      <Badge 
                        variant="destructive" 
                        className="absolute -top-1 -right-1 h-4 min-w-4 p-0.5 text-[9px] flex items-center justify-center animate-pulse"
                      >
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </Badge>
                    )}
                  </div>
                ) : item.customIcon ? (
                  <div className={cn(
                    "flex items-center justify-center transition-all duration-200 relative",
                    isPro && "rounded-full p-1"
                  )}>
                    {/* Glow effect */}
                    <div className={cn(
                      "absolute inset-0 rounded-full blur-xl transition-opacity duration-300",
                      isActive && isElite
                        ? "bg-[radial-gradient(circle_at_center,hsl(var(--elite-gold)/0.65),transparent_70%)]"
                        : "bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.55),transparent_70%)]",
                      isActive ? "opacity-100" : "opacity-70"
                    )} />
                    <img 
                      src={item.customIcon} 
                      alt={item.label}
                      className={cn(
                        "transition-all duration-200 rounded-lg relative z-10",
                        isPro ? "h-12 w-12" : "h-7 w-7",
                        isActive
                          ? isElite
                            ? "ring-2 ring-[hsl(var(--elite-gold))] ring-offset-1 ring-offset-background drop-shadow-[0_4px_14px_hsl(var(--elite-gold)/0.6)]"
                            : "ring-2 ring-emerald-400 ring-offset-1 ring-offset-background drop-shadow-[0_4px_14px_hsl(var(--primary)/0.55)]"
                          : "drop-shadow-[0_4px_14px_hsl(var(--primary)/0.55)]"
                      )}
                    />
                  </div>
                ) : (
                  <div className={cn(
                    "flex items-center justify-center transition-all duration-200 relative rounded-xl",
                    isActive && (isElite
                      ? "bg-[hsl(var(--elite-gold)/0.12)] shadow-[inset_0_0_0_1px_hsl(var(--elite-gold)/0.3),0_0_18px_-6px_hsl(var(--elite-gold)/0.55)] px-2.5 py-1"
                      : "bg-primary/10 shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.25),0_0_18px_-6px_hsl(var(--primary)/0.55)] px-2.5 py-1"),
                    isPro && "bg-primary/10 rounded-full p-2"
                  )}>
                    {item.Icon && (
                      <item.Icon 
                        className={cn(
                          "transition-all duration-200",
                          isActive 
                            ? isElite
                              ? "text-[hsl(var(--elite-gold))] drop-shadow-[0_0_8px_hsl(var(--elite-gold)/0.6)]"
                              : "text-primary dark:text-primary drop-shadow-[0_0_8px_hsl(var(--primary)/0.55)]"
                            : "text-muted-foreground dark:text-gray-600"
                        )} 
                        size={isPro ? 32 : 26}
                        strokeWidth={isActive ? 2 : 1.5}
                      />
                    )}
                  </div>
                )}
                <span className={cn(
                  "text-[10px] leading-tight tracking-wide transition-colors duration-200",
                  isActive
                    ? isElite
                      ? "text-[hsl(var(--elite-gold))] font-semibold"
                      : "text-primary dark:text-primary font-semibold"
                    : "text-muted-foreground dark:text-gray-600"
                )}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
      
      {upgradeModal.feature && (
        <UpgradeModal
          open={upgradeModal.open}
          onOpenChange={(open) => setUpgradeModal({ open, feature: null })}
          feature={upgradeModal.feature}
          currentTier={userTier}
        />
      )}
    </>
  );
};
