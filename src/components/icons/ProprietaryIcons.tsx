import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

/**
 * Predictive Models Icon
 * Concept: anticipation, pattern recognition, continuous learning
 * Abstract curves with connected progression points
 */
export const PredictiveModelsIcon = ({ 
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
    {/* Primary flowing curve - represents pattern evolution */}
    <path
      d="M4 16C6 14 8 10 12 10C16 10 18 14 20 12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Secondary curve - layered learning */}
    <path
      d="M4 12C6 10 8 6 12 6C16 6 18 10 20 8"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.5}
    />
    {/* Progression nodes */}
    <circle cx="7" cy="13" r="1.5" fill="currentColor" opacity={0.4} />
    <circle cx="12" cy="8" r="1.5" fill="currentColor" opacity={0.6} />
    <circle cx="17" cy="10" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * Real-Time Signals Icon
 * Concept: timing, detection, opportunity
 * Central pulse with emanating detection waves
 */
export const RealTimeSignalsIcon = ({ 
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
    {/* Core pulse point */}
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    
    {/* First detection ring - interrupted for subtlety */}
    <path
      d="M12 6C15.3137 6 18 8.68629 18 12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M6 12C6 8.68629 8.68629 6 12 6"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.7}
    />
    
    {/* Outer detection wave */}
    <path
      d="M12 3C16.9706 3 21 7.02944 21 12"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.4}
    />
    <path
      d="M3 12C3 7.02944 7.02944 3 12 3"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
    
    {/* Timing indicator - subtle vertical accent */}
    <path
      d="M12 18V20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.5}
    />
  </svg>
);

/**
 * Verified Transparency Icon
 * Concept: clarity, trust, validation
 * Open geometric layers with implicit validation
 */
export const VerifiedTransparencyIcon = ({ 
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
    {/* Base layer - open rectangle suggesting transparency */}
    <path
      d="M5 8L5 18H15"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.4}
    />
    
    {/* Middle layer */}
    <path
      d="M7 6L7 16H17"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.6}
    />
    
    {/* Top layer - most visible */}
    <path
      d="M9 4L9 14H19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    
    {/* Implicit validation mark - subtle diagonal accent */}
    <path
      d="M14 9L16 11L20 7"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.8}
    />
  </svg>
);

/**
 * Analytics Icon - for stats/data sections
 * Abstract data visualization concept
 */
export const AnalyticsIcon = ({ 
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
    {/* Horizontal baseline */}
    <path
      d="M4 18H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
    
    {/* Data points with connecting flow */}
    <path
      d="M6 14L10 10L14 12L18 6"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    
    {/* Emphasis nodes */}
    <circle cx="6" cy="14" r="1.5" fill="currentColor" opacity={0.5} />
    <circle cx="10" cy="10" r="1.5" fill="currentColor" opacity={0.7} />
    <circle cx="14" cy="12" r="1.5" fill="currentColor" opacity={0.7} />
    <circle cx="18" cy="6" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * Insight Icon - for tips/recommendations
 * Abstract illumination concept
 */
export const InsightIcon = ({ 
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
    {/* Central form - abstract diamond/gem shape */}
    <path
      d="M12 4L18 10L12 20L6 10L12 4Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    
    {/* Internal facet - depth indicator */}
    <path
      d="M6 10H18"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.5}
    />
    <path
      d="M12 10V20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
  </svg>
);

/**
 * Security Icon - for trust/protection contexts
 * Abstract layered protection concept
 */
export const SecurityIcon = ({ 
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
    {/* Outer arc */}
    <path
      d="M12 3C16.4183 3 20 6.58172 20 11V13C20 17.4183 16.4183 21 12 21"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.4}
    />
    
    {/* Inner arc */}
    <path
      d="M12 6C14.7614 6 17 8.23858 17 11V13C17 15.7614 14.7614 18 12 18"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
    
    {/* Core indicator */}
    <path
      d="M12 9V15"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

/**
 * Navigation Icon - for menu/navigation contexts
 * Abstract directional flow
 */
export const NavigationIcon = ({ 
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
    {/* Horizontal lines with progression */}
    <path
      d="M4 7H14"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M4 12H18"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.7}
    />
    <path
      d="M4 17H10"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.4}
    />
    
    {/* Directional accent */}
    <circle cx="20" cy="12" r="1.5" fill="currentColor" opacity={0.6} />
  </svg>
);

// Export all icons as a collection for easy reference
export const ProprietaryIcons = {
  PredictiveModels: PredictiveModelsIcon,
  RealTimeSignals: RealTimeSignalsIcon,
  VerifiedTransparency: VerifiedTransparencyIcon,
  Analytics: AnalyticsIcon,
  Insight: InsightIcon,
  Security: SecurityIcon,
  Navigation: NavigationIcon,
};
