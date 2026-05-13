import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

/**
 * Predictions Today Icon
 * Concept: activity pulse, dynamic energy
 * Stylized pulse with momentum
 */
export const PredictionsPulseIcon = ({ 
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
    {/* Dynamic pulse line */}
    <path
      d="M4 12H8L10 8L14 16L16 12H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Energy dots */}
    <circle cx="4" cy="12" r="1" fill="currentColor" opacity={0.4} />
    <circle cx="20" cy="12" r="1" fill="currentColor" />
  </svg>
);

/**
 * Ranking / Analysts Icon
 * Concept: authority, geometric ranking
 * Abstract badge with implicit star
 */
export const RankingBadgeIcon = ({ 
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
    {/* Badge shape */}
    <path
      d="M12 4L15 7H19V11L22 14L19 17V21H15L12 24L9 21H5V17L2 14L5 11V7H9L12 4Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      transform="scale(0.85) translate(2, 0)"
    />
    {/* Center point - implied authority */}
    <circle cx="12" cy="12" r="2" fill="currentColor" opacity={0.3} />
  </svg>
);

/**
 * Accuracy / Precision Icon
 * Concept: focus, precision targeting
 * Minimal concentric circles with center mark
 */
export const AccuracyTargetIcon = ({ 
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
    {/* Outer ring - partial for elegance */}
    <path
      d="M12 4C16.4183 4 20 7.58172 20 12C20 16.4183 16.4183 20 12 20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.4}
    />
    {/* Middle ring */}
    <path
      d="M12 7C14.7614 7 17 9.23858 17 12C17 14.7614 14.7614 17 12 17C9.23858 17 7 14.7614 7 12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
    {/* Precision center */}
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);

/**
 * Live / Real-time Icon  
 * Concept: continuous motion, now
 * Electric pulse with break
 */
export const LivePulseIcon = ({ 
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
    {/* Live dot - pulsing center */}
    <circle cx="12" cy="12" r="3" fill="currentColor" />
    {/* Radiating waves - staggered */}
    <path
      d="M12 5V3"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
    <path
      d="M12 21V19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
    <path
      d="M5 12H3"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
    <path
      d="M21 12H19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
    {/* Dynamic ring */}
    <circle 
      cx="12" 
      cy="12" 
      r="6" 
      stroke="currentColor" 
      strokeWidth={strokeWidth}
      strokeDasharray="4 4"
      opacity={0.5}
    />
  </svg>
);

/**
 * Streak / Activity Icon
 * Concept: momentum, continuous progress
 * Ascending flame abstraction
 */
export const StreakFlameIcon = ({ 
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
    {/* Primary flame shape - abstract */}
    <path
      d="M12 3C12 3 8 8 8 12C8 14.5 9.5 17 12 18C14.5 17 16 14.5 16 12C16 8 12 3 12 3Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Inner glow */}
    <path
      d="M12 10C12 10 10 12 10 13.5C10 14.5 11 15.5 12 16C13 15.5 14 14.5 14 13.5C14 12 12 10 12 10Z"
      fill="currentColor"
      opacity={0.3}
    />
    {/* Base anchor */}
    <path
      d="M9 19H15"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.4}
    />
  </svg>
);

/**
 * Wallet / Balance Icon
 * Concept: value, contained growth
 * Minimal wallet abstraction
 */
export const WalletValueIcon = ({ 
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
    {/* Wallet body */}
    <path
      d="M4 7C4 5.89543 4.89543 5 6 5H18C19.1046 5 20 5.89543 20 7V17C20 18.1046 19.1046 19 18 19H6C4.89543 19 4 18.1046 4 17V7Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Value slot */}
    <path
      d="M16 12H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <circle cx="17" cy="12" r="1.5" fill="currentColor" opacity={0.5} />
    {/* Fold line */}
    <path
      d="M4 9H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
  </svg>
);

/**
 * Trophy / Winner Icon
 * Concept: achievement, minimal triumph
 * Geometric trophy abstraction
 */
export const TrophyIcon = ({ 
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
    {/* Cup body */}
    <path
      d="M8 4H16V10C16 12.2091 14.2091 14 12 14C9.79086 14 8 12.2091 8 10V4Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Handles - subtle arcs */}
    <path
      d="M8 6H6C4.89543 6 4 6.89543 4 8C4 9.10457 4.89543 10 6 10H8"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.5}
    />
    <path
      d="M16 6H18C19.1046 6 20 6.89543 20 8C20 9.10457 19.1046 10 18 10H16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.5}
    />
    {/* Stem and base */}
    <path
      d="M12 14V17"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M9 20H15"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M10 17H14"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
  </svg>
);

/**
 * Crown / Premium Icon
 * Concept: elite, distinguished
 * Minimal crown abstraction
 */
export const CrownIcon = ({ 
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
    {/* Crown shape */}
    <path
      d="M4 17L6 8L10 12L12 6L14 12L18 8L20 17H4Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Peak jewels */}
    <circle cx="12" cy="6" r="1" fill="currentColor" />
    <circle cx="6" cy="8" r="0.75" fill="currentColor" opacity={0.6} />
    <circle cx="18" cy="8" r="0.75" fill="currentColor" opacity={0.6} />
  </svg>
);

/**
 * Chart / Stats Icon
 * Concept: data visualization, progression
 * Abstract bar progression
 */
export const ChartBarsIcon = ({ 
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
    {/* Bars - varying heights */}
    <path
      d="M6 17V13"
      stroke="currentColor"
      strokeWidth={strokeWidth + 1}
      strokeLinecap="round"
      opacity={0.4}
    />
    <path
      d="M10 17V9"
      stroke="currentColor"
      strokeWidth={strokeWidth + 1}
      strokeLinecap="round"
      opacity={0.6}
    />
    <path
      d="M14 17V11"
      stroke="currentColor"
      strokeWidth={strokeWidth + 1}
      strokeLinecap="round"
      opacity={0.8}
    />
    <path
      d="M18 17V6"
      stroke="currentColor"
      strokeWidth={strokeWidth + 1}
      strokeLinecap="round"
    />
    {/* Baseline */}
    <path
      d="M4 17H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
  </svg>
);

/**
 * Calendar / Date Icon
 * Concept: time, scheduling
 * Minimal calendar abstraction
 */
export const CalendarIcon = ({ 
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
    {/* Calendar body */}
    <rect
      x="4"
      y="6"
      width="16"
      height="14"
      rx="2"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Header line */}
    <path
      d="M4 10H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.5}
    />
    {/* Pins */}
    <path d="M8 4V7" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M16 4V7" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    {/* Date mark */}
    <circle cx="12" cy="14" r="1.5" fill="currentColor" opacity={0.5} />
  </svg>
);

/**
 * Activity / Performance Icon
 * Concept: motion, performance tracking
 * Curved activity line
 */
export const ActivityLineIcon = ({ 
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
    {/* Curved activity path */}
    <path
      d="M4 16C6 14 8 10 12 10C16 10 18 14 20 12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Progress dots */}
    <circle cx="4" cy="16" r="1.5" fill="currentColor" opacity={0.4} />
    <circle cx="12" cy="10" r="1.5" fill="currentColor" opacity={0.7} />
    <circle cx="20" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * Trend Up Icon
 * Concept: positive growth, upward momentum
 * Ascending line with arrow hint
 */
export const TrendUpIcon = ({ 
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
    {/* Ascending line */}
    <path
      d="M4 16L10 10L14 14L20 8"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Arrow head */}
    <path
      d="M16 8H20V12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Trend Down Icon
 * Concept: decline, downward motion
 * Descending line with arrow hint
 */
export const TrendDownIcon = ({ 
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
    {/* Descending line */}
    <path
      d="M4 8L10 14L14 10L20 16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Arrow head */}
    <path
      d="M16 16H20V12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Award / Medal Icon
 * Concept: recognition, achievement
 * Minimal medal abstraction
 */
export const AwardMedalIcon = ({ 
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
    {/* Medal circle */}
    <circle
      cx="12"
      cy="14"
      r="5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    {/* Ribbon */}
    <path
      d="M9 9L7 4"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
    <path
      d="M15 9L17 4"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
    {/* Center star hint */}
    <circle cx="12" cy="14" r="2" fill="currentColor" opacity={0.3} />
  </svg>
);

/**
 * Users / Community Icon
 * Concept: collective, social
 * Minimal user group abstraction
 */
export const UsersIcon = ({ 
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
    {/* Primary user */}
    <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path
      d="M6 18C6 15.7909 8.68629 14 12 14C15.3137 14 18 15.7909 18 18"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Secondary users - subtle */}
    <circle cx="5" cy="10" r="2" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.4} />
    <circle cx="19" cy="10" r="2" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.4} />
  </svg>
);

/**
 * Download / Export Icon
 * Concept: extraction, save
 * Minimal download abstraction
 */
export const DownloadIcon = ({ 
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
    {/* Arrow down */}
    <path
      d="M12 4V14"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M8 10L12 14L16 10"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Base line */}
    <path
      d="M5 18H19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Victory Icon - Faceted laurel-crown diamond
 * Concept: triumph rendered as a faceted gem with rising chevron
 */
export const VictoryIcon = ({
  className,
  size = 24,
  strokeWidth = 1.5,
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    {/* Faceted gem body */}
    <path
      d="M8 4H16L21 10L12 21L3 10L8 4Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Inner facets */}
    <path
      d="M3 10H21M8 4L12 10L16 4M12 10V21"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.55}
    />
    {/* Victory chevron accent */}
    <path
      d="M9.5 13.5L12 16L14.5 13.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.9}
    />
  </svg>
);

/**
 * Goal Icon - Faceted gem with net crosshatch
 * Concept: goal as a precision target rendered as a diamond
 */
export const GoalIcon = ({
  className,
  size = 24,
  strokeWidth = 1.5,
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    {/* Faceted diamond outline */}
    <path
      d="M9 3.5H15L20.5 10L12 20.5L3.5 10L9 3.5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Crown facets */}
    <path
      d="M3.5 10H20.5M9 3.5L12 10L15 3.5"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.55}
    />
    {/* Net crosshatch inside (suggests goal mesh) */}
    <path
      d="M7 12.5L17 12.5M9 15L15 15M10.5 17.5L13.5 17.5"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.7}
      strokeLinecap="round"
      opacity={0.6}
    />
    {/* Center dot — the ball */}
    <circle cx="12" cy="14" r="0.95" fill="currentColor" />
  </svg>
);

/**
 * Corner Icon - Faceted gem with corner-flag accent
 * Concept: corner kick as a sharp facet wedge with flag
 */
export const CornerIcon = ({
  className,
  size = 24,
  strokeWidth = 1.5,
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    {/* Faceted gem outline */}
    <path
      d="M8.5 3.5H15.5L20.5 9.5L12 20.5L3.5 9.5L8.5 3.5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Internal facets */}
    <path
      d="M3.5 9.5H20.5M8.5 3.5L12 9.5L15.5 3.5"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.55}
    />
    {/* Corner flag pole */}
    <path
      d="M10 17.5V12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Triangular flag */}
    <path
      d="M10 12L15 13.25L10 14.5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="currentColor"
      fillOpacity={0.85}
    />
    {/* Ground dot */}
    <circle cx="10" cy="17.8" r="0.9" fill="currentColor" opacity={0.7} />
  </svg>
);

/**
 * Card Icon - Faceted gem framing a referee card
 * Concept: discipline as a faceted gem with card silhouette inside
 */
export const CardIcon = ({
  className,
  size = 24,
  strokeWidth = 1.5,
}: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    {/* Faceted diamond outer */}
    <path
      d="M9 3.5H15L20.5 10L12 20.5L3.5 10L9 3.5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Crown facets */}
    <path
      d="M3.5 10H20.5M9 3.5L12 10L15 3.5"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.55}
    />
    {/* Inner referee card — slightly tilted */}
    <path
      d="M10 11.75L14.5 11.25L15.25 17.25L10.75 17.75L10 11.75Z"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.95}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="currentColor"
      fillOpacity={0.18}
    />
  </svg>
);

// Export all metric icons
export const MetricIcons = {
  PredictionsPulse: PredictionsPulseIcon,
  RankingBadge: RankingBadgeIcon,
  AccuracyTarget: AccuracyTargetIcon,
  LivePulse: LivePulseIcon,
  StreakFlame: StreakFlameIcon,
  WalletValue: WalletValueIcon,
  Trophy: TrophyIcon,
  Crown: CrownIcon,
  ChartBars: ChartBarsIcon,
  Calendar: CalendarIcon,
  ActivityLine: ActivityLineIcon,
  TrendUp: TrendUpIcon,
  TrendDown: TrendDownIcon,
  AwardMedal: AwardMedalIcon,
  Users: UsersIcon,
  Download: DownloadIcon,
  Victory: VictoryIcon,
  Goal: GoalIcon,
  Corner: CornerIcon,
  Card: CardIcon,
};
