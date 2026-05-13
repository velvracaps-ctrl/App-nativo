import { cn } from "@/lib/utils";

/**
 * ════════════════════════════════════════════════════════════════
 *  WORLD CUP 2026 — INTELLIGENCE ICON LANGUAGE (TipsterMax)
 * ════════════════════════════════════════════════════════════════
 *
 *  Sistema de ícones proprietário para o "Modo Copa 2026".
 *  Inspiração: Apple VisionOS, Tesla UI, Stripe, Linear, Bloomberg.
 *
 *  DNA visual compartilhado por TODOS os ícones:
 *  • viewBox 24×24, stroke 1.5, round caps + round joins
 *  • Construção sobre grid radial (raios 4 / 7 / 10 a partir do centro)
 *  • currentColor exclusivo — temas/acentos via Tailwind
 *  • Camadas de profundidade por opacidade: 1.0 (núcleo) / 0.6 (estrutura) / 0.35 (aura)
 *  • Motivos recorrentes: arco de radar, ponto-núcleo, sweep diagonal, anel orbital
 *
 *  Use sempre `text-primary` / `text-foreground` para colorir, nunca
 *  fills hard-coded. Os ícones suportam micro-animações via classes
 *  utilitárias (radar-sweep, pulse-core, breathe).
 */

interface IntelIconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

const Svg = ({
  size = 24,
  className,
  children,
}: {
  size?: number;
  className?: string;
  children: React.ReactNode;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("text-current", className)}
  >
    {children}
  </svg>
);

/* ───────────────────────────── 1. Home / Hub ───────────────────────────── */
export const WCIHomeIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.35} />
    <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.6} />
    <path d="M12 8.5L15 12L12 15.5L9 12Z" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 2. Live Matches ─────────────────────────── */
export const WCILiveIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.3} />
    <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.55} />
    <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 3. AI Core ──────────────────────────────── */
export const WCIAICoreIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <path
      d="M12 3.5L19 7.5V15.5L12 19.5L5 15.5V7.5L12 3.5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.55}
    />
    <circle cx="12" cy="11.5" r="2.6" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="11.5" r="0.9" fill="currentColor" />
    <circle cx="6.5" cy="9" r="0.7" fill="currentColor" opacity={0.7} />
    <circle cx="17.5" cy="9" r="0.7" fill="currentColor" opacity={0.7} />
    <circle cx="12" cy="18" r="0.7" fill="currentColor" opacity={0.7} />
  </Svg>
);

/* ───────────────────────────── 4. Momentum ─────────────────────────────── */
export const WCIMomentumIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <path
      d="M4 17C6.5 13 9 11 12 10C15 9 17.5 9.5 20 6.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path d="M15.5 6.5H20V11" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="4" cy="17" r="1.1" fill="currentColor" />
    <circle cx="11.5" cy="10.5" r="0.7" fill="currentColor" opacity={0.6} />
  </Svg>
);

/* ───────────────────────────── 5. Tactical Radar ───────────────────────── */
export const WCITacticalRadarIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.35} />
    <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.55} />
    <path d="M12 12L18.5 8" stroke="currentColor" strokeWidth={strokeWidth} />
    <path
      d="M12 12C12 8.5 14.5 6 18 6"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.4}
    />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" />
    <circle cx="8" cy="15" r="0.7" fill="currentColor" opacity={0.7} />
  </Svg>
);

/* ───────────────────────────── 6. Intelligence Feed ────────────────────── */
export const WCIFeedIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="6" cy="7" r="1.2" fill="currentColor" />
    <circle cx="6" cy="12" r="1.2" fill="currentColor" opacity={0.7} />
    <circle cx="6" cy="17" r="1.2" fill="currentColor" opacity={0.45} />
    <path d="M10 7H19" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M10 12H17" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M10 17H15" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.45} />
  </Svg>
);

/* ───────────────────────────── 7. Match Energy ─────────────────────────── */
export const WCIEnergyIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.4} />
    <path
      d="M13 5L8 13H12L11 19L16 11H12L13 5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
  </Svg>
);

/* ───────────────────────────── 8. Alerts ───────────────────────────────── */
export const WCIAlertIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.3} />
    <path
      d="M8 14C8 10.5 9.8 8.5 12 8.5C14.2 8.5 16 10.5 16 14H8Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path d="M10.5 16.5H13.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="6.5" r="0.9" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 9. Narrative Engine ─────────────────────── */
