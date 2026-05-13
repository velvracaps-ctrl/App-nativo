import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

/**
 * Arrow Right Icon
 */
export const ArrowRightIcon = ({ 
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
      d="M5 12H19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M14 7L19 12L14 17"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Arrow Left Icon
 */
export const ArrowLeftIcon = ({ 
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
      d="M19 12H5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M10 17L5 12L10 7"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Chevron Down Icon
 */
export const ChevronDownIcon = ({ 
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
      d="M6 9L12 15L18 9"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Chevron Up Icon
 */
export const ChevronUpIcon = ({ 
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
      d="M18 15L12 9L6 15"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Close/X Icon
 */
export const CloseIcon = ({ 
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
      d="M6 6L18 18"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M18 6L6 18"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Check Icon
 */
export const CheckIcon = ({ 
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
      d="M5 12L10 17L20 7"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Plus Icon
 */
export const PlusIcon = ({ 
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
      d="M12 5V19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M5 12H19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Minus Icon
 */
export const MinusIcon = ({ 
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
      d="M5 12H19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Search Icon
 */
export const SearchIcon = ({ 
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
    <circle
      cx="10"
      cy="10"
      r="6"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path
      d="M14.5 14.5L20 20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Refresh Icon
 */
export const RefreshIcon = ({ 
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
      d="M4 12C4 7.58172 7.58172 4 12 4C15.0736 4 17.7401 5.72182 19 8.25"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M20 12C20 16.4183 16.4183 20 12 20C8.92639 20 6.25986 18.2782 5 15.75"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M16 8H20V4"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 16H4V20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Mail/Email Icon
 */
export const MailIcon = ({ 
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
    <rect
      x="3"
      y="5"
      width="18"
      height="14"
      rx="2"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path
      d="M3 7L12 13L21 7"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.7}
    />
  </svg>
);

/**
 * Eye/Visible Icon
 */
export const EyeIcon = ({ 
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
      d="M2 12C2 12 5 5 12 5C19 5 22 12 22 12C22 12 19 19 12 19C5 19 2 12 2 12Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="12"
      r="3"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
  </svg>
);

/**
 * Eye Off/Hidden Icon
 */
export const EyeOffIcon = ({ 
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
      d="M2 12C2 12 5 5 12 5C13.5 5 14.85 5.35 16 5.9"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M22 12C22 12 19 19 12 19C10.5 19 9.15 18.65 8 18.1"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M4 4L20 20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <circle
      cx="12"
      cy="12"
      r="3"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.5}
    />
  </svg>
);

/**
 * Bell/Notification Icon
 */
export const BellIcon = ({ 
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
      d="M12 3C8.13401 3 5 6.13401 5 10V14L3 17H21L19 14V10C19 6.13401 15.866 3 12 3Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 17V18C9 19.6569 10.3431 21 12 21C13.6569 21 15 19.6569 15 18V17"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.7}
    />
  </svg>
);

/**
 * Alert Pulse Icon — abstract active signal / high-priority indicator
 */
export const AlertPulseIcon = ({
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
    <path
      d="M4 12h2.5l2-4 3 8 3-6 2 2H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.25}
    />
  </svg>
);

/**
 * Loader/Spinner Icon
 */
export const LoaderIcon = ({ 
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
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.2}
    />
    <path
      d="M12 3C16.9706 3 21 7.02944 21 12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Key Icon
 */
export const KeyIcon = ({ 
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
    <circle
      cx="8"
      cy="8"
      r="5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path
      d="M12 12L20 20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M16 16L18 14"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.7}
    />
    <path
      d="M18 18L20 16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.5}
    />
  </svg>
);

/**
 * Sparkle Icon - Modern faceted gem with accent spark
 * A premium, geometric replacement for the classic 4-point star.
 */
export const SparkleIcon = ({ 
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
    {/* Main faceted gem — soft diamond silhouette */}
    <path
      d="M10 3.5L14 3.5L20 10L12 20.5L4 10L10 3.5Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Inner facets for depth */}
    <path
      d="M4 10H20M10 3.5L12 10L14 3.5M12 10L12 20.5"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.55}
    />
    {/* Accent micro-spark */}
    <path
      d="M19 4.5L19 7M17.75 5.75L20.25 5.75"
      stroke="currentColor"
      strokeWidth={strokeWidth * 0.9}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Brand Mark — Stylized soccer ball with motion wave.
 * (Internal name kept as ZapIcon for backward compatibility across the app.)
 */
export const ZapIcon = ({ 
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
    {/* Motion wave — speed/momentum behind the ball */}
    <path
      d="M3 9.5C5 8.5 6.5 8.5 8 9.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity="0.55"
    />
    <path
      d="M2.5 13C4.5 12 6 12 7.5 13"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity="0.35"
    />
    {/* Ball outline */}
    <circle
      cx="15"
      cy="12"
      r="6.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    {/* Ball facets — abstract pentagon hint */}
    <path
      d="M15 8.2L17.6 10.1L16.6 13.2H13.4L12.4 10.1L15 8.2Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <path
      d="M12.4 10.1L10.2 11.5M17.6 10.1L19.8 11.5M13.4 13.2L12.5 16M16.6 13.2L17.5 16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

/**
 * Fire/Flame Icon - Abstract intensity
 */
export const FlameIcon = ({ 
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
      d="M12 22C16.4183 22 20 18.4183 20 14C20 10 17 7 14 4C14 8 12 10 10 10C10 7 8 4 8 4C5 7 4 10 4 14C4 18.4183 7.58172 22 12 22Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 22C10 22 8 20 8 18C8 16 10 14 12 12C14 14 16 16 16 18C16 20 14 22 12 22Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
  </svg>
);

/**
 * Clock Icon - Abstract time
 */
export const ClockIcon = ({ 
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
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <path
      d="M12 6V12L16 14"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Star Icon
 */
export const StarIcon = ({ 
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
      d="M12 3L14.5 9.5L21 10.5L16 15L17.5 21.5L12 18L6.5 21.5L8 15L3 10.5L9.5 9.5L12 3Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Message/Chat Icon
 */
export const MessageIcon = ({ 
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
      d="M4 6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V14C20 15.1046 19.1046 16 18 16H8L4 20V6Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 9H16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
    <path
      d="M8 12H12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.4}
    />
  </svg>
);

/**
 * Chart/Bar Chart Icon
 */
export const ChartIcon = ({ 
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
    {/* Bars with varying heights */}
    <path d="M4 20V14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <path d="M8 20V10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
    <path d="M12 20V6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M16 20V12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
    <path d="M20 20V8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Trend Up Icon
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
    <path
      d="M4 16L10 10L14 14L20 8"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14 8H20V14"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Check Circle Icon - Success state
 */
export const CheckCircleIcon = ({ 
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
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.3} />
    <path d="M8 12L11 15L16 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * X Circle Icon - Error/Cancel state
 */
export const XCircleIcon = ({ 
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
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.3} />
    <path d="M9 9L15 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M15 9L9 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Chevron Right Icon
 */
export const ChevronRightIcon = ({ 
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

/**
 * Chevron Left Icon
 */
export const ChevronLeftIcon = ({ 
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
    <path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * More Horizontal Icon
 */
export const MoreIcon = ({ 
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
    <circle cx="6" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="18" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * External Link Icon
 */
export const ExternalLinkIcon = ({ 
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
    <path d="M10 6H6C4.89543 4.89543 4 5.89543 4 7V18C4 19.1046 4.89543 20 6 20H17C18.1046 20 19 19.1046 19 18V14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M14 4H20V10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 4L10 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Arrow Up Icon
 */
export const ArrowUpIcon = ({ 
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
    <path d="M12 19V5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M7 10L12 5L17 10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Arrow Down Icon
 */
export const ArrowDownIcon = ({ 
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
    <path d="M17 14L12 19L7 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Radio/Broadcast Icon
 */
export const RadioIcon = ({ 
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
    <path d="M8 8C6.34315 9.65685 6.34315 12.3431 8 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
    <path d="M16 8C17.6569 9.65685 17.6569 12.3431 16 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
    <path d="M5 5C2.23858 7.76142 2.23858 12.2386 5 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.3} />
    <path d="M19 5C21.7614 7.76142 21.7614 12.2386 19 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.3} />
  </svg>
);

/**
 * Alert/Warning Icon
 */
export const AlertIcon = ({ 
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
    <path d="M12 8V12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="12" cy="16" r="1" fill="currentColor" />
  </svg>
);

/**
 * Microphone Icon
 */
export const MicIcon = ({ 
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
    <rect x="9" y="3" width="6" height="10" rx="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M5 11C5 14.866 8.13401 18 12 18C15.866 18 19 14.866 19 11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
    <path d="M12 18V21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M9 21H15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Play Icon
 */
export const PlayIcon = ({ 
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
    <path d="M6 4L20 12L6 20V4Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Pause Icon
 */
export const PauseIcon = ({ 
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
    <rect x="6" y="5" width="4" height="14" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="14" y="5" width="4" height="14" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Grid Icon
 */
export const GridIcon = ({ 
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
    <rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <rect x="14" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </svg>
);

/**
 * Brain/AI Icon
 */
export const BrainIcon = ({ 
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
    <path d="M12 4C8 4 6 6 6 9C4 9 3 11 3 13C3 15 4 17 6 17C6 19 8 20 10 20H14C16 20 18 19 18 17C20 17 21 15 21 13C21 11 20 9 18 9C18 6 16 4 12 4Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M9 9C9 10.6569 10.3431 12 12 12C13.6569 12 15 10.6569 15 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <path d="M12 12V16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Heart Icon
 */
export const HeartIcon = ({ 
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
    <path d="M12 20L4.5 12.5C2.5 10.5 2.5 7.5 4.5 5.5C6.5 3.5 9.5 3.5 11.5 5.5L12 6L12.5 5.5C14.5 3.5 17.5 3.5 19.5 5.5C21.5 7.5 21.5 10.5 19.5 12.5L12 20Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * User Cog/Settings Icon
 */
export const UserCogIcon = ({ 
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
    <path d="M3 18C3 15.2386 5.23858 13 9 13C10.5 13 11.8 13.3 12.8 13.8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="17" cy="17" r="2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M17 13V14.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
    <path d="M17 19.5V21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
    <path d="M13 17H14.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
    <path d="M19.5 17H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
  </svg>
);

/**
 * Badge Check/Verified Icon
 */
export const BadgeCheckIcon = ({ 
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
    <path d="M12 3L14 5H18V9L20 11L18 13V17H14L12 19L10 17H6V13L4 11L6 9V5H10L12 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 11L11 13L15 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Wifi Icon
 */
export const WifiIcon = ({ 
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
    <circle cx="12" cy="18" r="2" fill="currentColor" />
    <path d="M8 14C9.10457 12.8954 10.5 12 12 12C13.5 12 14.8954 12.8954 16 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
    <path d="M5 11C7 8 9.5 6 12 6C14.5 6 17 8 19 11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Wifi Off Icon
 */
export const WifiOffIcon = ({ 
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
    <circle cx="12" cy="18" r="2" fill="currentColor" opacity={0.5} />
    <path d="M8 14C9.10457 12.8954 10.5 12 12 12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.4} />
    <path d="M5 11C7 8 9.5 6 12 6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.3} />
    <path d="M4 4L20 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Server Icon
 */
export const ServerIcon = ({ 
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
    <rect x="4" y="4" width="16" height="6" rx="1" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="4" y="14" width="16" height="6" rx="1" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <circle cx="7" cy="7" r="1" fill="currentColor" />
    <circle cx="7" cy="17" r="1" fill="currentColor" opacity={0.7} />
    <path d="M12 10V14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Dollar/Currency Icon
 */
export const DollarIcon = ({ 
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
    <path d="M12 4V20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M17 8C17 6.34315 14.7614 5 12 5C9.23858 5 7 6.34315 7 8C7 9.65685 9.23858 11 12 11C14.7614 11 17 12.3431 17 14C17 15.6569 14.7614 17 12 17C9.23858 17 7 15.6569 7 14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

/**
 * Flag Icon
 */
export const FlagIcon = ({ 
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
    <path d="M5 4V20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M5 5H19L15 9L19 13H5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Shield Icon
 */
export const ShieldIcon = ({ 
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
    <path d="M12 3L4 7V12C4 16.4183 7.58172 20 12 21C16.4183 20 20 16.4183 20 12V7L12 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
  </svg>
);

/**
 * Database Icon
 */
export const DatabaseIcon = ({ 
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
    <ellipse cx="12" cy="6" rx="8" ry="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M4 6V12C4 13.6569 7.58172 15 12 15C16.4183 15 20 13.6569 20 12V6" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <path d="M4 12V18C4 19.6569 7.58172 21 12 21C16.4183 21 20 19.6569 20 18V12" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </svg>
);

/**
 * File/Document Icon
 */
export const FileIcon = ({ 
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
    <path d="M14 3H6C4.89543 3 4 3.89543 4 5V19C4 20.1046 4.89543 21 6 21H18C19.1046 21 20 20.1046 20 19V9L14 3Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 3V9H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
    <path d="M8 13H16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <path d="M8 17H12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.3} />
  </svg>
);

/**
 * Map Pin/Location Icon
 */
export const MapPinIcon = ({ 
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
    <path d="M12 21C12 21 19 15 19 10C19 6.13401 15.866 3 12 3C8.13401 3 5 6.13401 5 10C5 15 12 21 12 21Z" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.6} />
  </svg>
);

/**
 * At Sign Icon
 */
export const AtSignIcon = ({ 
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
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C14 20 15.8 19.3 17.2 18.1" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M16 12V14C16 15.1046 16.8954 16 18 16C19.1046 16 20 15.1046 20 14V12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.6} />
  </svg>
);

// Export all UI icons
export const UIIcons = {
  ArrowRight: ArrowRightIcon,
  ArrowLeft: ArrowLeftIcon,
  ArrowUp: ArrowUpIcon,
  ArrowDown: ArrowDownIcon,
  ChevronDown: ChevronDownIcon,
  ChevronUp: ChevronUpIcon,
  ChevronRight: ChevronRightIcon,
  ChevronLeft: ChevronLeftIcon,
  Close: CloseIcon,
  Check: CheckIcon,
  CheckCircle: CheckCircleIcon,
  XCircle: XCircleIcon,
  Plus: PlusIcon,
  Minus: MinusIcon,
  Search: SearchIcon,
  Refresh: RefreshIcon,
  Mail: MailIcon,
  Eye: EyeIcon,
  EyeOff: EyeOffIcon,
  Bell: BellIcon,
  Loader: LoaderIcon,
  Key: KeyIcon,
  Sparkle: SparkleIcon,
  Zap: ZapIcon,
  Flame: FlameIcon,
  Clock: ClockIcon,
  Star: StarIcon,
  Message: MessageIcon,
  Chart: ChartIcon,
  TrendUp: TrendUpIcon,
  More: MoreIcon,
  ExternalLink: ExternalLinkIcon,
  Radio: RadioIcon,
  Alert: AlertIcon,
  Mic: MicIcon,
  Play: PlayIcon,
  Pause: PauseIcon,
  Grid: GridIcon,
  Brain: BrainIcon,
  Heart: HeartIcon,
  UserCog: UserCogIcon,
  BadgeCheck: BadgeCheckIcon,
  Wifi: WifiIcon,
  WifiOff: WifiOffIcon,
  Server: ServerIcon,
  Dollar: DollarIcon,
  Flag: FlagIcon,
  Shield: ShieldIcon,
  Database: DatabaseIcon,
  File: FileIcon,
  MapPin: MapPinIcon,
  AtSign: AtSignIcon,
};
