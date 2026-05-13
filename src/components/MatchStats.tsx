import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Match } from "@/hooks/useMatches";
import { TargetIcon, AlertIcon, FlagIcon } from "@/components/icons";

// Inline icons for specific stats
const CircleDotIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="3" fill="currentColor" />
  </svg>
);

const CornerIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M19 15L12 15L12 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19 15L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
  </svg>
);

const SquareIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="4" y="4" width="16" height="16" rx="2" fill="currentColor" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

interface MatchStatsProps {
  match: Match;
}

interface StatRowProps {
  label: string;
  homeValue: number;
  awayValue: number;
  icon?: React.ReactNode;
  isPercentage?: boolean;
}

const StatRow = ({ label, homeValue, awayValue, icon, isPercentage = false }: StatRowProps) => {
  const total = homeValue + awayValue || 1;
  const homePercent = (homeValue / total) * 100;
  
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-foreground">{homeValue}{isPercentage ? '%' : ''}</span>
        <div className="flex items-center gap-1 text-muted-foreground">
          {icon}
          <span className="text-xs">{label}</span>
        </div>
        <span className="font-medium text-foreground">{awayValue}{isPercentage ? '%' : ''}</span>
      </div>
      <div className="flex gap-1 h-2">
        <div 
          className="bg-primary/70 rounded-l transition-all duration-500"
          style={{ width: `${homePercent}%` }}
        />
        <div 
          className="bg-muted-foreground/40 rounded-r transition-all duration-500"
          style={{ width: `${100 - homePercent}%` }}
        />
      </div>
    </div>
  );
};

export const MatchStats = ({ match }: MatchStatsProps) => {
  const hasStats = (match.possession_home || 0) > 0 || 
                   (match.shots_home || 0) > 0 || 
                   (match.corners_home || 0) > 0;

  if (!hasStats && match.status === 'upcoming') {
    return (
      <Card className="bg-card/50 backdrop-blur">
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">
            Estatísticas disponíveis durante o jogo
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 backdrop-blur">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <TargetIcon size={20} className="text-primary" />
          Estatísticas do Jogo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Posse de Bola */}
        <StatRow 
          label="Posse de Bola" 
          homeValue={match.possession_home || 50} 
          awayValue={match.possession_away || 50}
          icon={<CircleDotIcon size={12} />}
          isPercentage
        />

        {/* Finalizações */}
        <StatRow 
          label="Finalizações" 
          homeValue={match.shots_home || 0} 
          awayValue={match.shots_away || 0}
          icon={<TargetIcon size={12} />}
        />

        {/* Finalizações no Gol */}
        <StatRow 
          label="Chutes no Gol" 
          homeValue={match.shots_on_target_home || 0} 
          awayValue={match.shots_on_target_away || 0}
          icon={<TargetIcon size={12} />}
        />

        {/* Escanteios */}
        <StatRow 
          label="Escanteios" 
          homeValue={match.corners_home || 0} 
          awayValue={match.corners_away || 0}
          icon={<CornerIcon size={12} />}
        />

        {/* Faltas */}
        <StatRow 
          label="Faltas" 
          homeValue={match.fouls_home || 0} 
          awayValue={match.fouls_away || 0}
          icon={<AlertIcon size={12} />}
        />

        {/* Impedimentos */}
        <StatRow 
          label="Impedimentos" 
          homeValue={match.offsides_home || 0} 
          awayValue={match.offsides_away || 0}
          icon={<FlagIcon size={12} />}
        />

        {/* Cartões */}
        <div className="pt-2 border-t border-border/50">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <SquareIcon size={12} className="fill-yellow-500 text-yellow-500" />
                <span className="text-sm font-medium">{match.yellow_cards_home || 0}</span>
              </div>
              <div className="flex items-center gap-1">
                <SquareIcon size={12} className="fill-red-500 text-red-500" />
                <span className="text-sm font-medium">{match.red_cards_home || 0}</span>
              </div>
            </div>
            <span className="text-xs text-muted-foreground">Cartões</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <SquareIcon size={12} className="fill-yellow-500 text-yellow-500" />
                <span className="text-sm font-medium">{match.yellow_cards_away || 0}</span>
              </div>
              <div className="flex items-center gap-1">
                <SquareIcon size={12} className="fill-red-500 text-red-500" />
                <span className="text-sm font-medium">{match.red_cards_away || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MatchStats;