export const WCINarrativeIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <path
      d="M4 6C6 5 8.5 5 12 6C15.5 5 18 5 20 6V18C18 17 15.5 17 12 18C8.5 17 6 17 4 18V6Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.55}
    />
    <path d="M12 6V18" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.4} />
    <circle cx="12" cy="12" r="1.8" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="0.7" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 10. National Teams ──────────────────────── */
export const WCITeamsIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <circle cx="12" cy="5.5" r="1.6" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="6" cy="15.5" r="1.6" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="18" cy="15.5" r="1.6" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="0.9" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 11. Fan Mode ────────────────────────────── */
export const WCIFanIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="9" cy="12" r="1.2" fill="currentColor" />
    <path
      d="M12 8C13.5 9 14 10.5 14 12C14 13.5 13.5 15 12 16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.7}
    />
    <path
      d="M15 6C17.5 7.5 18.5 9.5 18.5 12C18.5 14.5 17.5 16.5 15 18"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.45}
    />
    <path d="M5.5 9.5V14.5" stroke="currentColor" strokeWidth={strokeWidth} />
  </Svg>
);

/* ───────────────────────────── 12. Traveler Mode ───────────────────────── */
export const WCITravelerIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.45} />
    <path d="M12 3.5V5.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M12 18.5V20.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M3.5 12H5.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M18.5 12H20.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M9 15L11.5 11L15 9L12.5 13L9 15Z" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="0.7" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 13. Live Tracking ───────────────────────── */
export const WCITrackingIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.45} />
    <path d="M12 3.5V6" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M12 18V20.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M3.5 12H6" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M18 12H20.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="0.9" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 14. Psychological Pressure ──────────────── */
export const WCIPressureIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <path
      d="M4 8C6.5 11 8.5 12 12 12C15.5 12 17.5 11 20 8"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.35}
    />
    <path
      d="M5.5 11.5C7.5 13.5 9.5 14.5 12 14.5C14.5 14.5 16.5 13.5 18.5 11.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.6}
    />
    <path
      d="M7 15C8.5 16.5 10 17 12 17C14 17 15.5 16.5 17 15"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <circle cx="12" cy="19" r="0.9" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 15. Chaos Meter ─────────────────────────── */
export const WCIChaosIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <ellipse
      cx="12"
      cy="12"
      rx="9"
      ry="3.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.5}
      transform="rotate(60 12 12)"
    />
    <ellipse
      cx="12"
      cy="12"
      rx="9"
      ry="3.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.5}
      transform="rotate(-60 12 12)"
    />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 16. Community ───────────────────────────── */
export const WCICommunityIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <path d="M12 5L18 17H6L12 5Z" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.45} />
    <circle cx="12" cy="5" r="1.6" stroke="currentColor" strokeWidth={strokeWidth} fill="hsl(var(--background))" />
    <circle cx="6" cy="17" r="1.6" stroke="currentColor" strokeWidth={strokeWidth} fill="hsl(var(--background))" />
    <circle cx="18" cy="17" r="1.6" stroke="currentColor" strokeWidth={strokeWidth} fill="hsl(var(--background))" />
    <circle cx="12" cy="12.5" r="0.8" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 17. Elite World Cup ─────────────────────── */
export const WCIEliteIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <path
      d="M12 3.5L20 12L12 20.5L4 12L12 3.5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.55}
    />
    <path d="M12 7.5L16 12L12 16.5L8 12L12 7.5Z" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 18. Probability Engine ──────────────────── */
export const WCIProbabilityIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <path
      d="M4 18C6.5 18 7.5 7 12 7C16.5 7 17.5 18 20 18"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path d="M4 18H20" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.45} />
    <circle cx="12" cy="7" r="1.1" fill="currentColor" />
    <path d="M8 18V20" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path d="M16 18V20" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </Svg>
);

/* ───────────────────────────── 19. Match Pulse ─────────────────────────── */
export const WCIPulseIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.35} />
    <path
      d="M3.5 12H7L9 8L12 16L14.5 10L17 12H20.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
  </Svg>
);

/* ───────────────────────────── 20. Stadiums ────────────────────────────── */
export const WCIStadiumIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <ellipse cx="12" cy="12" rx="9" ry="6" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.55} />
    <ellipse cx="12" cy="12" rx="5" ry="3.2" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M12 9V15" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.45} />
    <circle cx="12" cy="12" r="0.9" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 21. Highlights ──────────────────────────── */
