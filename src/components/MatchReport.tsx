import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileIcon, CheckCircleIcon, XCircleIcon, TrophyIcon } from "@/components/icons";

interface MatchReportProps {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  finalScore?: { home: number; away: number };
  matchData?: any;
}

export const MatchReport = ({ 
  homeTeam, 
  awayTeam, 
  finalScore,
  matchData 
}: MatchReportProps) => {
  
  if (!matchData || matchData.status !== 'finished') {
    return null;
  }

  // Estatísticas finais (seriam carregadas do banco)
  const finalStats = {
    possession: { home: 58, away: 42 },
    shots: { home: 15, away: 8 },
    shotsOnTarget: { home: 6, away: 3 },
    corners: { home: 8, away: 4 },
    xG: { home: 2.1, away: 0.9 }
  };

  // Oportunidades que se confirmaram
  const confirmedOpportunities = [
    {
      prediction: "Over 1.5 gols",
      result: "confirmed",
      description: "Conforme previsto, o jogo teve mais de 1.5 gols"
    },
    {
      prediction: "Vitória mandante",
      result: "confirmed",
      description: `${homeTeam} dominou e venceu como esperado`
    }
  ];

  return (
    <Card className="p-6 border-primary/20">
      <div className="flex items-center gap-2 mb-6">
        <FileIcon size={20} className="text-primary" />
        <h3 className="text-xl font-bold">Relatório Final da Partida</h3>
        <Badge className="bg-primary/20 text-primary border-primary/50 ml-auto">
          ENCERRADO
        </Badge>
      </div>

      {/* Placar Final */}
      <div className="mb-6 p-6 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg">
        <p className="text-sm text-muted-foreground text-center mb-2">PLACAR FINAL</p>
        <div className="flex items-center justify-center gap-4">
          <div className="text-center">
            <p className="text-lg font-semibold">{homeTeam}</p>
            <p className="text-4xl font-bold text-primary">{finalScore?.home || 0}</p>
          </div>
          <span className="text-2xl font-bold text-muted-foreground">×</span>
          <div className="text-center">
            <p className="text-lg font-semibold">{awayTeam}</p>
            <p className="text-4xl font-bold text-accent">{finalScore?.away || 0}</p>
          </div>
        </div>
      </div>

      {/* Estatísticas Finais */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-muted-foreground mb-3">ESTATÍSTICAS FINAIS</h4>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold">{finalStats.possession.home}%</p>
            <p className="text-xs text-muted-foreground">Posse</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{finalStats.shots.home}</p>
            <p className="text-xs text-muted-foreground">Finalizações</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{finalStats.xG.home.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">xG</p>
          </div>
        </div>
      </div>

      {/* Oportunidades Confirmadas */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-muted-foreground mb-3">
          OPORTUNIDADES QUE SE CONFIRMARAM
        </h4>
        <div className="space-y-2">
          {confirmedOpportunities.map((opp, idx) => (
            <div 
              key={idx}
              className="flex items-start gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg"
            >
              {opp.result === 'confirmed' ? (
                <CheckCircleIcon size={20} className="text-primary flex-shrink-0 mt-0.5" />
              ) : (
                <XCircleIcon size={20} className="text-muted-foreground flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold text-sm">{opp.prediction}</p>
                <p className="text-xs text-muted-foreground">{opp.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lições Aprendidas */}
      <div className="p-4 bg-accent/5 border border-accent/20 rounded-lg">
        <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
          <TrophyIcon size={16} className="text-accent" />
          Lições e Pontos de Atenção
        </h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-accent mt-1">•</span>
            <span>O domínio de posse se confirmou em gols, validando a análise pré-jogo</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-accent mt-1">•</span>
            <span>Expected Goals (xG) esteve alinhado com o resultado real</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-accent mt-1">•</span>
            <span>Desfalques importantes impactaram o desempenho como previsto</span>
          </li>
        </ul>
      </div>
    </Card>
  );
};
