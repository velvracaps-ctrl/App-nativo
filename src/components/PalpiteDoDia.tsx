import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendUpIcon, LockIcon } from "@/components/icons";
import { Link } from "react-router-dom";
import { useSubscription } from "@/hooks/useSubscription";

interface PalpiteDoDiaProps {
  match: {
    id: string;
    home_team: string;
    away_team: string;
    home_team_logo: string;
    away_team_logo: string;
    league: string;
    status?: string;
    match_date?: string;
  };
  prediction: {
    market_name: string;
    probability: number;
    confidence_level: string;
    justification: string;
    is_premium?: boolean;
  };
}

export const PalpiteDoDia = ({ match, prediction }: PalpiteDoDiaProps) => {
  const { subscriptionStatus } = useSubscription();
  const hasAccess = !prediction.is_premium || subscriptionStatus.subscribed;
  const probPercent = Math.round(prediction.probability * 100);
  
  const formatMatchTime = () => {
    if (!match.match_date) return '';
    
    const matchDate = new Date(match.match_date);
    const now = new Date();
    const diffMs = matchDate.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (match.status === 'live') {
      return 'AO VIVO AGORA';
    } else if (diffMins < 60) {
      return `Começa em ${diffMins} min`;
    } else if (diffMins < 1440) {
      const hours = Math.floor(diffMins / 60);
      return `Começa em ${hours}h`;
    } else {
      return matchDate.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  return (
    <Card className="relative overflow-hidden border border-primary/20">
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendUpIcon size={20} className="text-primary" />
            <h3 className="text-lg font-semibold">Análise em Destaque</h3>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {probPercent}%
            </Badge>
            <span className="text-xs text-muted-foreground">
              {formatMatchTime()}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between py-3 border-y border-border/50">
          <div className="flex items-center gap-2.5">
            <img src={match.home_team_logo} alt={match.home_team} className="w-10 h-10 object-contain" />
            <div>
              <div className="font-medium">{match.home_team}</div>
              <div className="text-xs text-muted-foreground">{match.league}</div>
            </div>
          </div>
          <span className="text-sm text-muted-foreground px-3">vs</span>
          <div className="flex items-center gap-2.5">
            <div className="text-right">
              <div className="font-medium">{match.away_team}</div>
              <div className="text-xs text-muted-foreground">{match.league}</div>
            </div>
            <img src={match.away_team_logo} alt={match.away_team} className="w-10 h-10 object-contain" />
          </div>
        </div>

        {hasAccess ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">{prediction.market_name}</span>
              <span className="text-sm text-muted-foreground">{probPercent}% probabilidade</span>
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${probPercent}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {prediction.justification}
            </p>
            <Link to={`/match/${match.id}`}>
              <Button variant="outline" size="sm" className="w-full">
                Ver análise completa
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3 text-center py-4">
            <LockIcon size={32} className="mx-auto text-muted-foreground" />
            <div>
              <p className="font-medium">Análise Avançada</p>
              <p className="text-sm text-muted-foreground">
                Disponível nos planos Pro e Elite
              </p>
            </div>
            <Link to="/plans">
              <Button variant="outline" size="sm">
                Ver planos
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Card>
  );
};
