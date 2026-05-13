import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { TrophyIcon, TrendUpIcon, TrendDownIcon, TargetIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

// Local icon
const MedalIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="14" r="6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8 8L6 2H9L12 5L15 2H18L16 8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 11V17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M9 14H15" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface MarketStats {
  market_name: string;
  total: number;
  correct: number;
  accuracy: number;
}

type CategoryFilter = "recommended" | "premium" | "elite_value";

export const MarketAccuracyRanking = () => {
  const [marketStats, setMarketStats] = useState<MarketStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<CategoryFilter>("recommended");
  const [overallStats, setOverallStats] = useState({
    total: 0,
    correct: 0,
    accuracy: 0
  });

  useEffect(() => {
    const fetchMarketStats = async () => {
      setLoading(true);
      try {
        // Categorias incluídas conforme o filtro escolhido
        const allowedCategories =
          filter === "elite_value"
            ? ["elite_value"]
            : filter === "premium"
            ? ["premium", "elite_value"]
            : ["recommended", "premium", "elite_value"];

        // Buscar resultados ligados a predições nas categorias filtradas
        const { data: results, error } = await supabase
          .from("prediction_results")
          .select("market_name, was_accurate, predictions!inner(category, is_filtered_out)")
          .in("predictions.category", allowedCategories)
          .eq("predictions.is_filtered_out", false);

        if (error) throw error;

        if (results && results.length > 0) {
          // Agrupar por mercado
          const grouped = results.reduce((acc: Record<string, { total: number; correct: number }>, r) => {
            if (!acc[r.market_name]) {
              acc[r.market_name] = { total: 0, correct: 0 };
            }
            acc[r.market_name].total++;
            if (r.was_accurate) acc[r.market_name].correct++;
            return acc;
          }, {});

          // Converter para array e calcular acurácia
          const statsArray = Object.entries(grouped)
            .map(([market_name, stats]) => ({
              market_name,
              total: stats.total,
              correct: stats.correct,
              accuracy: (stats.correct / stats.total) * 100
            }))
            .filter(s => s.total >= 3) // Mínimo de 3 predições para ranking
            .sort((a, b) => b.accuracy - a.accuracy);

          setMarketStats(statsArray);

          // Calcular estatísticas gerais
          const totalPredictions = results.length;
          const correctPredictions = results.filter(r => r.was_accurate).length;
          setOverallStats({
            total: totalPredictions,
            correct: correctPredictions,
            accuracy: totalPredictions > 0 ? (correctPredictions / totalPredictions) * 100 : 0
          });
        } else {
          setMarketStats([]);
          setOverallStats({ total: 0, correct: 0, accuracy: 0 });
        }
      } catch (error) {
        console.error('Erro ao buscar estatísticas de mercados:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMarketStats();
  }, [filter]);

  const getMedalIcon = (index: number) => {
    if (index === 0) return <TrophyIcon className="h-5 w-5 text-yellow-500" />;
    if (index === 1) return <MedalIcon className="h-5 w-5 text-gray-400" size={20} />;
    if (index === 2) return <MedalIcon className="h-5 w-5 text-amber-600" size={20} />;
    return <TargetIcon className="h-4 w-4 text-muted-foreground" />;
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 70) return "text-green-500";
    if (accuracy >= 50) return "text-yellow-500";
    return "text-red-500";
  };

  const getAccuracyBadge = (accuracy: number) => {
    if (accuracy >= 70) return "bg-green-500/10 text-green-500 border-green-500/20";
    if (accuracy >= 50) return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
    return "bg-red-500/10 text-red-500 border-red-500/20";
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (marketStats.length === 0) {
    return (
      <Card className="p-8 text-center">
        <TargetIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Sem dados suficientes</h3>
        <p className="text-muted-foreground">
          Aguardando mais partidas finalizadas para calcular estatísticas de acurácia.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtro de categoria */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as CategoryFilter)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="recommended">Recomendados</TabsTrigger>
          <TabsTrigger value="premium">Premium</TabsTrigger>
          <TabsTrigger value="elite_value">Elite Value</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Overall Stats */}
      <Card className="p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">
              Acurácia —{" "}
              {filter === "elite_value"
                ? "Elite Value"
                : filter === "premium"
                ? "Premium"
                : "Recomendados"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {overallStats.total > 0
                ? `Baseado em ${overallStats.total} palpites validados`
                : "Aguardando palpites desta categoria"}
            </p>
          </div>
          <div className="text-right">
            <span className={cn("text-4xl font-bold", getAccuracyColor(overallStats.accuracy))}>
              {overallStats.accuracy.toFixed(1)}%
            </span>
            <p className="text-sm text-muted-foreground">
              {overallStats.correct} de {overallStats.total} acertos
            </p>
          </div>
        </div>
      </Card>

      {/* Market Ranking */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrophyIcon className="h-5 w-5 text-yellow-500" />
          Ranking de Mercados por Acurácia
        </h3>
        
        <div className="space-y-3">
          {marketStats.slice(0, 10).map((market, index) => (
            <div
              key={market.market_name}
              className={cn(
                "flex items-center justify-between p-4 rounded-lg border transition-all",
                index < 3 ? "bg-primary/5 border-primary/20" : "bg-card border-border"
              )}
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8">
                  {getMedalIcon(index)}
                </div>
                <div>
                  <p className="font-medium">{market.market_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {market.correct} de {market.total} predições
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Badge 
                  variant="outline" 
                  className={cn("font-bold", getAccuracyBadge(market.accuracy))}
                >
                  {market.accuracy.toFixed(1)}%
                </Badge>
                {market.accuracy >= 60 ? (
                  <TrendUpIcon className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendDownIcon className="h-4 w-4 text-red-500" />
                )}
              </div>
            </div>
          ))}
        </div>

        {marketStats.length > 10 && (
          <p className="text-sm text-muted-foreground text-center mt-4">
            Mostrando top 10 de {marketStats.length} mercados
          </p>
        )}
      </Card>

      {/* Bottom performers */}
      {marketStats.length > 5 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-muted-foreground">
            <TrendDownIcon className="h-5 w-5 text-red-500" />
            Mercados com Menor Acurácia
          </h3>
          
          <div className="space-y-2">
            {marketStats
              .slice(-3)
              .reverse()
              .map((market) => (
                <div
                  key={market.market_name}
                  className="flex items-center justify-between p-3 rounded-lg bg-red-500/5 border border-red-500/10"
                >
                  <div>
                    <p className="font-medium text-sm">{market.market_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {market.correct}/{market.total} acertos
                    </p>
                  </div>
                  <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
                    {market.accuracy.toFixed(1)}%
                  </Badge>
                </div>
              ))}
          </div>
        </Card>
      )}
    </div>
  );
};
