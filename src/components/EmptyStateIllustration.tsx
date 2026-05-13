import { cn } from "@/lib/utils";
import { 
  TrophyIcon, 
  CalendarIcon, 
  ActivityLineIcon,
  AccuracyTargetIcon,
  SparkleIcon 
} from "@/components/icons";

type IllustrationType = "no-matches" | "no-live" | "no-results" | "no-data" | "success";

interface EmptyStateIllustrationProps {
  type: IllustrationType;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const illustrationConfigs: Record<IllustrationType, {
  icon: typeof TrophyIcon;
  colors: { primary: string; secondary: string; accent: string };
  particles: number;
}> = {
  "no-matches": {
    icon: CalendarIcon,
    colors: { primary: "text-muted-foreground/40", secondary: "text-muted-foreground/20", accent: "text-primary/30" },
    particles: 3
  },
  "no-live": {
    icon: ActivityLineIcon,
    colors: { primary: "text-destructive/40", secondary: "text-destructive/20", accent: "text-destructive/10" },
    particles: 4
  },
  "no-results": {
    icon: TrophyIcon,
    colors: { primary: "text-amber-500/40", secondary: "text-amber-500/20", accent: "text-amber-500/10" },
    particles: 3
  },
  "no-data": {
    icon: AccuracyTargetIcon,
    colors: { primary: "text-muted-foreground/40", secondary: "text-muted-foreground/20", accent: "text-primary/20" },
    particles: 2
  },
  "success": {
    icon: SparkleIcon,
    colors: { primary: "text-primary/50", secondary: "text-primary/30", accent: "text-primary/10" },
    particles: 5
  }
};

const sizeClasses = {
  sm: { container: "w-20 h-20", icon: 32, particle: "w-1.5 h-1.5" },
  md: { container: "w-28 h-28", icon: 48, particle: "w-2 h-2" },
  lg: { container: "w-36 h-36", icon: 64, particle: "w-2.5 h-2.5" }
};

export const EmptyStateIllustration = ({ 
  type, 
  className,
  size = "md" 
}: EmptyStateIllustrationProps) => {
  const config = illustrationConfigs[type];
  const sizeConfig = sizeClasses[size];
  const Icon = config.icon;

  // Generate particle positions based on count
  const particlePositions = Array.from({ length: config.particles }, (_, i) => {
    const angle = (360 / config.particles) * i;
    const distance = 45 + Math.random() * 15;
    return {
      x: 50 + Math.cos((angle * Math.PI) / 180) * distance,
      y: 50 + Math.sin((angle * Math.PI) / 180) * distance,
      delay: i * 0.3,
      scale: 0.6 + Math.random() * 0.4
    };
  });

  return (
    <div className={cn("relative", sizeConfig.container, className)}>
      {/* Background Circle - Gradient */}
      <div className={cn(
        "absolute inset-0 rounded-full",
        "bg-gradient-to-br from-muted/60 via-muted/30 to-transparent",
        "animate-pulse"
      )} />
      
      {/* Inner Circle */}
      <div className={cn(
        "absolute inset-3 rounded-full",
        "bg-gradient-to-t from-background to-muted/40",
        "border border-border/30"
      )} />
      
      {/* Main Icon */}
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon 
          size={sizeConfig.icon} 
          className={cn(config.colors.primary, "transition-transform duration-500 hover:scale-110")}
        />
      </div>
      
      {/* Floating Particles */}
      {particlePositions.map((pos, i) => (
        <div
          key={i}
          className={cn(
            "absolute rounded-full",
            sizeConfig.particle,
            config.colors.accent,
            "bg-current",
            "animate-pulse"
          )}
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            transform: `translate(-50%, -50%) scale(${pos.scale})`,
            animationDelay: `${pos.delay}s`,
            animationDuration: "2s"
          }}
        />
      ))}
      
      {/* Subtle Ring Animation */}
      <div className={cn(
        "absolute inset-0 rounded-full",
        "border border-dashed",
        config.colors.secondary,
        "animate-spin"
      )} style={{ animationDuration: "20s" }} />
    </div>
  );
};
