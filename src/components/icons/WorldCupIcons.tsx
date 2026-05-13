import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

// ==========================================
// TROPHY & CHAMPIONSHIP ICONS
// ==========================================

/**
 * World Cup Trophy Icon - Abstract championship concept
 */
export const WorldCupTrophyIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path
      d="M7 4H17V9C17 12.3137 14.7614 15 12 15C9.23858 15 7 12.3137 7 9V4Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path
      d="M7 6C5.5 6 4 7 4 8.5C4 10 5.5 11 7 11"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.7}
    />
    <path
      d="M17 6C18.5 6 20 7 20 8.5C20 10 18.5 11 17 11"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.7}
    />
    <path d="M8 9H16" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.4} />
    <path d="M12 4V15" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.3} />
    <path d="M12 15V18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M8 20H16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M9 18H15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
  </svg>
);

/**
 * Crown Icon - For rankings and champions
 */
export const WCCrownIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path
      d="M4 18L5 9L9 12L12 6L15 12L19 9L20 18H4Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <circle cx="12" cy="6" r="1.5" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.6} />
    <circle cx="5" cy="9" r="1" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.4} />
    <circle cx="19" cy="9" r="1" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.4} />
  </svg>
);

// ==========================================
// NAVIGATION & UI ICONS
// ==========================================

/**
 * Exit/Close Mode Icon
 */
export const ExitModeIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path d="M9 9L15 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M15 9L9 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * World Cup Mode Icon - Globe with trophy
 */
export const WorldCupModeIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M3 12H21" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.4} />
    <ellipse cx="12" cy="12" rx="4" ry="9" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.4} />
    <path d="M10 9H14V11C14 12.1 13.1 13 12 13C10.9 13 10 12.1 10 11V9Z" stroke="currentColor" strokeWidth={strokeWidth * 0.9} />
    <path d="M12 13V14.5" stroke="currentColor" strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    <path d="M10.5 15H13.5" stroke="currentColor" strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
  </svg>
);

/**
 * Chevron Down Icon
 */
export const WCChevronDownIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Chevron Up Icon
 */
export const WCChevronUpIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M18 15L12 9L6 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Chevron Right Icon
 */
export const WCChevronRightIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ==========================================
// STATS & DATA ICONS
// ==========================================

/**
 * Target/Precision Icon
 */
export const WCTargetIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.4} />
    <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <path d="M12 3V6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <path d="M12 18V21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <path d="M3 12H6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <path d="M18 12H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Trending Up Icon
 */
export const WCTrendUpIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M4 16L9 11L13 15L20 8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15 8H20V13" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Award/Badge Icon
 */
export const WCAwardIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="9" r="6" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M8 15L6 21L12 18L18 21L16 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" opacity={0.7} />
    <path d="M12 6L13 8H15L13.5 9.5L14 11.5L12 10.5L10 11.5L10.5 9.5L9 8H11L12 6Z" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinejoin="round" opacity={0.6} />
  </svg>
);

// ==========================================
// CALENDAR & TIME ICONS
// ==========================================

/**
 * Calendar Icon
 */
export const WCCalendarIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="4" y="5" width="16" height="16" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M4 10H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M8 3V6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M16 3V6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="15" r="1.5" fill="currentColor" opacity={0.5} />
  </svg>
);

/**
 * Clock Icon
 */
export const WCClockIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ==========================================
// FEATURE ICONS (Hub Exclusivo)
// ==========================================

/**
 * Capsule/Lock Icon - Time Capsule
 */
export const WCCapsuleIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="6" y="10" width="12" height="10" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M8 10V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="15" r="1.5" fill="currentColor" />
    <path d="M12 15V17" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Cards/Collection Icon
 */
export const WCCardsIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="4" y="6" width="12" height="14" rx="2" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <rect x="8" y="4" width="12" height="14" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M11 8L15 8" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.5} />
    <circle cx="14" cy="12" r="2" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.6} />
  </svg>
);

/**
 * Prophet/Eye Icon
 */
export const WCProphetIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <path d="M12 3V5" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.4} />
  </svg>
);

/**
 * Pulse/Activity Icon
 */
export const WCPulseIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M3 12H6L9 6L12 18L15 10L17 12H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Chain/Link Icon
 */
