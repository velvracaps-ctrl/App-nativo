import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useWorldCupMode } from "@/contexts/WorldCupModeContext";
import { useMascotContext } from "@/contexts/MascotContext";
import { haptic } from "@/lib/native";
import { 
  WCMapIcon, 
  WCDocumentIcon, 
  WCCalculatorIcon, 
  WCMeetupsIcon,
} from "@/components/icons/WorldCupIcons";
import {
  WCILiveIcon,
  WCITacticalRadarIcon,
  WCIFeedIcon,
  WCITeamsIcon,
} from "@/components/icons/WorldCupIntelligenceIcons";

export const WorldCupBottomNavigation = () => {
  const location = useLocation();
  const { isWorldCupMode, isTraveler } = useWorldCupMode();
  const { selectedMascot } = useMascotContext();

  if (!isWorldCupMode) return null;

  const currentTab = new URLSearchParams(location.search).get("tab");

  const travelerNav = [
    { icon: null as any, isMascot: true, label: "Copa", path: "/copa-2026", tabKey: null },
    { icon: WCMapIcon,        label: "Mapa",  path: "/copa-2026/viajante?cat=transport", tabKey: "viajante-transport" },
    { icon: WCDocumentIcon,   label: "Docs",  path: "/copa-2026/viajante?cat=safety",    tabKey: "viajante-safety"    },
    { icon: WCCalculatorIcon, label: "Tools", path: "/copa-2026/viajante",               tabKey: "viajante"           },
    { icon: WCMeetupsIcon,    label: "Bolão", path: "/copa-2026/bolao",     tabKey: "bolao" },
  ];

  const homeNav = [
    { icon: null as any, isMascot: true, label: "Copa", path: "/copa-2026", tabKey: null },
    { icon: WCILiveIcon,          label: "Live",     path: "/copa-2026/live",     tabKey: "live"     },
    { icon: WCITacticalRadarIcon, label: "Radar",    path: "/copa-2026/radar",    tabKey: "radar"    },
    { icon: WCIFeedIcon,          label: "Feed",     path: "/copa-2026/feed",     tabKey: "feed"     },
    { icon: WCITeamsIcon,         label: "Seleções", path: "/copa-2026/selecoes", tabKey: "selecoes" },
  ];

  const navItems = isTraveler ? travelerNav : homeNav;

  const activeIndex = navItems.findIndex((item) => {
    const itemPathname = item.path.split("?")[0];
    const itemHasQuery = item.path.includes("?tab=");
    if (itemHasQuery) {
      return location.pathname === "/copa-2026" && currentTab === item.tabKey;
    }
    if (item.path === "/copa-2026") {
      return location.pathname === "/copa-2026" && !currentTab;
    }
    return (
      location.pathname === itemPathname ||
      location.pathname.startsWith(itemPathname + "/")
    );
  });

  return (
    <nav
      className="fixed left-0 right-0 z-50 md:hidden flex justify-center px-3 pointer-events-none"
      style={{
        bottom: "calc(8px + env(safe-area-inset-bottom, 0px))",
      }}
      aria-label="Navegação Copa 2026"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={cn(
          "pointer-events-auto relative flex items-center gap-1 p-1.5 rounded-full",
          "bg-background/85 dark:bg-zinc-900/85 backdrop-blur-2xl backdrop-saturate-150",
          "border border-border/60",
          "shadow-[0_12px_36px_-12px_rgba(0,0,0,0.55),0_2px_0_0_hsl(0_0%_100%/0.04)_inset]",
          "w-full max-w-[calc(100vw-24px)]"
        )}
      >
        {/* Sliding active indicator */}
        {activeIndex >= 0 && (
          <motion.span
            aria-hidden
            className="absolute top-1.5 bottom-1.5 rounded-full bg-primary/15 ring-1 ring-primary/30"
            style={{ width: `calc((100% - 12px) / ${navItems.length})` }}
            animate={{
              left: `calc(6px + ((100% - 12px) / ${navItems.length}) * ${activeIndex})`,
            }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
          />
        )}

        {navItems.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={isActive ? "page" : undefined}
              onClick={() => {
                haptic(isActive ? "light" : "selection");
              }}
              className={cn(
                "relative z-10 flex flex-col items-center justify-center gap-0.5",
                "flex-1 min-w-0 h-12 rounded-full px-1",
                "transition-colors duration-200",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <div className="flex items-center justify-center w-6 h-6">
                {(item as any).isMascot ? (
                  <img
                    src={selectedMascot.image}
                    alt={selectedMascot.name}
                    className={cn(
                      "w-6 h-6 object-cover rounded-full transition-all duration-200",
                      isActive && "ring-2 ring-primary/60 shadow-[0_0_12px_-2px_hsl(var(--primary)/0.6)]"
                    )}
                  />
                ) : (
                  <item.icon
                    className="transition-all duration-200"
                    size={20}
                    strokeWidth={isActive ? 1.8 : 1.5}
                  />
                )}
              </div>
              <span
                className={cn(
                  "text-[10px] leading-none font-semibold tracking-tight truncate max-w-full",
                  isActive ? "opacity-100" : "opacity-80"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </motion.div>
    </nav>
  );
};
