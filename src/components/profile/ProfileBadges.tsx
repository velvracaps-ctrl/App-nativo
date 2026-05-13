import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useBadges, UserBadge, Badge as BadgeType } from "@/hooks/useBadges";
import { Skeleton } from "@/components/ui/skeleton";
import { TrophyIcon, LockIcon, StarIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { getBadgeImage, getBadgeColor } from "@/utils/badgeImages";
import { BadgeImage } from "@/components/BadgeImage";

interface BadgeItemProps {
  badge: BadgeType;
  earned?: UserBadge;
  isLocked: boolean;
}

const BadgeItem = ({ badge, earned, isLocked }: BadgeItemProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div 
            className={cn(
              "relative flex flex-col items-center p-3 rounded-xl transition-all duration-300 cursor-pointer group",
              isLocked 
                ? "bg-muted/30 opacity-60" 
                : "bg-card/50 hover:scale-105 hover:shadow-lg hover:shadow-primary/20 border border-primary/20"
            )}
          >
            {/* Badge Image */}
            <div className={cn(
              "relative w-16 h-16 mb-2 flex items-center justify-center",
            )}>
              <BadgeImage 
                name={badge.name}
                requirementType={badge.requirement_type}
                size="lg"
                showGlow={!isLocked}
                grayscale={isLocked}
              />
              
              {/* Lock overlay for locked badges */}
              {isLocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/50 rounded-full">
                  <LockIcon className="h-5 w-5 text-muted-foreground" />
                </div>
              )}
            </div>
            
            {/* Badge Name */}
            <span className={cn(
              "text-xs font-medium text-center line-clamp-2",
              isLocked ? "text-muted-foreground" : "text-foreground"
            )}>
              {badge.name}
            </span>
            
            {/* Earned indicator */}
            {earned && (
              <div className="absolute -top-1 -right-1 p-1 bg-primary rounded-full shadow-lg shadow-primary/30">
                <StarIcon className="h-3 w-3 text-primary-foreground fill-current" />
              </div>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold flex items-center gap-2">
              {badge.icon} {badge.name}
            </p>
            <p className="text-xs text-muted-foreground">{badge.description}</p>
            {earned ? (
              <p className="text-xs text-primary font-medium">
                ✅ Conquistado em {format(new Date(earned.earned_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                🔒 Requisito: {badge.requirement_value} {badge.requirement_type}
              </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export const ProfileBadges = () => {
  const { badges, userBadges, loading } = useBadges();

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Skeleton className="h-5 w-5 rounded" />
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </Card>
    );
  }

  const earnedCount = userBadges.length;
  const totalCount = badges.length;

  // Sort badges: earned first, then by requirement value
  const sortedBadges = [...badges].sort((a, b) => {
    const aEarned = userBadges.some(ub => ub.id === a.id);
    const bEarned = userBadges.some(ub => ub.id === b.id);
    
    if (aEarned && !bEarned) return -1;
    if (!aEarned && bEarned) return 1;
    return a.requirement_value - b.requirement_value;
  });

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <TrophyIcon className="h-5 w-5 text-primary" />
          Conquistas
        </h3>
        <Badge variant="outline" className="text-xs">
          {earnedCount}/{totalCount}
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>Progresso</span>
          <span>{totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
            style={{ width: `${totalCount > 0 ? (earnedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>

      {badges.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <TrophyIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Nenhuma conquista disponível ainda.</p>
          <p className="text-xs mt-1">Continue usando a plataforma para desbloquear!</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {sortedBadges.map((badge) => {
            const earned = userBadges.find(ub => ub.id === badge.id);
            return (
              <BadgeItem 
                key={badge.id} 
                badge={badge} 
                earned={earned}
                isLocked={!earned}
              />
            );
          })}
        </div>
      )}

      {/* Recent Badges */}
      {userBadges.length > 0 && (
        <div className="mt-6 pt-4 border-t">
          <p className="text-xs text-muted-foreground mb-2">Conquista mais recente</p>
          <div className="flex items-center gap-3">
            <BadgeImage 
              name={userBadges[userBadges.length - 1].name}
              requirementType={userBadges[userBadges.length - 1].requirement_type}
              size="md"
              showGlow
            />
            <div>
              <p className="font-medium text-sm">{userBadges[userBadges.length - 1].name}</p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(userBadges[userBadges.length - 1].earned_at), "dd/MM/yyyy", { locale: ptBR })}
              </p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};