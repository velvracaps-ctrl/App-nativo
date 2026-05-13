import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";
import { ProgressRing } from "./ProgressRing";
import { ReactNode } from "react";

interface AchievementCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  progress: number;
  total: number;
  isUnlocked: boolean;
  rarity?: "common" | "rare" | "epic" | "legendary";
  unlockedAt?: Date;
}

export const AchievementCard = ({
  title,
  description,
  icon,
  progress,
  total,
  isUnlocked,
  rarity = "common",
  unlockedAt
}: AchievementCardProps) => {
  const rarityColors = {
    common: "from-muted to-muted-foreground",
    rare: "from-blue-500 to-blue-700",
    epic: "from-purple-500 to-pink-500",
    legendary: "from-amber-400 to-orange-600"
  };

  const rarityBorders = {
    common: "border-muted",
    rare: "border-blue-500",
    epic: "border-purple-500",
    legendary: "border-amber-500"
  };

  const percentage = (progress / total) * 100;

  return (
    <Card 
      className={cn(
        "p-6 transition-all duration-300 hover-lift",
        isUnlocked ? rarityBorders[rarity] : "border-muted opacity-60",
        !isUnlocked && "grayscale"
      )}
    >
      <div className="flex gap-4">
        <div className="flex-shrink-0 relative">
          <ProgressRing 
            progress={isUnlocked ? 100 : percentage} 
            size={80}
            color={rarity === "legendary" ? "accent" : rarity === "epic" ? "secondary" : "primary"}
            showLabel={false}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={cn(
              "p-3 rounded-full",
              isUnlocked ? `bg-gradient-to-br ${rarityColors[rarity]}` : "bg-muted"
            )}>
              <div className={cn(
                "w-6 h-6 flex items-center justify-center",
                isUnlocked ? "text-white" : "text-muted-foreground"
              )}>
                {icon}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="font-bold text-lg">{title}</h3>
            {isUnlocked && (
              <Badge className={cn("bg-gradient-to-r", rarityColors[rarity])}>
                {rarity.toUpperCase()}
              </Badge>
            )}
          </div>
          
          <p className="text-sm text-muted-foreground">{description}</p>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {isUnlocked ? (
              <span className="text-primary font-medium">
                ✓ Desbloqueado {unlockedAt && `em ${unlockedAt.toLocaleDateString('pt-BR')}`}
              </span>
            ) : (
              <span>
                Progresso: {progress}/{total} ({Math.round(percentage)}%)
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};