export const WCChainIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M10 14L14 10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M15 9L17 7C18.6569 5.34315 21.3431 5.34315 23 7C24.6569 8.65685 24.6569 11.3431 23 13L21 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
    <path d="M9 15L7 17C5.34315 18.6569 2.65685 18.6569 1 17C-0.656854 15.3431 -0.656854 12.6569 1 11L3 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
    <rect x="6" y="5" width="4" height="4" rx="1" stroke="currentColor" strokeWidth={strokeWidth * 0.8} />
    <rect x="14" y="15" width="4" height="4" rx="1" stroke="currentColor" strokeWidth={strokeWidth * 0.8} />
  </svg>
);

/**
 * Meetups/Users Icon
 */
export const WCMeetupsIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M3 20C3 16.6863 5.68629 14 9 14C12.3137 14 15 16.6863 15 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="17" cy="8" r="2.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.6} />
    <path d="M16 14C18.2091 14 20 15.7909 20 18V20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
  </svg>
);

/**
 * Sparkles/Magic Icon - Modern faceted gem with twin accents
 */
export const WCSparklesIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    {/* Main faceted gem */}
    <path d="M9 3.5L13 3.5L18 9L11 18L4 9L9 3.5Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 9H18M9 3.5L11 9L13 3.5M11 9L11 18" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
    {/* Top-right accent spark */}
    <path d="M19 13L19 16M17.5 14.5L20.5 14.5" stroke="currentColor" strokeWidth={strokeWidth * 0.9} strokeLinecap="round" opacity={0.85} />
    {/* Small bottom-right dot spark */}
    <circle cx="20" cy="19.5" r="0.9" fill="currentColor" opacity={0.7} />
  </svg>
);

/**
 * Search Icon
 */
export const WCSearchIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M16 16L20 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Star Icon
 */
export const WCStarIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 3L14.5 8.5L20.5 9.2L16 13.5L17 19.5L12 16.5L7 19.5L8 13.5L3.5 9.2L9.5 8.5L12 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

// ==========================================
// VISITOR HUB ICONS
// ==========================================

/**
 * Traveler/Plane Icon
 */
export const TravelerIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M21 16V14L14 9V4C14 2.89543 13.1046 2 12 2C10.8954 2 10 2.89543 10 4V9L3 14V16L10 13.5V18L8 19.5V21L12 20L16 21V19.5L14 18V13.5L21 16Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * Map/Location Icon
 */
export const WCMapIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M3 7L9 4L15 7L21 4V17L15 20L9 17L3 20V7Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M9 4V17" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path d="M15 7V20" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </svg>
);

/**
 * Currency/Dollar Icon
 */
export const WCCurrencyIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M12 6V18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M15 8.5C15 8.5 14 7.5 12 7.5C10 7.5 8.5 8.5 8.5 10C8.5 11.5 10 12 12 12.5C14 13 15.5 13.5 15.5 15C15.5 16.5 14 17.5 12 17.5C10 17.5 9 16.5 9 16.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Globe/Timezone Icon
 */
export const WCGlobeIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <ellipse cx="12" cy="12" rx="4" ry="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path d="M3 12H21" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path d="M4 8H20" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.3} />
    <path d="M4 16H20" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.3} />
  </svg>
);

/**
 * Document/File Icon
 */
export const WCDocumentIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M6 3H14L18 7V21H6V3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M14 3V7H18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" opacity={0.6} />
    <path d="M9 12H15" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.5} />
    <path d="M9 15H15" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Calculator Icon
 */
export const WCCalculatorIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="4" y="3" width="16" height="18" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="6" y="5" width="12" height="4" rx="1" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.6} />
    <circle cx="8" cy="13" r="1" fill="currentColor" opacity={0.6} />
    <circle cx="12" cy="13" r="1" fill="currentColor" opacity={0.6} />
    <circle cx="16" cy="13" r="1" fill="currentColor" opacity={0.6} />
    <circle cx="8" cy="17" r="1" fill="currentColor" opacity={0.6} />
    <circle cx="12" cy="17" r="1" fill="currentColor" opacity={0.6} />
    <circle cx="16" cy="17" r="1" fill="currentColor" opacity={0.6} />
  </svg>
);

/**
 * Shield/Safety Icon
 */
export const WCShieldIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 3L20 7V12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12V7L12 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
  </svg>
);

// ==========================================
// AI & ANALYSIS ICONS
// ==========================================

/**
 * Brain/AI Icon
 */
