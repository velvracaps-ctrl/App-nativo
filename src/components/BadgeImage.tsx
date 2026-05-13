import { TrophyIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { getBadgeImage, getBadgeColor } from "@/utils/badgeImages";

interface BadgeImageProps {
  name: string;
  requirementType?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showGlow?: boolean;
  grayscale?: boolean;
}

const sizeMap = {
  sm: "w-8 h-8",
  md: "w-12 h-12",
  lg: "w-16 h-16",
  xl: "w-20 h-20",
};

export const BadgeImage = ({ 
  name, 
  requirementType = "default",
  size = "md", 
  className,
  showGlow = false,
  grayscale = false,
}: BadgeImageProps) => {
  const badgeImage = getBadgeImage(name);
  const sizeClass = sizeMap[size];
  const colorClass = getBadgeColor(requirementType);

  if (badgeImage) {
    return (
      <img 
        src={badgeImage} 
        alt={name}
        className={cn(
          sizeClass,
          "object-contain transition-all duration-300",
          grayscale && "grayscale opacity-60",
          showGlow && !grayscale && "drop-shadow-[0_0_12px_rgba(34,197,94,0.5)]",
          className
        )}
      />
    );
  }

  // Fallback to icon
  const iconSize = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
    xl: "h-10 w-10",
  };

  return (
    <div className={cn(
      sizeClass,
      "flex items-center justify-center rounded-full",
      grayscale ? "bg-muted" : `bg-gradient-to-br ${colorClass}`,
      className
    )}>
      <TrophyIcon className={cn(
        iconSize[size],
        grayscale ? "text-muted-foreground" : "text-white"
      )} size={size === "sm" ? 16 : size === "md" ? 24 : size === "lg" ? 32 : 40} />
    </div>
  );
};
