import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GridIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface HeatmapCell {
  market: string;
  confidence: number;
  count: number;
}

interface ConfidenceHeatmapProps {
  predictions: any[];
}

export const ConfidenceHeatmap = ({ predictions }: ConfidenceHeatmapProps) => {
  // Group predictions by market type and calculate average confidence
  // Note: probability in DB is stored as decimal (0-1)
  const marketGroups = predictions.reduce((acc: Record<string, { total: number; count: number }>, p) => {
    const marketType = p.market_type || 'outros';
    if (!acc[marketType]) {
      acc[marketType] = { total: 0, count: 0 };
    }
    // Convert probability to percentage (0-1 -> 0-100)
    const prob = p.probability || 0;
    const probPercent = prob > 1 ? prob : prob * 100;
    acc[marketType].total += probPercent;
    acc[marketType].count += 1;
    return acc;
  }, {});

  const heatmapData: HeatmapCell[] = Object.entries(marketGroups)
    .map(([market, data]: [string, { total: number; count: number }]) => ({
      market: formatMarketName(market),
      confidence: data.count > 0 ? data.total / data.count : 0,
      count: data.count,
    }))
    .filter(cell => cell.count > 0)
    .sort((a, b) => b.confidence - a.confidence);

  function formatMarketName(market: string): string {
    const names: Record<string, string> = {
      'result': 'Resultado',
      'goals': 'Gols',
      'btts': 'Ambas Marcam',
      'corners': 'Escanteios',
      'cards': 'Cartões',
      'double_chance': 'Dupla Chance',
      'outros': 'Outros',
    };
    return names[market] || market;
  }

  const getHeatColor = (confidence: number) => {
    if (confidence >= 75) return 'bg-green-500';
    if (confidence >= 65) return 'bg-emerald-500';
    if (confidence >= 55) return 'bg-yellow-500';
    if (confidence >= 45) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getTextColor = (confidence: number) => {
    if (confidence >= 75) return 'text-green-400';
    if (confidence >= 65) return 'text-emerald-400';
    if (confidence >= 55) return 'text-yellow-400';
    if (confidence >= 45) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <Card className="border-purple-500/20 bg-gradient-to-br from-card to-purple-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <GridIcon size={20} className="text-purple-400" />
          Mapa de Confiança
          <Badge variant="outline" className="ml-auto text-xs bg-purple-500/10 text-purple-400 border-purple-500/30">
            Por Mercado
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Nível de confiança médio por tipo de mercado
        </p>
      </CardHeader>
      <CardContent>
        {heatmapData.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <GridIcon size={40} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">Sem dados de confiança</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {heatmapData.map((cell) => (
              <div
                key={cell.market}
                className="relative p-3 rounded-lg bg-background/50 border border-border/50 overflow-hidden"
              >
                {/* Heat indicator bar */}
                <div
                  className={`absolute bottom-0 left-0 h-1 ${getHeatColor(cell.confidence)} transition-all`}
                  style={{ width: `${cell.confidence}%` }}
                />
                
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{cell.market}</span>
                  <Badge variant="outline" className="text-xs">
                    {cell.count}
                  </Badge>
                </div>
                
                <div className={`text-2xl font-bold ${getTextColor(cell.confidence)}`}>
                  {cell.confidence.toFixed(0)}%
                </div>
                
                {/* Visual heat indicator */}
                <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getHeatColor(cell.confidence)} transition-all duration-500`}
                    style={{ width: `${cell.confidence}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs">
          <span className="text-muted-foreground">Baixa</span>
          <div className="flex gap-1">
            <div className="w-4 h-3 rounded bg-red-500" />
            <div className="w-4 h-3 rounded bg-orange-500" />
            <div className="w-4 h-3 rounded bg-yellow-500" />
            <div className="w-4 h-3 rounded bg-emerald-500" />
            <div className="w-4 h-3 rounded bg-green-500" />
          </div>
          <span className="text-muted-foreground">Alta</span>
        </div>
      </CardContent>
    </Card>
  );
};