export const WCBrainIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 4C9.23858 4 7 6.23858 7 9C7 9.55 7.08 10.08 7.23 10.58C5.36 11.17 4 12.93 4 15C4 17.76 6.24 20 9 20H15C17.76 20 20 17.76 20 15C20 12.93 18.64 11.17 16.77 10.58C16.92 10.08 17 9.55 17 9C17 6.23858 14.7614 4 12 4Z" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M10 10C10 10 9 11 9 12.5C9 14 10 15 10 15" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.5} />
    <path d="M14 10C14 10 15 11 15 12.5C15 14 14 15 14 15" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.5} />
    <path d="M12 7V9" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.4} />
  </svg>
);

/**
 * Loader/Spinner Icon
 */
export const WCLoaderIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current animate-spin", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.25} />
    <path d="M12 3C16.9706 3 21 7.02944 21 12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Refresh Icon
 */
export const WCRefreshIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M3 12C3 7.02944 7.02944 3 12 3C15.3923 3 18.3511 4.93744 19.9127 7.75" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M21 12C21 16.9706 16.9706 21 12 21C8.60775 21 5.64887 19.0626 4.08731 16.25" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M16 8H20V4" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 16H4V20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ==========================================
// ADDITIONAL ICONS
// ==========================================

/**
 * Exclusive Star Icon
 */
export const ExclusiveStarIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 3L14.5 9L21 9.5L16 14L17.5 21L12 17.5L6.5 21L8 14L3 9.5L9.5 9L12 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12 7L13 10H16L13.5 12L14.5 15L12 13L9.5 15L10.5 12L8 10H11L12 7Z" stroke="currentColor" strokeWidth={strokeWidth * 0.7} strokeLinejoin="round" opacity={0.4} />
    <circle cx="12" cy="11" r="1" fill="currentColor" opacity={0.6} />
  </svg>
);

/**
 * Prediction Card Icon
 */
export const PredictionCardIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="4" y="3" width="16" height="18" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M4 12H20" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.5} />
    <circle cx="12" cy="7.5" r="2" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.7} />
    <circle cx="12" cy="16.5" r="2" stroke="currentColor" strokeWidth={strokeWidth * 0.8} opacity={0.7} />
    <path d="M7 7.5H8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
    <path d="M16 7.5H17" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
    <path d="M7 16.5H8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
    <path d="M16 16.5H17" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
  </svg>
);

/**
 * Bracket/Knockout Icon
 */
export const BracketIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M4 5H7V9H10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 19H7V15H10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 9V15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
    <path d="M10 12H14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="17" cy="12" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M16 11H18V12.5C18 12.8 17.6 13 17 13C16.4 13 16 12.8 16 12.5V11Z" stroke="currentColor" strokeWidth={strokeWidth * 0.7} opacity={0.6} />
  </svg>
);

/**
 * Leaderboard/Ranking Icon
 */
export const LeaderboardIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="3" y="14" width="5" height="7" rx="1" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <rect x="9.5" y="8" width="5" height="13" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="16" y="11" width="5" height="10" rx="1" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M10.5 5L12 3L13.5 5L12 4.5L10.5 5Z" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinejoin="round" opacity={0.6} />
    <circle cx="5.5" cy="17" r="1" fill="currentColor" opacity={0.4} />
    <circle cx="12" cy="12" r="1" fill="currentColor" opacity={0.6} />
    <circle cx="18.5" cy="15" r="1" fill="currentColor" opacity={0.4} />
  </svg>
);

/**
 * Achievement Badge Icon
 */
export const AchievementBadgeIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 3L20 7V12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12V7L12 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12 7L13 10H16L13.5 12L14.5 15L12 13L9.5 15L10.5 12L8 10H11L12 7Z" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinejoin="round" opacity={0.6} />
  </svg>
);

/**
 * Pin/Location Icon
 */
export const WCPinIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 21C12 21 19 14 19 9C19 5.13401 15.866 2 12 2C8.13401 2 5 5.13401 5 9C5 14 12 21 12 21Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <circle cx="12" cy="9" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Message/Chat Icon
 */
export const WCMessageIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M4 6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V15C20 16.1046 19.1046 17 18 17H8L4 21V6Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M8 9H16" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.5} />
    <path d="M8 12H12" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Copy Icon
 */
export const WCCopyIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M16 8V6C16 4.89543 15.1046 4 14 4H6C4.89543 4 4 4.89543 4 6V14C4 15.1046 4.89543 16 6 16H8" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.6} />
  </svg>
);

/**
 * Check Icon
 */
export const WCCheckIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M5 12L10 17L19 8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Plus Icon
 */
export const WCPlusIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 5V19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M5 12H19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Minus Icon
 */
