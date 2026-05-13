import { useBadges } from "@/hooks/useBadges";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrophyIcon, LockIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { getBadgeImage } from "@/utils/badgeImages";

export const BadgesDisplay = () => {
  const { badges, userBadges, loading } = useBadges();

  if (loading) {
    return (
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  const hasBadge = (badgeId: string) => userBadges.some(ub => ub.id === badgeId);

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <TrophyIcon className="h-5 w-5 text-primary" size={20} />
        <h3 className="font-semibold">Conquistas</h3>
        <span className="text-sm text-muted-foreground ml-auto">
          {userBadges.length}/{badges.length}
        </span>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {badges.map((badge) => {
          const earned = hasBadge(badge.id);
          const badgeImage = getBadgeImage(badge.name);
          
          return (
            <div
              key={badge.id}
              className={cn(
                "relative p-3 rounded-xl border-2 transition-all group",
                earned
                  ? "bg-gradient-to-br from-primary/20 to-primary/5 border-primary/50 shadow-[0_0_20px_hsl(var(--primary)/0.3)]"
                  : "bg-muted/30 border-muted-foreground/20 opacity-60"
              )}
            >
              {/* Badge Image */}
              <div className={cn(
                "relative w-14 h-14 mx-auto mb-2",
                !earned && "grayscale"
              )}>
                {badgeImage ? (
                  <img 
                    src={badgeImage} 
                    alt={badge.name}
                    className={cn(
                      "w-full h-full object-contain drop-shadow-lg transition-all duration-300",
                      earned && "group-hover:drop-shadow-[0_0_12px_rgba(34,197,94,0.5)]"
                    )}
                  />
                ) : (
                  <div className={cn(
                    "w-full h-full flex items-center justify-center rounded-full",
                    earned ? "bg-gradient-to-br from-primary to-accent" : "bg-muted"
                  )}>
                    <TrophyIcon className={cn(
                      "h-6 w-6",
                      earned ? "text-white" : "text-muted-foreground"
                    )} size={24} />
                  </div>
                )}
                
                {/* Lock overlay */}
                {!earned && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <LockIcon className="h-5 w-5 text-muted-foreground" size={20} />
                  </div>
                )}
              </div>
              
              <h4 className="font-semibold text-xs text-center mb-1 line-clamp-1">{badge.name}</h4>
              <p className="text-[10px] text-muted-foreground text-center line-clamp-2">
                {badge.description}
              </p>
              
              {/* Hover info */}
              <div className="absolute inset-0 bg-background/95 rounded-xl p-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex flex-col justify-center">
                <p className="font-semibold text-xs mb-1 text-center">{badge.name}</p>
                <p className="text-[10px] text-muted-foreground mb-2 text-center line-clamp-3">
                  {badge.description}
                </p>
                <p className={cn(
                  "text-xs text-center font-medium",
                  earned ? "text-primary" : "text-muted-foreground"
                )}>
                  {earned ? "✅ Conquistado!" : "🔒 Bloqueado"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
