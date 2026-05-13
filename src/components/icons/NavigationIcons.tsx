import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

/**
 * Home Icon - Abstract dwelling/base concept
 * Represents the starting point and central hub
 */
export const HomeIcon = ({ 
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
    {/* Abstract house form - geometric base */}
    <path
      d="M4 10L12 4L20 10"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Side walls */}
    <path
      d="M6 9V19H18V9"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Center element - abstract entry */}
    <path
      d="M10 19V14H14V19"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.6}
    />
  </svg>
);

/**
 * Profile/User Icon - Abstract identity concept
 * Represents individual presence without literal human figure
 */
export const ProfileIcon = ({ 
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
    {/* Abstract personal form - vertical ellipse */}
    <ellipse
      cx="12"
      cy="8"
      rx="4"
      ry="4.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      opacity={0.8}
    />
    {/* Base arc - foundation of identity */}
    <path
      d="M5 20C5 16.134 8.13401 13 12 13C15.866 13 19 16.134 19 20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Community Icon - Abstract collective concept
 * Represents connection and shared space
 */
export const CommunityIcon = ({ 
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
    {/* Three interconnected forms */}
    <circle cx="12" cy="7" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="6" cy="15" r="2.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.6} />
    <circle cx="18" cy="15" r="2.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.6} />
    
    {/* Connection lines */}
    <path
      d="M9.5 9L7.5 12.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.4}
    />
    <path
      d="M14.5 9L16.5 12.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.4}
    />
    <path
      d="M8.5 15H15.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.3}
    />
  </svg>
);

/**
 * News/Feed Icon - Abstract information flow
 * Represents content stream and updates
 */
export const NewsIcon = ({ 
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
    {/* Stacked content layers */}
    <rect
      x="4"
      y="4"
      width="16"
      height="16"
      rx="2"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    {/* Content lines - abstract text representation */}
    <path
      d="M7 8H13"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M7 12H17"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.7}
    />
    <path
      d="M7 16H11"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.5}
    />
  </svg>
);

/**
 * Premium/Crown Icon - Abstract excellence concept
 * Represents quality and elevated status
 */
export const PremiumIcon = ({ 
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
    {/* Abstract crown form - geometric excellence */}
    <path
      d="M4 16L6 8L10 12L12 6L14 12L18 8L20 16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Base line */}
    <path
      d="M4 16H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Central gem accent */}
    <circle cx="12" cy="16" r="1" fill="currentColor" opacity={0.6} />
  </svg>
);

/**
 * Dashboard Icon - Abstract overview concept
 * Represents data visualization and control
 */
export const DashboardIcon = ({ 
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
    {/* Grid layout - abstract panels */}
    <rect x="4" y="4" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <rect x="13" y="4" width="7" height="5" rx="1.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <rect x="4" y="13" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.7} />
    <rect x="13" y="11" width="7" height="9" rx="1.5" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
  </svg>
);

/**
 * Settings Icon - Abstract configuration concept
 * Represents control and adjustment without literal gear
 */
export const SettingsIcon = ({ 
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
    {/* Three horizontal sliders - universal settings metaphor */}
    <path d="M4 6H10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M14 6H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <circle cx="12" cy="6" r="2" stroke="currentColor" strokeWidth={strokeWidth} />
    
    <path d="M4 12H8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <path d="M12 12H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="10" cy="12" r="2" stroke="currentColor" strokeWidth={strokeWidth} />
    
    <path d="M4 18H14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M18 18H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
    <circle cx="16" cy="18" r="2" stroke="currentColor" strokeWidth={strokeWidth} />
  </svg>
);

/**
 * Tournament/Trophy Icon - Abstract achievement concept
 * Represents competition and victory
 */
export const TournamentIcon = ({ 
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
    {/* Abstract trophy form */}
    <path
      d="M8 4H16V8C16 10.2091 14.2091 12 12 12C9.79086 12 8 10.2091 8 8V4Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    {/* Handle extensions */}
    <path
      d="M8 6H6C5 6 4 7 4 8C4 9 5 10 6 10H8"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
    <path
      d="M16 6H18C19 6 20 7 20 8C20 9 19 10 18 10H16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.6}
    />
    {/* Base */}
    <path
      d="M12 12V16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M8 20H16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M9 16H15"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.5}
    />
  </svg>
);

/**
 * Menu Icon - Abstract navigation toggle
 * Represents expandable navigation
 */
export const MenuIcon = ({ 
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
    {/* Three lines with varying opacity for depth */}
    <path d="M4 7H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M4 12H16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />
    <path d="M4 17H12" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.5} />
  </svg>
);

/**
 * Login/Enter Icon - Abstract entry concept
 * Represents authentication and access
 */
export const LoginIcon = ({ 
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
    {/* Portal frame */}
    <path
      d="M15 4H18C19.1046 4 20 4.89543 20 6V18C20 19.1046 19.1046 20 18 20H15"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Entry arrow */}
    <path
      d="M4 12H14"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M11 8L15 12L11 16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Logout/Exit Icon - Abstract exit concept
 * Represents leaving and signing out
 */
export const LogoutIcon = ({ 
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
    {/* Portal frame */}
    <path
      d="M9 4H6C4.89543 4 4 4.89543 4 6V18C4 19.1046 4.89543 20 6 20H9"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Exit arrow */}
    <path
      d="M10 12H20"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <path
      d="M17 8L21 12L17 16"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Lock Icon - Abstract security concept
 * Represents restricted access
 */
export const LockIcon = ({ 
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
    {/* Lock body */}
    <rect
      x="5"
      y="11"
      width="14"
      height="10"
      rx="2"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    {/* Shackle */}
    <path
      d="M8 11V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V11"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      opacity={0.7}
    />
    {/* Keyhole indicator */}
    <circle cx="12" cy="16" r="1.5" fill="currentColor" opacity={0.6} />
  </svg>
);

/**
 * Target/Accuracy Icon - Abstract precision concept
 * Represents focus and accuracy
 */
export const TargetIcon = ({ 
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
    {/* Concentric rings */}
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.3} />
    <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.5} />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth={strokeWidth} opacity={0.8} />
    {/* Center point */}
    <circle cx="12" cy="12" r="1" fill="currentColor" />
  </svg>
);

// Export all navigation icons
export const NavigationIcons = {
  Home: HomeIcon,
  Profile: ProfileIcon,
  Community: CommunityIcon,
  News: NewsIcon,
  Premium: PremiumIcon,
  Dashboard: DashboardIcon,
  Settings: SettingsIcon,
  Tournament: TournamentIcon,
  Menu: MenuIcon,
  Login: LoginIcon,
  Logout: LogoutIcon,
  Lock: LockIcon,
  Target: TargetIcon,
};