export const WCMinusIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M5 12H19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Alert/Warning Icon
 */
export const WCAlertIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 3L21 19H3L12 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12 10V13" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="16" r="1" fill="currentColor" />
  </svg>
);

/**
 * Heart/Like Icon
 */
export const WCHeartIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 20L4.5 12.5C2.5 10.5 2.5 7 4.5 5C6.5 3 10 3 12 5C14 3 17.5 3 19.5 5C21.5 7 21.5 10.5 19.5 12.5L12 20Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * Camera Icon
 */
export const WCCameraIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="3" y="7" width="18" height="13" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M8 7L9 4H15L16 7" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <circle cx="12" cy="13" r="3.5" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Share Icon
 */
export const WCShareIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M8.5 10.5L15.5 6.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M8.5 13.5L15.5 17.5" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Coins Icon
 */
export const WCCoinsIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <ellipse cx="9" cy="8" rx="6" ry="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M15 8V12C15 13.6569 12.3137 15 9 15C5.68629 15 3 13.6569 3 12V8" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M15 12V16C15 17.6569 12.3137 19 9 19C5.68629 19 3 17.6569 3 16V12" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M21 10V14C21 15.6569 18.3137 17 15 17" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path d="M21 6V10" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <ellipse cx="15" cy="6" rx="6" ry="3" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </svg>
);

/**
 * Flame Icon
 */
export const WCFlameIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 21C16.4183 21 20 17.4183 20 13C20 8 15 4 12 2C12 6 9 8 8 10C7 12 7 14 8 16C6 15 4 13 4 10C4 17.4183 7.58172 21 12 21Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12 21C14.2091 21 16 18.7614 16 16C16 13 14 11 12 10C12 13 10 14 10 16C10 18.7614 9.79086 21 12 21Z" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinejoin="round" opacity={0.5} />
  </svg>
);

/**
 * Brand Mark — Stylized soccer ball with motion wave (World Cup variant).
 */
export const WCZapIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M3 9.5C5 8.5 6.5 8.5 8 9.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity="0.55" />
    <path d="M2.5 13C4.5 12 6 12 7.5 13" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity="0.35" />
    <circle cx="15" cy="12" r="6.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M15 8.2L17.6 10.1L16.6 13.2H13.4L12.4 10.1L15 8.2Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12.4 10.1L10.2 11.5M17.6 10.1L19.8 11.5M13.4 13.2L12.5 16M16.6 13.2L17.5 16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity="0.7" />
  </svg>
);

/**
 * Lock Icon
 */
export const WCLockIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="16" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * Medal Icon
 */
export const WCMedalIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M8 3v5l4 2 4-2V3" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="15" r="5" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M12 13v4M10 15h4" stroke="currentColor" strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.6} />
  </svg>
);

/**
 * Trending Down Icon
 */
export const WCTrendDownIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M4 8L9 13L13 9L20 16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15 16H20V11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Live/Zap Icon
 */
export const WCLiveIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <path d="M16 8C17.26 9.26 18 11.04 18 12.99C18 14.94 17.26 16.72 16 17.98" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M8 16C6.74 14.74 6 12.96 6 11.01C6 9.06 6.74 7.28 8 6.02" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M19 5C21.49 7.48 23 10.85 23 14.5C23 18.15 21.49 21.52 19 24" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <path d="M5 19C2.51 16.52 1 13.15 1 9.5C1 5.85 2.51 2.48 5 0" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * AI Analysis Icon
 */
export const WCAIAnalysisIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 4C9.23858 4 7 6.23858 7 9C7 9.55 7.08 10.08 7.23 10.58C5.36 11.17 4 12.93 4 15C4 17.76 6.24 20 9 20H15C17.76 20 20 17.76 20 15C20 12.93 18.64 11.17 16.77 10.58C16.92 10.08 17 9.55 17 9C17 6.23858 14.7614 4 12 4Z" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M9 14L11 16L15 12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Check Circle Icon
 */
export const WCCheckCircleIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M8 12L11 15L16 10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * X Circle Icon
 */
export const WCXCircleIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M9 9L15 15M15 9L9 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Wifi Icon
 */
export const WCWifiIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M5 12.55C7.83 9.72 12.17 9.72 15 12.55" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
    <path d="M2 9C6.97 4 17.03 4 22 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
    <path d="M8 15.6C10.21 13.8 13.79 13.8 16 15.6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="19" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * Wifi Off Icon
 */
