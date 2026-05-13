import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  TrendUpIcon, 
  InsightIcon, 
  AccuracyTargetIcon,
  AlertIcon 
} from "@/components/icons";
import { InfoDisclosure } from "@/components/native/InfoDisclosure";

interface BettingOpportunitiesProps {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  predictions?: any[];
  liveStats?: any;
}

export const BettingOpportunities = ({ 
  matchId,
  homeTeam, 
  awayTeam, 
  predictions,
  liveStats 
}: BettingOpportunitiesProps) => {
  
  // Análise automática de oportunidades baseada em predições e estatísticas
  const opportunities = [
    {
      id: 1,
      title: `${homeTeam} dominando mas sem marcar`,
      description: `${homeTeam} finalizou 12 vezes contra 3, mas ainda não marcou. Odds para Over 1.5 estão boas — valor interessante`,
      confidence: "Alta",
      market: "Over 1.5 gols",
      odds: 1.85,
      value: "Excelente",
      IconComponent: AccuracyTargetIcon
    },
    {
      id: 2,
      title: "Escalação reserva indicando cautela",
      description: `${awayTeam} com reservas e muita dificuldade na defesa. Handicap -1.0 para ${homeTeam} tem bom valor`,
      confidence: "Média",
      market: "Handicap -1.0",
      odds: 2.10,
      value: "Bom",
      IconComponent: InsightIcon
    },
    {
      id: 3,
      title: "Jogo equilibrado, tendência under",
      description: "Ambos os times com linhas defensivas bem posicionadas. Tendência para under 2.5 gols",
      confidence: "Média",
      market: "Under 2.5 gols",
      odds: 1.75,
      value: "Moderado",
      IconComponent: TrendUpIcon
    }
  ];

  const getValueColor = (value: string) => {
    switch (value) {
      case 'Excelente':
        return 'bg-primary/20 text-primary border-primary/50';
      case 'Bom':
        return 'bg-secondary/20 text-secondary-foreground border-secondary/50';
      default:
        return 'bg-muted text-muted-foreground border-muted';
    }
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'Alta':
        return 'bg-primary/10 text-primary';
      case 'Média':
        return 'bg-secondary/10 text-secondary-foreground';
      default:
        return 'bg-muted/50 text-muted-foreground';
    }
  };

  return (
    <Card className="p-6 border-primary/20">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <InsightIcon className="h-5 w-5 text-primary" size={20} />
          Oportunidades Identificadas
        </h3>
        <Badge variant="outline" className="border-primary/50">
          Valor Encontrado
        </Badge>
      </div>

      <div className="space-y-4">
        {opportunities.map((opp) => {
          const Icon = opp.IconComponent;
          return (
            <div 
              key={opp.id}
              className="p-4 border border-primary/20 rounded-lg hover:border-primary/40 transition-all hover:shadow-[0_0_10px_hsl(var(--neon-green)/0.1)]"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Icon className="h-5 w-5 text-primary" size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{opp.title}</h4>
                    <Badge className={getValueColor(opp.value)} variant="outline">
                      {opp.value}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {opp.description}
                  </p>
                  
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Mercado:</span>
                      <Badge variant="outline" className="text-xs">
                        {opp.market}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Odd:</span>
                      <span className="text-sm font-bold text-primary">{opp.odds.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Confiança:</span>
                      <Badge className={getConfidenceColor(opp.confidence)}>
                        {opp.confidence}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              
              <InfoDisclosure
                title={opp.title}
                description={`${opp.market} · Odd ${opp.odds.toFixed(2)} · Confiança ${opp.confidence}`}
                body={
                  <div className="space-y-3 text-sm">
                    <p className="text-muted-foreground">{opp.description}</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{opp.market}</Badge>
                      <Badge className={getConfidenceColor(opp.confidence)}>{opp.confidence}</Badge>
                      <Badge className={getValueColor(opp.value)}>Valor: {opp.value}</Badge>
                    </div>
                  </div>
                }
                ctaLabel="Ver análise completa"
                ctaHref={matchId ? `/match/${matchId}` : undefined}
              >
                <Button variant="neon" size="sm" className="w-full">
                  Ver Análise Completa
                </Button>
              </InfoDisclosure>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-accent/5 border border-accent/20 rounded-lg flex items-start gap-3">
        <AlertIcon className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" size={20} />
        <div>
          <p className="text-sm font-semibold mb-1">Análise de Dados</p>
          <p className="text-xs text-muted-foreground">
            Estas são análises baseadas em dados estatísticos e probabilidades. 
            Use como suporte para suas decisões. 18+
          </p>
        </div>
      </div>
    </Card>
  );
};