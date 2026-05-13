import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useWorldCupMode } from "@/contexts/WorldCupModeContext";
import {
  WCMeetupsIcon,
  WCGridIcon,
  WCAwardIcon,
  WCMedalIcon,
  WCStarIcon,
  WCUserIcon,
  WCTicketIcon,
  WCBuildingIcon,
  WCPinIcon,
  WCLanguagesIcon,
  WCShieldAlertIcon,
  WCUsersIcon,
  ExitModeIcon,
} from "@/components/icons/WorldCupIcons";
import {
  WCILiveIcon,
  WCITacticalRadarIcon,
  WCIProbabilityIcon,
  WCIFeedIcon,
  WCITeamsIcon,
  WCIPulseIcon,
} from "@/components/icons/WorldCupIntelligenceIcons";
import { WorldCupThemeToggle } from "@/components/worldcup/WorldCupThemeToggle";
import { WorldCupModeSwitcher } from "@/components/worldcup/WorldCupModeSwitcher";

/**
 * Top nav do Modo Copa 2026 — funciona tanto em desktop quanto em mobile/PWA.
 * - md+: layout horizontal com labels.
 * - mobile: brand fixo + chips de ferramentas com scroll horizontal.
 * Respeita safe-area-inset-top para nativo/PWA.
 */
export const WorldCupDesktopTopNav = () => {
  const { pathname, search } = useLocation();
  const { isWorldCupMode, isTraveler, disableWorldCupMode } = useWorldCupMode();

  if (!isWorldCupMode) return null;

  const currentTab = new URLSearchParams(search).get("tab");

  type Item = {
    Icon: any;
    label: string;
    path: string;
    tabKey?: string | null;
  };

  const homeItems: Item[] = [
    { Icon: WCILiveIcon,          label: "Live",      path: "/copa-2026/live"      },
    { Icon: WCITacticalRadarIcon, label: "Radar",     path: "/copa-2026/radar"     },
    { Icon: WCIPulseIcon,         label: "Jogos",     path: "/copa-2026/jogos"     },
    { Icon: WCIProbabilityIcon,   label: "Simulador", path: "/copa-2026/simulator" },
    { Icon: WCIFeedIcon,          label: "Feed",      path: "/copa-2026/feed"      },
    { Icon: WCITeamsIcon,         label: "Seleções",  path: "/copa-2026/selecoes"  },
    { Icon: WCGridIcon,           label: "Grupos",    path: "/copa-2026/grupos"    },
    { Icon: WCAwardIcon,          label: "Mata-mata", path: "/copa-2026/mata-mata" },
    { Icon: WCMeetupsIcon,        label: "Bolão",     path: "/copa-2026/bolao"     },
    { Icon: WCMedalIcon,          label: "Ranking",   path: "/copa-2026/ranking"   },
    { Icon: WCStarIcon,           label: "Badges",    path: "/copa-2026/badges"    },
    { Icon: WCUserIcon,           label: "Perfil",    path: "/copa-2026/perfil-previsoes" },
  ];

  const travelerItems: Item[] = [
    { Icon: WCTicketIcon,      label: "Ingressos", path: "/copa-2026/viajante/ingressos" },
    { Icon: WCBuildingIcon,    label: "Estádio",   path: "/copa-2026/viajante/estadio"   },
    { Icon: WCPinIcon,         label: "Cidades",   path: "/copa-2026/viajante/cidades"   },
    { Icon: WCLanguagesIcon,   label: "Frases",    path: "/copa-2026/viajante/frases"    },
    { Icon: WCUsersIcon,       label: "Tribo",     path: "/copa-2026/viajante/tribo"     },
    { Icon: WCShieldAlertIcon, label: "SOS",       path: "/copa-2026/viajante/sos"       },
  ];

  const items = isTraveler ? travelerItems : homeItems;

  const isItemActive = (item: Item) => {
    const base = item.path.split("?")[0];
    const hasQuery = item.path.includes("?tab=");
    if (hasQuery) {
      return pathname === "/copa-2026" && currentTab === item.tabKey;
    }
    return pathname === base || pathname.startsWith(base + "/");
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-40",
        "border-b border-white/[0.06] bg-background/85 backdrop-blur-xl",
        "safe-area-top",
      )}
    >
      {/* ── DESKTOP (md+) ───────────────────────────────────────── */}
      <div className="hidden md:flex h-14 items-center justify-between px-6">
        {/* Switcher Casa/Viajante substitui o brand "Copa 2026" */}
        <WorldCupModeSwitcher variant="inline" />
        <nav className="flex items-center gap-1">
          {items.map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                  active
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]",
                )}
              >
                <item.Icon size={18} strokeWidth={active ? 1.8 : 1.5} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-0.5">
          <WorldCupThemeToggle />
          <button
            type="button"
            onClick={disableWorldCupMode}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground/60 hover:text-foreground hover:bg-white/[0.05] transition-colors"
            aria-label="Sair do Modo Copa"
            title="Sair do Modo Copa"
          >
            <ExitModeIcon size={15} strokeWidth={1.4} />
          </button>
        </div>
      </div>

      {/* ── MOBILE / PWA ────────────────────────────────────────── */}
      <div className="md:hidden">
        {/* Linha 1: ações discretas (sem brand, deixa espaço para o switcher central) */}
        <div className="flex h-10 items-center justify-end gap-0.5 px-2">
          <WorldCupThemeToggle />
          <button
            type="button"
            onClick={disableWorldCupMode}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground/60 hover:text-foreground hover:bg-white/[0.05] active:bg-white/[0.08] transition-colors"
            aria-label="Sair do Modo Copa"
            title="Sair do Modo Copa"
          >
            <ExitModeIcon size={14} strokeWidth={1.4} />
          </button>
        </div>
        {/* Linha 2: chips de ferramentas (scroll horizontal) */}
        <nav
          className="flex items-center gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Ferramentas da Copa"
        >
          {items.map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
                  active
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-border/40 bg-background/60 text-muted-foreground hover:text-foreground",
                )}
              >
                <item.Icon size={14} strokeWidth={active ? 1.8 : 1.5} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default WorldCupDesktopTopNav;