export const WCWifiOffIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M5 12.55C6.5 11.05 8.5 10.2 10.5 10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
    <path d="M2 9C4 7 7 5.5 10 5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
    <path d="M8 15.6C9.5 14.5 11 14 12 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="19" r="1.5" fill="currentColor" />
    <path d="M3 3L21 21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Download Icon
 */
export const WCDownloadIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 4V16M12 16L8 12M12 16L16 12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 20H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * QR Code Icon
 */
export const WCQrCodeIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="5" y="5" width="3" height="3" fill="currentColor" opacity={0.6} />
    <rect x="16" y="5" width="3" height="3" fill="currentColor" opacity={0.6} />
    <rect x="5" y="16" width="3" height="3" fill="currentColor" opacity={0.6} />
    <path d="M14 14H17V17" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M21 14V21H14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Grid Icon
 */
export const WCGridIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * List Icon
 */
export const WCListIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M9 6H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M9 12H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M9 18H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="4" cy="6" r="1.5" fill="currentColor" />
    <circle cx="4" cy="12" r="1.5" fill="currentColor" />
    <circle cx="4" cy="18" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * Users/Group Icon
 */
export const WCUsersIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M3 20C3 16.6863 5.68629 14 9 14C12.3137 14 15 16.6863 15 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="17" cy="8" r="2.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.6} />
    <path d="M16 14C18.2091 14 20 15.7909 20 18V20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
  </svg>
);

/**
 * Volume/Speaker Icon
 */
export const WCVolumeIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M11 5L6 9H2V15H6L11 19V5Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M15 9C16.2 10.2 16.2 13.8 15 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M18 6C20.7 8.7 20.7 15.3 18 18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
  </svg>
);

/**
 * Eye Icon
 */
export const WCEyeIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Eye Off Icon
 */
export const WCEyeOffIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M2 12C2 12 5 7 10 5.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M22 12C22 12 19 17 14 18.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M3 3L21 21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </svg>
);

/**
 * Percent Icon
 */
export const WCPercentIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="17" cy="17" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M19 5L5 19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Radio/Live Icon
 */
export const WCRadioIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="3" fill="currentColor" />
    <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.3} />
  </svg>
);

/**
 * Navigation/Compass Icon
 */
export const WCNavigationIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M16.24 7.76L14.12 14.12L7.76 16.24L9.88 9.88L16.24 7.76Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * Train/Metro Icon
 */
export const WCTrainIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="5" y="3" width="14" height="14" rx="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M5 11H19" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="8" cy="14" r="1" fill="currentColor" />
    <circle cx="16" cy="14" r="1" fill="currentColor" />
    <path d="M8 17L6 21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M16 17L18 21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M9 21H15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Car Icon
 */
export const WCCarIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M5 11L6.5 6C6.8 5.4 7.4 5 8 5H16C16.6 5 17.2 5.4 17.5 6L19 11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <rect x="3" y="11" width="18" height="7" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="7" cy="18" r="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="17" cy="18" r="2" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Thermometer Icon
 */
export const WCThermometerIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M14 14.76V3.5C14 2.67 13.33 2 12.5 2H11.5C10.67 2 10 2.67 10 3.5V14.76C8.79 15.45 8 16.67 8 18C8 20.21 9.79 22 12 22C14.21 22 16 20.21 16 18C16 16.67 15.21 15.45 14 14.76Z" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="12" cy="18" r="2" fill="currentColor" opacity={0.6} />
    <path d="M12 15V10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
  </svg>
);

/**
 * Utensils/Food Icon
 */
export const WCUtensilsIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M8 3V9C8 10.66 6.66 12 5 12H4V21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M4 3V9C4 10.66 5.34 12 7 12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M16 3V8C16 10.21 17.79 12 20 12V21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Phone Icon
 */
export const WCPhoneIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M22 16.92V19.92C22 20.48 21.56 20.96 21 21C14.08 21.47 7.47 18.53 3.47 13.53C0.53 9.53 -1.47 4.92 2 3H5C5.54 3 6 3.46 6 4C6 5.25 6.21 6.45 6.59 7.57L5 9.17C6.38 12.01 8.99 14.62 11.83 16L13.43 14.4C14.55 14.79 15.75 15 17 15C17.54 15 18 15.46 18 16V16.92H22Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * Hospital/Medical Icon
 */
export const WCHospitalIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="3" y="6" width="18" height="15" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M9 3H15V6H9V3Z" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M12 10V16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M9 13H15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Mic/Microphone Icon
 */