export const WCIHighlightsIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.4} />
    <path
      d="M10 8.5L16 12L10 15.5V8.5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </Svg>
);

/* ───────────────────────────── 22. Daily Intelligence ──────────────────── */
export const WCIDailyIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <path d="M3.5 15.5H20.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path
      d="M5.5 15.5C5.5 11.9 8.4 9 12 9C15.6 9 18.5 11.9 18.5 15.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path d="M12 5V7" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M5 8L6.4 9.4" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M19 8L17.6 9.4" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <circle cx="12" cy="13" r="1" fill="currentColor" />
  </Svg>
);

/* ───────────────────────────── 23. Live Events ─────────────────────────── */
export const WCIEventsIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
    <path
      d="M7 7C5.5 8.4 4.5 10.1 4.5 12C4.5 13.9 5.5 15.6 7 17"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.6}
    />
    <path
      d="M17 7C18.5 8.4 19.5 10.1 19.5 12C19.5 13.9 18.5 15.6 17 17"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.6}
    />
    <path
      d="M4.5 5C2.5 6.7 1.5 9.2 1.5 12C1.5 14.8 2.5 17.3 4.5 19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.3}
    />
    <path
      d="M19.5 5C21.5 6.7 22.5 9.2 22.5 12C22.5 14.8 21.5 17.3 19.5 19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.3}
    />
  </Svg>
);

/* ───────────────────────────── 24. Global Feed ─────────────────────────── */
export const WCIGlobalIcon = ({ className, size, strokeWidth = 1.5 }: IntelIconProps) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.55} />
    <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.45} />
    <path d="M12 3V21" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.45} />
    <circle cx="15.5" cy="9.5" r="1.1" fill="currentColor" />
  </Svg>
);

/**
 * Mapa central — útil para iteração, showcases e props dinâmicas.
 * Os labels seguem a taxonomia oficial do Modo Copa 2026.
 */
export const WORLD_CUP_INTELLIGENCE_ICONS = [
  { id: "home",        label: "World Cup Home",       Icon: WCIHomeIcon },
  { id: "live",        label: "Live Matches",         Icon: WCILiveIcon },
  { id: "ai-core",     label: "AI Core",              Icon: WCIAICoreIcon },
  { id: "momentum",    label: "Momentum",             Icon: WCIMomentumIcon },
  { id: "radar",       label: "Tactical Radar",       Icon: WCITacticalRadarIcon },
  { id: "feed",        label: "Intelligence Feed",    Icon: WCIFeedIcon },
  { id: "energy",      label: "Match Energy",         Icon: WCIEnergyIcon },
  { id: "alerts",      label: "Alerts",               Icon: WCIAlertIcon },
  { id: "narrative",   label: "Narrative Engine",     Icon: WCINarrativeIcon },
  { id: "teams",       label: "National Teams",       Icon: WCITeamsIcon },
  { id: "fan",         label: "Fan Mode",             Icon: WCIFanIcon },
  { id: "traveler",    label: "Traveler Mode",        Icon: WCITravelerIcon },
  { id: "tracking",    label: "Live Tracking",        Icon: WCITrackingIcon },
  { id: "pressure",    label: "Psychological Pressure", Icon: WCIPressureIcon },
  { id: "chaos",       label: "Chaos Meter",          Icon: WCIChaosIcon },
  { id: "community",   label: "Community",            Icon: WCICommunityIcon },
  { id: "elite",       label: "Elite World Cup",      Icon: WCIEliteIcon },
  { id: "probability", label: "Probability Engine",   Icon: WCIProbabilityIcon },
  { id: "pulse",       label: "Match Pulse",          Icon: WCIPulseIcon },
  { id: "stadium",     label: "Stadiums",             Icon: WCIStadiumIcon },
  { id: "highlights",  label: "Highlights",           Icon: WCIHighlightsIcon },
  { id: "daily",       label: "Daily Intelligence",   Icon: WCIDailyIcon },
  { id: "events",      label: "Live Events",          Icon: WCIEventsIcon },
  { id: "global",      label: "Global Feed",          Icon: WCIGlobalIcon },
] as const;

export type WCIntelligenceIconId =
  (typeof WORLD_CUP_INTELLIGENCE_ICONS)[number]["id"];
