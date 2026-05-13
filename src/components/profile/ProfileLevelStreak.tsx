import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { FlameIcon, TrophyIcon, TrendUpIcon, StarIcon, LockIcon } from "@/components/icons";
import { useBadges } from "@/hooks/useBadges";
import { BadgeImage } from "@/components/BadgeImage";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ProfileLevelStreakProps {
  level: number;
  xp: number;
  streak: number;
  xpForNextLevel?: number;
}

const XP_PER_LEVEL = 1000;

export const ProfileLevelStreak = ({ level, xp, streak, xpForNextLevel = XP_PER_LEVEL }: ProfileLevelStreakProps) => {
  const { badges, userBadges, loading } = useBadges();
  const currentLevelXp = xp % XP_PER_LEVEL;
  const progressPercent = (currentLevelXp / XP_PER_LEVEL) * 100;
  const xpRemaining = XP_PER_LEVEL - currentLevelXp;

  const getLevelTitle = (lvl: number) => {
    if (lvl >= 50) return "Lenda";
    if (lvl >= 30) return "Mestre";
    if (lvl >= 20) return "Expert";
    if (lvl >= 10) return "Veterano";
    if (lvl >= 5) return "Apostador";
    return "Iniciante";
  };

  const getLevelColor = (lvl: number) => {
    if (lvl >= 50) return "from-yellow-400 to-amber-600";
    if (lvl >= 30) return "from-purple-400 to-purple-600";
    if (lvl >= 20) return "from-blue-400 to-blue-600";
    if (lvl >= 10) return "from-emerald-400 to-emerald-600";
    if (lvl >= 5) return "from-cyan-400 to-cyan-600";
    return "from-gray-400 to-gray-600";
  };

  const getStreakEmoji = (s: number) => {
    if (s >= 30) return "🔥🔥🔥";
    if (s >= 14) return "🔥🔥";
    if (s >= 7) return "🔥";
    if (s >= 3) return "⚽";
    return "";
  };

  // Get next badges to unlock (up to 4)
  const nextBadgesToUnlock = badges
    .filter(b => !userBadges.some(ub => ub.id === b.id))
    .sort((a, b) => a.requirement_value - b.requirement_value)
    .slice(0, 4);

  // Get recently earned badges (up to 2)
  const recentlyEarned = [...userBadges]
    .sort((a, b) => new Date(b.earned_at).getTime() - new Date(a.earned_at).getTime())
    .slice(0, 2);

  return (
    <Card className="p-4 bg-gradient-to-br from-card to-muted/30 border-primary/10">
      <div className="flex items-center gap-4">
        {/* Level Badge */}
        <div className="relative flex-shrink-0">
          <div className={cn(
            "w-16 h-16 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg",
            getLevelColor(level)
          )}>
            <span className="text-2xl font-bold text-white">{level}</span>
          </div>
          <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
            <StarIcon size={16} className="text-yellow-500 fill-yellow-500" />
          </div>
        </div>

        {/* Progress Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">{getLevelTitle(level)}</span>
              <span className="text-xs text-muted-foreground">Nível {level}</span>
            </div>
            <span className="text-xs text-muted-foreground">
              {currentLevelXp.toLocaleString()} / {XP_PER_LEVEL.toLocaleString()} XP
            </span>
          </div>
          
          <Progress 
            value={progressPercent} 
            className="h-2 mb-1.5"
          />
          
          <p className="text-xs text-muted-foreground">
            <TrendUpIcon size={12} className="inline mr-1" />
            {xpRemaining.toLocaleString()} XP para o próximo nível
          </p>
        </div>

        {/* Streak Counter */}
        {streak > 0 && (
          <div className="flex-shrink-0 text-center">
            <div className={cn(
              "w-14 h-14 rounded-xl flex flex-col items-center justify-center",
              streak >= 7 
                ? "bg-gradient-to-br from-orange-500 to-red-600 text-white" 
                : "bg-muted"
            )}>
              <FlameIcon 
                size={18} 
                className={streak >= 7 ? "text-yellow-300" : "text-orange-500"} 
              />
              <span className={cn(
                "text-lg font-bold -mt-0.5",
                streak >= 7 ? "text-white" : "text-foreground"
              )}>
                {streak}
              </span>
            </div>
            <span className="text-[10px] text-muted-foreground mt-1 block">
              {getStreakEmoji(streak)} dias
            </span>
          </div>
        )}
      </div>

      {/* Badges Preview Section */}
      {!loading && badges.length > 0 && (
        <div className="mt-4 pt-3 border-t border-border/50">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <TrophyIcon size={14} className="text-primary" />
              <span className="text-xs font-medium">Conquistas</span>
            </div>
            <span className="text-[10px] text-muted-foreground">
              {userBadges.length}/{badges.length} desbloqueadas
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Recently Earned Badges */}
            {recentlyEarned.map((badge) => (
              <TooltipProvider key={badge.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="relative">
                      <BadgeImage 
                        name={badge.name}
                        requirementType={badge.requirement_type}
                        size="sm"
                        showGlow
                      />
                      <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-primary rounded-full border border-background" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    <p className="font-medium">{badge.name}</p>
                    <p className="text-muted-foreground">✅ Conquistada!</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}

            {/* Divider if has both */}
            {recentlyEarned.length > 0 && nextBadgesToUnlock.length > 0 && (
              <div className="w-px h-6 bg-border/50 mx-1" />
            )}

            {/* Next Badges to Unlock (Locked) */}
            {nextBadgesToUnlock.map((badge) => (
              <TooltipProvider key={badge.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="relative opacity-50">
                      <BadgeImage 
                        name={badge.name}
                        requirementType={badge.requirement_type}
                        size="sm"
                        grayscale
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-background/40 rounded-full">
                        <LockIcon size={10} className="text-muted-foreground" />
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs max-w-[150px]">
                    <p className="font-medium">{badge.name}</p>
                    <p className="text-muted-foreground">
                      🔒 {badge.requirement_value} {badge.requirement_type}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