export const WCMicIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="9" y="2" width="6" height="12" rx="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M5 10V12C5 15.87 8.13 19 12 19C15.87 19 19 15.87 19 12V10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M12 19V22" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Checkbox Checked Icon
 */
export const WCCheckSquareIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M8 12L11 15L16 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Square Icon (Checkbox unchecked)
 */
export const WCSquareIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Package Icon
 */
export const WCPackageIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 3L21 8V16L12 21L3 16V8L12 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12 12L21 8" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path d="M12 12L3 8" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <path d="M12 12V21" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </svg>
);

/**
 * User Icon
 */
export const WCUserIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M4 21C4 16.5817 7.58172 13 12 13C16.4183 13 20 16.5817 20 21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Unlock Icon
 */
export const WCUnlockIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="6" y="10" width="12" height="10" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M16 10V7C16 4.79086 14.2091 3 12 3C10.5 3 9.2 3.8 8.5 5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="15" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * Link/Chain Icon
 */
export const WCLinkIcon = ({ 
  className,
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M10 13C10.87 14.14 12.4 14.54 13.54 13.67C14.4 13.01 15.6 13.01 16.46 13.67L18.54 15.25C20.05 16.39 20.35 18.55 19.21 20.06C18.07 21.57 15.91 21.87 14.4 20.73L12.32 19.15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M14 11C13.13 9.86 11.6 9.46 10.46 10.33C9.6 10.99 8.4 10.99 7.54 10.33L5.46 8.75C3.95 7.61 3.65 5.45 4.79 3.94C5.93 2.43 8.09 2.13 9.6 3.27L11.68 4.85" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

// ==========================================
// EXTENDED ICONS V2 - New migrations
// ==========================================

/**
 * Building Icon - Consulate/Buildings
 */
export const WCBuildingIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="4" y="4" width="16" height="17" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M9 8H11M13 8H15M9 12H11M13 12H15M9 16H11M13 16H15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M4 21H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Plane Icon - Flights/Travel
 */
export const WCPlaneIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M21 16V14L13 9V3.5C13 2.67 12.33 2 11.5 2C10.67 2 10 2.67 10 3.5V9L2 14V16L10 13.5V19L8 20.5V22L11.5 21L15 22V20.5L13 19V13.5L21 16Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * External Link Icon
 */
export const WCExternalLinkIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M18 13V19C18 20.1 17.1 21 16 21H5C3.9 21 3 20.1 3 19V8C3 6.9 3.9 6 5 6H11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15 3H21V9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 14L21 3" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Bus Icon - Transport
 */
export const WCBusIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="4" y="3" width="16" height="14" rx="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M4 11H20" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="7.5" cy="19.5" r="1.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="16.5" cy="19.5" r="1.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M7.5 17V18M16.5 17V18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Ticket Icon
 */
export const WCTicketIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M2 9C2 7.9 2.9 7 4 7H20C21.1 7 22 7.9 22 9V10C20.9 10 20 10.9 20 12C20 13.1 20.9 14 22 14V15C22 16.1 21.1 17 20 17H4C2.9 17 2 16.1 2 15V14C3.1 14 4 13.1 4 12C4 10.9 3.1 10 2 10V9Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M9 7V17" stroke="currentColor" strokeWidth={strokeWidth} strokeDasharray="2 2" />
  </svg>
);

/**
 * Send Icon - Share/Forward
 */
export const WCSendIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M22 2L11 13" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * Arrow Right Left Icon - Currency conversion
 */
export const WCArrowRightLeftIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M17 8L21 8L21 4" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 16H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M7 16L3 16L3 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21 8H3" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Ruler Icon - Measurements
 */
export const WCRulerIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <rect x="2" y="8" width="20" height="8" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M6 8V12M10 8V11M14 8V12M18 8V11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Split Icon - Bill splitter
 */
export const WCSplitIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 3V21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M8 7L4 12L8 17" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 7L20 12L16 17" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Activity Icon - Heart rate/pulse
 */
export const WCActivityIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M22 12H18L15 21L9 3L6 12H2" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Languages Icon - Translation
 */
export const WCLanguagesIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M5 8L10 8M10 8L12 8M10 8V6M12 8C12 11.5 9 14 5 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 11C5.5 11.5 7 12.5 9 12.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M14 19L17 10L20 19M15 17H19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Folder Lock Icon - Document vault
 */
export const WCFolderLockIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M4 4H10L12 6H20C21.1 6 22 6.9 22 8V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <rect x="9" y="12" width="6" height="5" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M10 12V11C10 9.9 10.9 9 12 9C13.1 9 14 9.9 14 11V12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * File Text Icon - Documents
 */
export const WCFileTextIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M14 2V8H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M8 13H16M8 17H13" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Upload Icon
 */
export const WCUploadIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M21 15V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 8L12 3L7 8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 3V15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Droplets Icon - Water/Hydration
 */
export const WCDropletsIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 2.69L7.95 7.34C5.19 10.48 5.19 15.27 7.95 18.41C10.71 21.56 14.95 21.56 17.7 18.41C20.46 15.27 20.46 10.48 17.7 7.34L12 2V2.69Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * Music Icon
 */
export const WCMusicIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M9 18V5L21 3V16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Shield Alert Icon - Security warning
 */
export const WCShieldAlertIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12 8V12M12 16H12.01" stroke="currentColor" strokeWidth={strokeWidth + 0.5} strokeLinecap="round" />
  </svg>
);

