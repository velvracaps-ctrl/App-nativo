import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useWorldCupBadges, useWorldCupUserBadges, WorldCupBadge } from "@/hooks/useWorldCup";
import { 
  WCAwardIcon, 
  WCLockIcon, 
  WCChevronRightIcon, 
  WCSparklesIcon, 
  WCLoaderIcon 
} from "@/components/icons";

interface BadgeDisplayData {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  status: "locked" | "in_progress" | "earned";
  progress?: number;
  earnedAt?: string;
}

interface WorldCupBadgeGalleryProps {
  badges?: BadgeDisplayData[];
}

const rarityColors = {
  common: "from-gray-500 to-gray-600",
  rare: "from-blue-500 to-blue-600",
  epic: "from-purple-500 to-purple-600",
  legendary: "from-amber-500 to-yellow-500",
};

const rarityBorders = {
  common: "border-gray-500/30",
  rare: "border-blue-500/30",
  epic: "border-purple-500/30",
  legendary: "border-amber-500/30",
};

const rarityLabels = {
  common: "Comum",
  rare: "Raro",
  epic: "Épico",
  legendary: "Lendário",
};

export const WorldCupBadgeGallery = ({ badges: propBadges }: WorldCupBadgeGalleryProps) => {
  const { data: allBadges, isLoading: loadingBadges } = useWorldCupBadges();
  const { data: userBadges, isLoading: loadingUserBadges } = useWorldCupUserBadges();

  const isLoading = loadingBadges || loadingUserBadges;

  // Convert DB badges to display format
  const convertBadges = (): BadgeDisplayData[] => {
    if (!allBadges) return [];

    const earnedBadgeIds = new Set(userBadges?.map((ub) => ub.badge_id) || []);

    return allBadges.map((badge) => {
      const userBadge = userBadges?.find((ub) => ub.badge_id === badge.id);
      const isEarned = earnedBadgeIds.has(badge.id);

      return {
        id: badge.id,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        rarity: badge.rarity as BadgeDisplayData["rarity"],
        status: isEarned ? "earned" : "locked",
        earnedAt: userBadge?.earned_at,
      };
    });
  };

  const badges = propBadges || convertBadges();
  const earnedCount = badges.filter((b) => b.status === "earned").length;

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-border/50 flex items-center gap-2">
          <WCAwardIcon className="h-5 w-5 text-amber-500" />
          <WCLoaderIcon className="h-4 w-4" />
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <WCAwardIcon className="h-5 w-5 text-amber-500" />
          <div>
            <h3 className="font-semibold text-foreground">Badges Copa 2026</h3>
            <p className="text-xs text-muted-foreground">
              {earnedCount} de {badges.length} conquistados
            </p>
          </div>
        </div>
        <Button asChild variant="ghost" size="sm" className="text-primary">
          <Link to="/profile">
            Ver todos
            <WCChevronRightIcon className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4">
        {badges.slice(0, 8).map((badge) => (
          <div
            key={badge.id}
            className={cn(
              "relative p-3 rounded-lg border transition-all",
              badge.status === "earned"
                ? `bg-gradient-to-br ${rarityColors[badge.rarity]}/10 ${rarityBorders[badge.rarity]}`
                : badge.status === "in_progress"
                ? "bg-card/50 border-border/50"
                : "bg-muted/30 border-border/30"
            )}
          >
            {/* Lock overlay */}
            {badge.status === "locked" && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50 rounded-lg backdrop-blur-[1px]">
                <WCLockIcon className="h-5 w-5 text-muted-foreground" />
              </div>
            )}

            {/* Badge content */}
            <div className={badge.status === "locked" ? "opacity-30" : ""}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{badge.icon}</span>
                {badge.status === "earned" && (
                  <WCSparklesIcon className="h-3 w-3 text-amber-500" />
                )}
              </div>
              <p className="font-medium text-sm text-foreground line-clamp-1">
                {badge.name}
              </p>
              <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                {badge.description}
              </p>

              {/* Rarity badge */}
              <div className={cn(
                "inline-block px-1.5 py-0.5 rounded text-[10px] font-medium",
                badge.rarity === "legendary" && "bg-amber-500/20 text-amber-500",
                badge.rarity === "epic" && "bg-purple-500/20 text-purple-500",
                badge.rarity === "rare" && "bg-blue-500/20 text-blue-500",
                badge.rarity === "common" && "bg-gray-500/20 text-gray-400",
              )}>
                {rarityLabels[badge.rarity]}
              </div>

              {/* Progress bar for in_progress badges */}
              {badge.status === "in_progress" && badge.progress !== undefined && (
                <div className="mt-2">
                  <Progress value={badge.progress} className="h-1" />
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {badge.progress}% completo
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
