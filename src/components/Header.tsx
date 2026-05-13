import { Link, useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationCenter } from "@/components/NotificationCenter";
import { HeaderStatusBar } from "@/components/HeaderStatusBar";
import { WorldCupModeToggle } from "@/components/WorldCupModeToggle";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useState, useRef, useLayoutEffect } from "react";
import { cn } from "@/lib/utils";
import { FEATURES, hasFeatureAccess, getUserTier, Feature } from "@/config/featurePlans";
import { UpgradeModal } from "@/components/UpgradeModal";
import { useTranslation } from "react-i18next";
import tipsterMaxLogo from "@/assets/tipstermax-logo.png";
import tipsterMaxLogoElite from "@/assets/tipstermax-logo-elite.png";
import {
  TargetIcon,
  TournamentIcon,
  CommunityIcon,
  DashboardIcon,
  TrendUpIcon,
  SparkleIcon,
  ChartIcon,
  ZapIcon,
  ProfileIcon,
  SettingsIcon,
  KeyIcon,
  MenuIcon,
  LogoutIcon,
  LoginIcon,
  LockIcon,
  ChevronDownIcon,
} from "@/components/icons";

const Header = () => {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const { subscriptionStatus, isAdmin } = useSubscription();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useLayoutEffect(() => {
    const node = headerRef.current;
    if (!node) return;
    const update = () => setHeaderHeight(node.getBoundingClientRect().height);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  const [upgradeModal, setUpgradeModal] = useState<{
    open: boolean;
    feature: Feature | null;
  }>({ open: false, feature: null });

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const userTier = getUserTier(subscriptionStatus.tier?.name);
  const isPremium = subscriptionStatus.tier?.name === "Premium" || isAdmin;
  const isElite = subscriptionStatus.tier?.name === "Elite" || isAdmin;
  // Elite-only logo swap: Pro/Premium e Free continuam com a logo padrão.
  const brandLogo = subscriptionStatus.tier?.name === "Elite" ? tipsterMaxLogoElite : tipsterMaxLogo;
  const isEliteBrand = subscriptionStatus.tier?.name === "Elite";

  const iconMap: Record<string, any> = {
    Trophy: TournamentIcon,
    Target: TargetIcon,
    Users: CommunityIcon,
    LayoutDashboard: DashboardIcon,
    TrendingUp: TrendUpIcon,
    Radio: ZapIcon,
    Sparkles: SparkleIcon,
    Code: ChartIcon,
    BarChart3: ChartIcon,
    Zap: ZapIcon,
  };

  const getFeatureName = (feature: Feature) =>
    t(`features.${feature.id}`, { defaultValue: feature.name });

  const isActiveRoute = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleFeatureClick = (feature: Feature, e?: React.MouseEvent) => {
    const hasAccess = hasFeatureAccess(feature, userTier);
    if (!hasAccess) {
      if (e) e.preventDefault();
      setUpgradeModal({ open: true, feature });
      return false;
    }
    return true;
  };

  return (
    <>
      {/* Spacer to preserve layout while header is fixed */}
      <div aria-hidden="true" style={{ height: headerHeight }} />
      <header
        ref={headerRef}
        className="fixed top-0 inset-x-0 z-50 w-full max-w-full border-b border-white/[0.06] bg-background/80 backdrop-blur-2xl backdrop-saturate-150 safe-top overflow-x-hidden shadow-[0_1px_0_hsl(0_0%_100%/0.04)_inset,0_8px_24px_-12px_hsl(0_0%_0%/0.5)]"
      >
      {/* Subtle gradient accent line on bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent pointer-events-none" />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 sm:h-16 items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <Link
              to="/"
              aria-label="TipsterMax — Home"
              className="group flex items-center gap-2.5 transition-all hover:opacity-95"
            >
              <div className="relative">
                <div
                  className={cn(
                    "absolute inset-0 rounded-xl blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-500",
                    isEliteBrand
                      ? "bg-[hsl(var(--elite-gold)/0.4)]"
                      : "bg-primary/30"
                  )}
                />
                <img
                  src={brandLogo}
                  alt="TipsterMax"
                  className={cn(
                    "relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover ring-1",
                    isEliteBrand
                      ? "ring-[hsl(var(--elite-gold)/0.35)] shadow-[0_6px_20px_-6px_hsl(var(--elite-gold)/0.55)]"
                      : "ring-white/[0.1] shadow-[0_6px_20px_-6px_hsl(var(--primary)/0.5)]"
                  )}
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[15px] sm:text-base font-bold tracking-tight text-foreground">
                  TipsterMax
                </span>
                <span className="hidden sm:block text-[9px] uppercase tracking-[0.18em] text-muted-foreground/70 mt-0.5 font-medium">
                  AI Sports Intelligence
                </span>
              </div>
            </Link>
            <div className="hidden lg:block h-6 w-px bg-border/60" />
            <HeaderStatusBar />
          </div>

          {/* Desktop Navigation — centered */}
          <nav className="hidden md:flex items-center gap-1 mx-auto">
            {FEATURES.filter(f => f.category === 'main').map((feature) => {
              const hasAccess = hasFeatureAccess(feature, userTier);
              const Icon = iconMap[feature.icon];
              const active = isActiveRoute(feature.path);

              return (
                <Link
                  key={feature.id}
                  to={feature.path}
                  onClick={(e) => {
                    if (!handleFeatureClick(feature, e)) {
                      e.preventDefault();
                    }
                  }}
                  className={cn(
                    "relative text-[13px] font-medium transition-all flex items-center gap-1.5 px-3 py-2 rounded-lg",
                    hasAccess
                      ? active
                        ? "text-primary bg-primary/10"
                        : "text-foreground/75 hover:text-foreground hover:bg-white/[0.04]"
                      : "text-muted-foreground/40 cursor-not-allowed"
                  )}
                >
                  {Icon && <Icon size={14} strokeWidth={1.75} />}
                  {getFeatureName(feature)}
                  {active && (
                    <span className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 h-[2px] w-6 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
                  )}
                </Link>
              );
            })}

            <Link
              to="/community?tab=batalhas"
              className={cn(
                "text-[13px] font-medium transition-all flex items-center gap-1.5 px-3 py-2 rounded-lg",
                "text-foreground/75 hover:text-foreground hover:bg-white/[0.04]"
              )}
            >
              <TournamentIcon size={14} strokeWidth={1.75} />
              {t('nav.tournaments')}
            </Link>

            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-[13px] font-medium h-9 px-3 rounded-lg text-foreground/75 hover:text-foreground hover:bg-white/[0.04]"
                  >
                    <SparkleIcon size={14} strokeWidth={1.75} className="text-primary" />
                    {t('nav.premium')}
                    <ChevronDownIcon size={11} strokeWidth={2} className="opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-background">
                  <DropdownMenuLabel>{t('nav.premiumFeatures')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  
                  {FEATURES.filter(f => f.category === 'premium' || f.category === 'advanced').map((feature) => {
                    const hasAccess = hasFeatureAccess(feature, userTier);
                    const Icon = iconMap[feature.icon];
                    
                    return (
                      <DropdownMenuItem
                        key={feature.id}
                        onClick={(e) => {
                          if (!handleFeatureClick(feature)) {
                            e.preventDefault();
                          } else {
                            navigate(feature.path);
                          }
                        }}
                        className={cn(
                          "cursor-pointer flex items-center gap-2",
                          !hasAccess && "opacity-60"
                        )}
                      >
                        {Icon && <Icon size={16} strokeWidth={1.5} />}
                        <span className="flex-1">{getFeatureName(feature)}</span>
                        {!hasAccess && (
                          <LockIcon size={12} className="text-accent" strokeWidth={1.5} />
                        )}
                        {feature.requiredTier === 'elite' && hasAccess && (
                          <Badge variant="secondary" className="text-xs">Elite</Badge>
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 pr-1 sm:pr-0">
            {/* Account dropdown moved here (right side) */}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="hidden md:inline-flex gap-1.5 text-[13px] font-medium h-9 px-2.5 rounded-lg text-foreground/75 hover:text-foreground hover:bg-white/[0.04]"
                  >
                    <ProfileIcon size={14} strokeWidth={1.75} />
                    <span className="hidden lg:inline">{t('nav.account')}</span>
                    <ChevronDownIcon size={11} strokeWidth={2} className="opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 bg-background">
                  <DropdownMenuLabel className="flex items-center justify-between">
                    {t('nav.account')}
                    {subscriptionStatus.tier && (
                      <Badge variant="secondary" className="text-xs">
                        {subscriptionStatus.tier.name}
                      </Badge>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="cursor-pointer">
                      <DashboardIcon size={16} strokeWidth={1.5} className="mr-2" />
                      {t('nav.dashboard')}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="cursor-pointer">
                      <ProfileIcon size={16} strokeWidth={1.5} className="mr-2" />
                      {t('nav.profile')}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/plans" className="cursor-pointer">
                      <SettingsIcon size={16} strokeWidth={1.5} className="mr-2" />
                      {t('nav.plans')}
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/admin" className="cursor-pointer text-accent">
                          <SettingsIcon size={16} strokeWidth={1.5} className="mr-2" />
                          {t('nav.adminDashboard')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => navigate("/partnership-keys?create=true")}
                        className="cursor-pointer text-primary"
                      >
                        <KeyIcon size={16} strokeWidth={1.5} className="mr-2" />
                        {t('nav.partnershipKeys')}
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <div className="hidden md:block h-6 w-px bg-border/60 mx-1" />

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              {/* Liquid Glass pill — agrupa ícones de ações rápidas (mobile + desktop) */}
              <div className="liquid-glass flex items-center gap-0.5 sm:gap-1 rounded-2xl px-1 py-1">
                <WorldCupModeToggle />
                {user && <NotificationCenter />}
                <LanguageSelector />
                <ThemeToggle />

                {/* Botão de menu mobile dentro da mesma pílula */}
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden h-9 w-9 rounded-xl text-foreground/85 hover:text-foreground hover:bg-white/[0.06]">
                    <MenuIcon size={20} strokeWidth={1.75} />
                  </Button>
                </SheetTrigger>
              </div>

              {user ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSignOut}
                  aria-label={t('nav.logout') as string}
                  className="hidden md:inline-flex h-9 w-9 rounded-lg text-foreground/70 hover:text-foreground hover:bg-white/[0.04]"
                >
                  <LogoutIcon size={16} strokeWidth={1.75} />
                </Button>
              ) : (
                <Link to="/auth" className="hidden md:inline-flex ml-1">
                  <Button variant="neon" size="sm" className="h-9 rounded-lg font-semibold">
                    <LoginIcon size={16} strokeWidth={1.5} className="mr-2" />
                    {t('nav.login')}
                  </Button>
                </Link>
              )}

              <SheetContent side="right" className="w-[280px] bg-background overflow-y-auto">
                <div className="flex flex-col gap-4 mt-8 pb-8">
                  {user && subscriptionStatus.tier && (
                    <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-sm font-medium truncate">{user.email}</p>
                      <Badge variant="secondary" className="mt-1">
                        {subscriptionStatus.tier.name}
                      </Badge>
                    </div>
                  )}

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-semibold px-2 mb-2">
                      {t('nav.main')}
                    </p>
                    {FEATURES.filter(f => f.category === 'main').map((feature) => {
                      const hasAccess = hasFeatureAccess(feature, userTier);
                      const Icon = iconMap[feature.icon];
                      
                      return (
                        <button
                          key={feature.id}
                          onClick={(e) => {
                            if (!handleFeatureClick(feature, e)) {
                              return;
                            }
                            navigate(feature.path);
                            setIsOpen(false);
                          }}
                          className={cn(
                            "flex items-center justify-between gap-2 text-base font-medium transition-colors py-2 px-2 rounded-md w-full text-left bg-transparent border-0",
                            hasAccess 
                              ? "text-foreground/80 hover:text-primary hover:bg-primary/10 cursor-pointer" 
                              : "text-muted-foreground/50 cursor-not-allowed"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            {Icon && <Icon size={16} strokeWidth={1.5} />}
                            {getFeatureName(feature)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {user && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground font-semibold px-2 mb-2">
                        {t('nav.premiumFeatures')}
                      </p>
                      {FEATURES.filter(f => f.category === 'premium' || f.category === 'advanced').map((feature) => {
                        const hasAccess = hasFeatureAccess(feature, userTier);
                        const Icon = iconMap[feature.icon];
                        
                        return (
                          <button
                            key={feature.id}
                            onClick={(e) => {
                              if (!handleFeatureClick(feature, e)) {
                                return;
                              }
                              navigate(feature.path);
                              setIsOpen(false);
                            }}
                            className={cn(
                              "flex items-center justify-between gap-2 text-base font-medium transition-colors py-2 px-2 rounded-md w-full text-left bg-transparent border-0",
                              hasAccess 
                                ? "text-foreground/80 hover:text-primary hover:bg-primary/10 cursor-pointer" 
                                : "text-muted-foreground/50 hover:bg-accent/5 cursor-pointer"
                            )}
                          >
                            <span className="flex items-center gap-2">
                              {Icon && <Icon size={16} strokeWidth={1.5} />}
                              {getFeatureName(feature)}
                            </span>
                            {!hasAccess && (
                              <Badge variant="outline" className="text-xs border-accent/50 text-accent">
                                <LockIcon size={12} strokeWidth={1.5} className="mr-1" />
                                {feature.requiredTier === 'elite' ? 'Elite' : 'Premium'}
                              </Badge>
                            )}
                            {hasAccess && feature.requiredTier === 'elite' && (
                              <Badge variant="secondary" className="text-xs">
                                Elite
                              </Badge>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {user && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground font-semibold px-2 mb-2">
                        {t('nav.account')}
                      </p>
                      <Link
                        to="/dashboard"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 text-base font-medium text-foreground/80 hover:text-primary transition-colors py-2 px-2 rounded-md hover:bg-primary/10"
                      >
                        <DashboardIcon size={16} strokeWidth={1.5} />
                        {t('nav.dashboard')}
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 text-base font-medium text-foreground/80 hover:text-primary transition-colors py-2 px-2 rounded-md hover:bg-primary/10"
                      >
                        <ProfileIcon size={16} strokeWidth={1.5} />
                        {t('nav.profile')}
                      </Link>
                      <Link
                        to="/plans"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 text-base font-medium text-foreground/80 hover:text-primary transition-colors py-2 px-2 rounded-md hover:bg-primary/10"
                      >
                        <SparkleIcon size={16} strokeWidth={1.5} />
                        {t('nav.plans')}
                      </Link>
                    </div>
                  )}

                  {isAdmin && (
                    <div className="space-y-1">
                      <p className="text-xs text-accent font-semibold px-2 mb-2">
                        {t('nav.administration')}
                      </p>
                      <Link
                        to="/admin"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 text-base font-medium text-accent hover:text-accent/80 transition-colors py-2 px-2 rounded-md hover:bg-accent/10"
                      >
                        <SettingsIcon size={16} strokeWidth={1.5} />
                        {t('nav.adminDashboard')}
                      </Link>
                      <button
                        onClick={() => {
                          navigate("/partnership-keys?create=true");
                          setIsOpen(false);
                        }}
                        className="flex items-center gap-2 text-base font-medium text-primary hover:text-primary/80 transition-colors py-2 px-2 rounded-md hover:bg-primary/10 w-full text-left bg-transparent border-0"
                      >
                        <KeyIcon size={16} strokeWidth={1.5} />
                        {t('nav.partnershipKeys')}
                      </button>
                    </div>
                  )}

                  <div className="pt-4 mt-auto border-t border-border/40">
                    {user ? (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          handleSignOut();
                          setIsOpen(false);
                        }}
                      >
                        <LogoutIcon size={16} strokeWidth={1.5} className="mr-2" />
                        {t('nav.logout')}
                      </Button>
                    ) : (
                      <Link to="/auth" onClick={() => setIsOpen(false)}>
                        <Button variant="neon" className="w-full">
                          <LoginIcon size={16} strokeWidth={1.5} className="mr-2" />
                          {t('nav.login')}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {upgradeModal.feature && (
        <UpgradeModal
          open={upgradeModal.open}
          onOpenChange={(open) => setUpgradeModal({ open, feature: null })}
          feature={upgradeModal.feature}
          currentTier={userTier}
        />
      )}
      </header>
    </>
  );
};

export default Header;
