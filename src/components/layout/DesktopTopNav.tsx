import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { supabase } from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import {
  HomeIcon,
  NewsIcon,
  CommunityIcon,
  ProfileIcon,
  SparkleIcon,
  ZapIcon,
  ChartIcon,
  RadioIcon,
  KeyIcon,
  ChevronDownIcon,
} from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import premiumIcon from "@/assets/premium-icon.png";

/**
 * Top nav exclusivo para desktop/web (md+). No mobile/nativo fica oculto e
 * o usuário continua usando o BottomNavigation.
 */
export const DesktopTopNav = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { subscriptionStatus, isAdmin } = useSubscription();
  const [hasEliteRole, setHasEliteRole] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setHasEliteRole(false);
      return;
    }
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .then(({ data }) => {
        if (cancelled) return;
        const roles = (data || []).map((r: any) => r.role);
        setHasEliteRole(roles.includes("elite") || roles.includes("admin"));
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const tierName = subscriptionStatus.tier?.name?.toLowerCase() || "";
  const showElite =
    isAdmin || hasEliteRole || (subscriptionStatus.subscribed && tierName.includes("elite"));

  const eliteItems = [
    { Icon: SparkleIcon, label: "Apostas Premium", path: "/premium-bets" },
    { Icon: ChartIcon, label: "Análises Avançadas", path: "/advanced-analytics" },
    { Icon: RadioIcon, label: "Áudio Elite", path: "/audio" },
    { Icon: KeyIcon, label: "Chaves de Parceria", path: "/partnership-keys" },
  ];
  const eliteActive = eliteItems.some((i) => pathname.startsWith(i.path));

  const items = [
    { Icon: HomeIcon, label: t("nav.home"), path: "/" },
    { Icon: NewsIcon, label: t("nav.news"), path: "/news" },
    { Icon: null, label: t("nav.premium"), path: "/marketplace", img: premiumIcon },
    { Icon: CommunityIcon, label: t("nav.community"), path: "/community" },
    { Icon: ProfileIcon, label: t("nav.profile"), path: user ? "/profile" : "/auth" },
  ];

  return (
    <header
      className="hidden md:flex fixed top-0 left-0 right-0 z-40 h-14 items-center justify-between px-6 border-b border-white/[0.06] bg-background/80 backdrop-blur-xl"
    >
      <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
        <span className="text-primary">●</span> TipsterMax
      </Link>
      <nav className="flex items-center gap-1">
        {items.map((item) => {
          const active = pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                active
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
              )}
            >
              {item.img ? (
                <img src={item.img} alt="" className="h-5 w-5" />
              ) : item.Icon ? (
                <item.Icon size={18} strokeWidth={active ? 2 : 1.5} />
              ) : null}
              <span>{item.label}</span>
            </Link>
          );
        })}
        {showElite && (
          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors outline-none",
                eliteActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
              )}
            >
              <ZapIcon size={18} strokeWidth={eliteActive ? 2 : 1.5} />
              <span>Elite</span>
              <ChevronDownIcon size={14} strokeWidth={1.5} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Ferramentas Elite
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {eliteItems.map((item) => (
                <DropdownMenuItem key={item.path} asChild>
                  <Link to={item.path} className="flex items-center gap-2 cursor-pointer">
                    <item.Icon size={16} strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </nav>
    </header>
  );
};

export default DesktopTopNav;