/**
 * Wheat Icon - Gluten/Allergies
 */
export const WCWheatIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 22V12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M12 12C12 12 8 10 8 6C8 4 10 2 12 2C14 2 16 4 16 6C16 10 12 12 12 12Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M6 14C6 12 8 10 12 12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
    <path d="M18 14C18 12 16 10 12 12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
  </svg>
);

/**
 * Milk Icon - Dairy
 */
export const WCMilkIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M8 2H16L18 6V20C18 21.1 17.1 22 16 22H8C6.9 22 6 21.1 6 20V6L8 2Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M6 10H18" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Fish Icon - Seafood
 */
export const WCFishIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M2 12C2 12 4 8 10 8C16 8 22 12 22 12C22 12 16 16 10 16C4 16 2 12 2 12Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <circle cx="7" cy="12" r="1" fill="currentColor" />
    <path d="M16 8L20 4M16 16L20 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
  </svg>
);

/**
 * Egg Icon
 */
export const WCEggIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <ellipse cx="12" cy="13" rx="7" ry="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M12 2C12 2 17 5 17 8C17 10 15 11 12 11C9 11 7 10 7 8C7 5 12 2 12 2Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" opacity={0.5} />
  </svg>
);

/**
 * Nut Icon - Peanuts/Tree nuts
 */
export const WCNutIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <ellipse cx="12" cy="14" rx="5" ry="7" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M10 3C8 3 6 5 7 8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M14 3C16 3 18 5 17 8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M12 7V10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Leaf Icon - Vegan
 */
export const WCLeafIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M12 22C12 22 4 18 4 10C4 4 12 2 12 2C12 2 20 4 20 10C20 18 12 22 12 22Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
    <path d="M12 22V12M12 12C12 12 8 10 8 7" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Thumbs Up Icon
 */
export const WCThumbsUpIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M7 22H4C2.9 22 2 21.1 2 20V13C2 11.9 2.9 11 4 11H7M14 9V5C14 3.34 12.66 2 11 2L7 11V22H18.28C19.24 22 20.07 21.31 20.23 20.36L21.73 11.36C21.92 10.19 21.02 9.09 19.78 9H14Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * Thumbs Down Icon
 */
export const WCThumbsDownIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M17 2H20C21.1 2 22 2.9 22 4V11C22 12.1 21.1 13 20 13H17M10 15V19C10 20.66 11.34 22 13 22L17 13V2H5.72C4.76 2 3.93 2.69 3.77 3.64L2.27 12.64C2.08 13.81 2.98 14.91 4.22 15H10Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/**
 * Info Icon
 */
export const WCInfoIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M12 16V12M12 8H12.01" stroke="currentColor" strokeWidth={strokeWidth + 0.5} strokeLinecap="round" />
  </svg>
);

/**
 * Bell Icon - Notifications
 */
export const WCBellIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Bell Off Icon - Notifications disabled
 */
export const WCBellOffIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M8.7 3C9.7 2.4 10.8 2 12 2C15.3 2 18 4.7 18 8V11M6 6V8C6 11.1 4.5 13.3 3 15H17M9 21C9.3 21.6 10.1 22 11 22H13C13.9 22 14.7 21.6 15 21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
    <path d="M2 2L22 22" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Minus Line Icon - Stable trend
 */
export const WCMinusLineIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M5 12H19" stroke="currentColor" strokeWidth={strokeWidth + 0.5} strokeLinecap="round" />
  </svg>
);

