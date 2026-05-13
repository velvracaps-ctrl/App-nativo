import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioIcon, TargetIcon, AlertIcon } from "@/components/icons";

// Inline Goal icon
const GoalIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="3" y="6" width="18" height="12" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 6V18M3 12H21" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

interface LiveMatchStatsProps {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  matchData?: any;
}

interface GoalEvent {
  minute: number;
  player: string | null;
  type: string;
}

interface CardEvent {
  minute: number;
  player: string | null;
  card: string;
}

export const LiveMatchStats = ({ homeTeam, awayTeam, matchData }: LiveMatchStatsProps) => {
  // Para jogos que não estão ao vivo
  if (!matchData || matchData.status !== 'live') {
    return (
      <Card className="p-6 text-center">
        <RadioIcon size={32} className="mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Estatísticas ao vivo disponíveis durante a partida
        </p>
      </Card>
    );
  }

  // Dados reais do matchData - agora declarados apenas uma vez
  const goalsHome: GoalEvent[] = matchData.goals_home || [];
  const goalsAway: GoalEvent[] = matchData.goals_away || [];
  const cardsHome: CardEvent[] = matchData.cards_home || [];
  const cardsAway: CardEvent[] = matchData.cards_away || [];
  const elapsed = matchData.elapsed || 0;
  const period = matchData.period || '';
  const homeScore = matchData.home_score || 0;
  const awayScore = matchData.away_score || 0;

  // Se não há dados de tempo/período, mostrar estado de aguardando
  if (!elapsed && !period) {
    return (
      <Card className="p-6 text-center border-primary/30">
        <RadioIcon size={32} className="mx-auto mb-2 text-primary animate-pulse" />
        <p className="text-sm text-muted-foreground mb-2">
          Aguardando dados da partida...
        </p>
        <div className="flex items-center justify-center gap-4 text-2xl font-bold">
          <span>{homeTeam}</span>
          <span className="text-primary">{homeScore}</span>
          <span className="text-muted-foreground">×</span>
          <span className="text-accent">{awayScore}</span>
          <span>{awayTeam}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-4">
          Os dados serão atualizados automaticamente quando disponíveis
        </p>
      </Card>
    );
  }


  // Contagem de cartões
  const yellowCardsHome = cardsHome.filter(c => c.card?.includes('Yellow')).length;
  const redCardsHome = cardsHome.filter(c => c.card?.includes('Red')).length;
  const yellowCardsAway = cardsAway.filter(c => c.card?.includes('Yellow')).length;
  const redCardsAway = cardsAway.filter(c => c.card?.includes('Red')).length;

  const getPeriodLabel = (p: string) => {
    switch (p) {
      case '1T': return '1º Tempo';
      case '2T': return '2º Tempo';
      case 'HT': return 'Intervalo';
      case 'ET': return 'Prorrogação';
      case 'P': return 'Pênaltis';
      case 'FT': return 'Fim de Jogo';
      default: return p;
    }
  };

  return (
    <Card className="p-6 border-primary/30 shadow-[0_0_20px_hsl(var(--neon-green)/0.2)]">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <RadioIcon size={20} className="text-primary animate-pulse" />
          Estatísticas ao Vivo
        </h3>
        <div className="flex items-center gap-2">
          <Badge className="bg-primary/20 text-primary border-primary/50 animate-pulse">
            {elapsed}'
          </Badge>
          <Badge variant="outline" className="text-xs">
            {getPeriodLabel(period)}
          </Badge>
        </div>
      </div>

      {/* Placar Atual */}
      <div className="flex items-center justify-center gap-6 mb-8 py-4 bg-card-foreground/5 rounded-lg">
        <div className="text-center">
          <p className="text-sm font-medium text-muted-foreground mb-1">{homeTeam}</p>
          <p className="text-4xl font-bold text-primary">{homeScore}</p>
        </div>
        <span className="text-2xl text-muted-foreground">×</span>
        <div className="text-center">
          <p className="text-sm font-medium text-muted-foreground mb-1">{awayTeam}</p>
          <p className="text-4xl font-bold text-accent">{awayScore}</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Gols */}
        {(goalsHome.length > 0 || goalsAway.length > 0) && (
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <h4 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
              <GoalIcon size={16} />
              GOLS
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                {goalsHome.map((goal, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <span className="text-primary font-bold">⚽</span>
                    <span className="text-muted-foreground">{goal.minute}'</span>
                    <span className="font-medium truncate">{goal.player || 'Jogador'}</span>
                    {goal.type === 'Penalty' && <Badge variant="outline" className="text-xs">Pên</Badge>}
                    {goal.type === 'Own Goal' && <Badge variant="destructive" className="text-xs">GC</Badge>}
                  </div>
                ))}
                {goalsHome.length === 0 && (
                  <p className="text-xs text-muted-foreground">Sem gols</p>
                )}
              </div>
              <div className="space-y-2">
                {goalsAway.map((goal, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <span className="text-accent font-bold">⚽</span>
                    <span className="text-muted-foreground">{goal.minute}'</span>
                    <span className="font-medium truncate">{goal.player || 'Jogador'}</span>
                    {goal.type === 'Penalty' && <Badge variant="outline" className="text-xs">Pên</Badge>}
                    {goal.type === 'Own Goal' && <Badge variant="destructive" className="text-xs">GC</Badge>}
                  </div>
                ))}
                {goalsAway.length === 0 && (
                  <p className="text-xs text-muted-foreground">Sem gols</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Cartões */}
        <div className="p-4 bg-accent/5 border border-accent/20 rounded-lg">
          <h4 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
            <AlertIcon size={16} />
            CARTÕES
          </h4>
          
          {/* Resumo de cartões */}
          <div className="flex justify-between items-center mb-4 p-3 bg-background rounded-md">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">{homeTeam}</span>
              <div className="flex gap-1">
                <Badge className="bg-yellow-500 text-black">{yellowCardsHome}</Badge>
                <Badge className="bg-red-600 text-white">{redCardsHome}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                <Badge className="bg-yellow-500 text-black">{yellowCardsAway}</Badge>
                <Badge className="bg-red-600 text-white">{redCardsAway}</Badge>
              </div>
              <span className="text-sm font-medium">{awayTeam}</span>
            </div>
          </div>

          {/* Lista de cartões */}
          {(cardsHome.length > 0 || cardsAway.length > 0) && (
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                {cardsHome.map((card, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className={`w-3 h-4 rounded-sm ${card.card?.includes('Red') ? 'bg-red-600' : 'bg-yellow-500'}`} />
                    <span className="text-muted-foreground">{card.minute}'</span>
                    <span className="truncate">{card.player || 'Jogador'}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                {cardsAway.map((card, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className={`w-3 h-4 rounded-sm ${card.card?.includes('Red') ? 'bg-red-600' : 'bg-yellow-500'}`} />
                    <span className="text-muted-foreground">{card.minute}'</span>
                    <span className="truncate">{card.player || 'Jogador'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {cardsHome.length === 0 && cardsAway.length === 0 && (
            <p className="text-xs text-muted-foreground text-center">Nenhum cartão até o momento</p>
          )}
        </div>

        {/* Timeline dos eventos */}
        {(goalsHome.length > 0 || goalsAway.length > 0 || cardsHome.length > 0 || cardsAway.length > 0) && (
          <div className="pt-4 border-t border-border">
            <h4 className="text-sm font-semibold text-muted-foreground mb-3">TIMELINE</h4>
            <div className="relative">
              {/* Barra de progresso do jogo */}
              <div className="h-2 bg-muted rounded-full overflow-hidden mb-4">
                <div 
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${Math.min((elapsed / 90) * 100, 100)}%` }}
                />
              </div>
              
              {/* Eventos na timeline */}
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {[
                  ...goalsHome.map(g => ({ ...g, team: 'home', type: 'goal' as const })),
                  ...goalsAway.map(g => ({ ...g, team: 'away', type: 'goal' as const })),
                  ...cardsHome.map(c => ({ ...c, team: 'home', type: 'card' as const })),
                  ...cardsAway.map(c => ({ ...c, team: 'away', type: 'card' as const }))
                ]
                  .sort((a, b) => a.minute - b.minute)
                  .map((event, idx) => (
                    <div 
                      key={idx} 
                      className={`flex items-center gap-2 text-xs p-2 rounded ${
                        event.team === 'home' ? 'bg-primary/10' : 'bg-accent/10'
                      }`}
                    >
                      <span className="font-bold text-muted-foreground w-8">{event.minute}'</span>
                      {event.type === 'goal' ? (
                        <span>⚽</span>
                      ) : (
                        <span className={`w-3 h-4 rounded-sm ${
                          (event as CardEvent).card?.includes('Red') ? 'bg-red-600' : 'bg-yellow-500'
                        }`} />
                      )}
                      <span className="truncate">{event.player || 'Jogador'}</span>
                      <span className="text-muted-foreground ml-auto">
                        {event.team === 'home' ? homeTeam : awayTeam}
                      </span>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        )}

        {/* Nota sobre dados */}
        <p className="text-xs text-center text-muted-foreground pt-2">
          📊 Dados atualizados a cada 30 segundos
        </p>
      </div>
    </Card>
  );
};
