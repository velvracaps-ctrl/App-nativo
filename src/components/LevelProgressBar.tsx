import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ChartBarsIcon } from "@/components/icons";

interface LevelProgressBarProps {
  currentXP: number;
  level: number;
  className?: string;
}

const XP_PER_LEVEL = 1000;

export const LevelProgressBar = ({ currentXP, level, className }: LevelProgressBarProps) => {
  const xpForCurrentLevel = (level - 1) * XP_PER_LEVEL;
  const xpForNextLevel = level * XP_PER_LEVEL;
  const xpProgress = currentXP - xpForCurrentLevel;
  const xpNeeded = xpForNextLevel - xpForCurrentLevel;
  const progress = (xpProgress / xpNeeded) * 100;

  // Activity-based titles instead of gambling terms
  const getActivityTitle = (lvl: number) => {
    if (lvl < 5) return "Explorando";
    if (lvl < 10) return "Aprendendo";
    if (lvl < 20) return "Analisando";
    if (lvl < 30) return "Consistente";
    if (lvl < 50) return "Avançado";
    return "Expert";
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1.5">
            <ChartBarsIcon size={12} />
            Uso {level}
          </Badge>
          <span className="text-sm font-medium text-muted-foreground">
            {getActivityTitle(level)}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          {Math.round(progress)}% de atividade
        </span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
};