/**
 * Hash Icon - Hashtag
 */
export const WCHashIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M4 9H20M4 15H20M10 3L8 21M16 3L14 21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * News Icon - Newspaper/breaking news concept
 */
export const WCNewsIcon = ({ 
  className, 
  size = 24, 
  strokeWidth = 1.5 
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path d="M4 22H18C19.1046 22 20 21.1046 20 20V4C20 2.89543 19.1046 2 18 2H8C6.89543 2 6 2.89543 6 4V20C6 21.1046 5.10457 22 4 22Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M4 10C2.89543 10 2 10.8954 2 12V20C2 21.1046 2.89543 22 4 22" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M10 6H16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M10 10H16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M10 14H13" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

// Export all World Cup icons as a collection
export const WorldCupIcons = {
  // Trophy & Championship
  WorldCupTrophyIcon,
  WCCrownIcon,
  
  // Navigation & UI
  ExitModeIcon,
  WorldCupModeIcon,
  WCChevronDownIcon,
  WCChevronUpIcon,
  WCChevronRightIcon,
  
  // Stats & Data
  WCTargetIcon,
  WCTrendUpIcon,
  WCTrendDownIcon,
  WCAwardIcon,
  
  // Calendar & Time
  WCCalendarIcon,
  WCClockIcon,
  
  // Feature Icons (Hub Exclusivo)
  WCCapsuleIcon,
  WCCardsIcon,
  WCProphetIcon,
  WCPulseIcon,
  WCChainIcon,
  WCMeetupsIcon,
  WCSparklesIcon,
  
  // Visitor Hub
  TravelerIcon,
  WCMapIcon,
  WCCurrencyIcon,
  WCGlobeIcon,
  WCDocumentIcon,
  WCCalculatorIcon,
  WCShieldIcon,
  
  // AI & Analysis
  WCBrainIcon,
  WCLoaderIcon,
  WCRefreshIcon,
  WCAIAnalysisIcon,
  
  // Additional
  ExclusiveStarIcon,
  PredictionCardIcon,
  BracketIcon,
  LeaderboardIcon,
  AchievementBadgeIcon,
  WCPinIcon,
  WCMessageIcon,
  WCCopyIcon,
  WCCheckIcon,
  WCPlusIcon,
  WCMinusIcon,
  WCAlertIcon,
  WCHeartIcon,
  WCCameraIcon,
  WCShareIcon,
  WCCoinsIcon,
  WCFlameIcon,
  WCZapIcon,
  WCLockIcon,
  WCMedalIcon,
  WCLiveIcon,
  WCCheckCircleIcon,
  WCXCircleIcon,
  WCSearchIcon,
  WCStarIcon,
  
  // Extended Icons
  WCWifiIcon,
  WCWifiOffIcon,
  WCDownloadIcon,
  WCQrCodeIcon,
  WCGridIcon,
  WCListIcon,
  WCUsersIcon,
  WCVolumeIcon,
  WCEyeIcon,
  WCEyeOffIcon,
  WCPercentIcon,
  WCRadioIcon,
  WCNavigationIcon,
  WCTrainIcon,
  WCCarIcon,
  WCThermometerIcon,
  WCUtensilsIcon,
  WCPhoneIcon,
  WCHospitalIcon,
  WCMicIcon,
  WCCheckSquareIcon,
  WCSquareIcon,
  WCPackageIcon,
  WCUserIcon,
  WCUnlockIcon,
  WCLinkIcon,
  
  // Extended Icons v2
  WCBuildingIcon,
  WCPlaneIcon,
  WCExternalLinkIcon,
  WCBusIcon,
  WCTicketIcon,
  WCSendIcon,
  WCArrowRightLeftIcon,
  WCRulerIcon,
  WCSplitIcon,
  WCActivityIcon,
  WCLanguagesIcon,
  WCFolderLockIcon,
  WCFileTextIcon,
  WCUploadIcon,
  WCDropletsIcon,
  WCMusicIcon,
  WCShieldAlertIcon,
  WCWheatIcon,
  WCMilkIcon,
  WCFishIcon,
  WCEggIcon,
  WCNutIcon,
  WCLeafIcon,
  WCThumbsUpIcon,
  WCThumbsDownIcon,
  WCInfoIcon,
  WCBellIcon,
  WCBellOffIcon,
  WCMinusLineIcon,
  WCHashIcon,
  WCNewsIcon,
};
