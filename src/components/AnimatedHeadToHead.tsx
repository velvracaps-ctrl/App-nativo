import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { TrophyIcon, TrendUpIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface AnimatedHeadToHeadProps {
  homeTeam: string;
  awayTeam: string;
  homeWins: number;
  awayWins: number;
  draws: number;
}

export const AnimatedHeadToHead = ({
  homeTeam,
  awayTeam,
  homeWins,
  awayWins,
  draws,
}: AnimatedHeadToHeadProps) => {
  const [animated, setAnimated] = useState(false);
  
  const total = homeWins + awayWins + draws;
  const homePercent = total > 0 ? (homeWins / total) * 100 : 0;
  const drawPercent = total > 0 ? (draws / total) * 100 : 0;
  const awayPercent = total > 0 ? (awayWins / total) * 100 : 0;

  useEffect(() => {
    setTimeout(() => setAnimated(true), 100);
  }, []);

  return (
    <Card className="p-6 border-primary/20 bg-gradient-to-br from-background to-primary/5">
      <div className="flex items-center gap-2 mb-6">
        <TrophyIcon size={20} className="text-primary" />
        <h3 className="font-bold text-lg">Head to Head</h3>
        <span className="text-xs text-muted-foreground ml-auto">{total} jogos</span>
      </div>

      <div className="relative h-12 bg-muted/30 rounded-full overflow-hidden mb-6">
        <div
          className={cn(
            "absolute left-0 top-0 h-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-1000 ease-out flex items-center justify-center text-white font-bold text-sm",
            animated ? "opacity-100" : "opacity-0"
          )}
          style={{ width: animated ? `${homePercent}%` : "0%" }}
        >
          {homePercent > 15 && `${homeWins}`}
        </div>
        <div
          className={cn(
            "absolute top-0 h-full bg-gradient-to-r from-secondary to-secondary/80 transition-all duration-1000 ease-out delay-100 flex items-center justify-center text-white font-bold text-sm",
            animated ? "opacity-100" : "opacity-0"
          )}
          style={{
            left: animated ? `${homePercent}%` : "0%",
            width: animated ? `${drawPercent}%` : "0%",
          }}
        >
          {drawPercent > 10 && `${draws}`}
        </div>
        <div
          className={cn(
            "absolute right-0 top-0 h-full bg-gradient-to-r from-accent to-accent/80 transition-all duration-1000 ease-out delay-200 flex items-center justify-center text-white font-bold text-sm",
            animated ? "opacity-100" : "opacity-0"
          )}
          style={{ width: animated ? `${awayPercent}%` : "0%" }}
        >
          {awayPercent > 15 && `${awayWins}`}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-1">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-xs text-muted-foreground">{homeTeam}</span>
          </div>
          <div className="text-2xl font-bold text-primary">{homeWins}</div>
          <div className="text-xs text-muted-foreground">{homePercent.toFixed(0)}%</div>
        </div>
        
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-1">
            <div className="w-3 h-3 rounded-full bg-secondary" />
            <span className="text-xs text-muted-foreground">Empates</span>
          </div>
          <div className="text-2xl font-bold text-secondary">{draws}</div>
          <div className="text-xs text-muted-foreground">{drawPercent.toFixed(0)}%</div>
        </div>
        
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-1">
            <div className="w-3 h-3 rounded-full bg-accent" />
            <span className="text-xs text-muted-foreground">{awayTeam}</span>
          </div>
          <div className="text-2xl font-bold text-accent">{awayWins}</div>
          <div className="text-xs text-muted-foreground">{awayPercent.toFixed(0)}%</div>
        </div>
      </div>

      {homeWins > awayWins && homeWins > draws && (
        <div className="mt-4 flex items-center justify-center gap-2 text-primary animate-fade-in">
          <TrendUpIcon size={16} />
          <span className="text-sm font-semibold">{homeTeam} domina o confronto</span>
        </div>
      )}
      {awayWins > homeWins && awayWins > draws && (
        <div className="mt-4 flex items-center justify-center gap-2 text-accent animate-fade-in">
          <TrendUpIcon size={16} />
          <span className="text-sm font-semibold">{awayTeam} domina o confronto</span>
        </div>
      )}
      {draws >= homeWins && draws >= awayWins && draws > 0 && (
        <div className="mt-4 flex items-center justify-center gap-2 text-secondary animate-fade-in">
          <span className="text-sm font-semibold">Confronto muito equilibrado</span>
        </div>
      )}
    </Card>
  );
};
