import { Card } from "@/components/ui/card";
import { useAnalytics } from "@/hooks/useAnalytics";
import { TrendUpIcon, TrendDownIcon, AccuracyTargetIcon, TrophyIcon, ChartBarsIcon } from "@/components/icons";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

export const AnalyticsDashboard = () => {
  const { analytics, loading } = useAnalytics();

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  if (!analytics) return null;

  const profitColor = analytics.totalProfit >= 0 ? "text-primary" : "text-destructive";
  const roiColor = analytics.roi >= 0 ? "text-primary" : "text-destructive";

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Taxa de Acerto</span>
            <AccuracyTargetIcon size={16} className="text-primary" />
          </div>
          <div className="text-2xl font-bold">{analytics.winRate.toFixed(1)}%</div>
          <p className="text-xs text-muted-foreground mt-1">
            {analytics.totalBets} análises no total
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Lucro Total</span>
            {analytics.totalProfit >= 0 ? (
              <TrendUpIcon size={16} className="text-primary" />
            ) : (
              <TrendDownIcon size={16} className="text-destructive" />
            )}
          </div>
          <div className={`text-2xl font-bold ${profitColor}`}>
            R$ {analytics.totalProfit.toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Virtual wallet</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">ROI</span>
            <ChartBarsIcon size={16} className="text-accent" />
          </div>
          <div className={`text-2xl font-bold ${roiColor}`}>
            {analytics.roi >= 0 ? "+" : ""}
            {analytics.roi.toFixed(1)}%
          </div>
          <p className="text-xs text-muted-foreground mt-1">Retorno sobre investimento</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Melhor Mercado</span>
            <TrophyIcon size={16} className="text-accent" />
          </div>
          <div className="text-lg font-bold">
            {analytics.bestMarket?.name || "N/A"}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {analytics.bestMarket
              ? `${analytics.bestMarket.winRate.toFixed(1)}% de acerto`
              : "Mais análises para ver"}
          </p>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Performance Semanal */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Performance (7 dias)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={analytics.weeklyPerformance}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12 }}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
                {analytics.weeklyPerformance.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.profit >= 0
                        ? "hsl(var(--primary))"
                        : "hsl(var(--destructive))"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Breakdown por Mercado */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Mercados Favoritos</h3>
          <div className="space-y-3">
            {analytics.marketBreakdown.slice(0, 5).map((market) => (
              <div key={market.market} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{market.market}</span>
                    <span className="text-sm text-muted-foreground">
                      {market.winRate.toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${market.winRate}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground ml-3">
                  {market.bets} análises
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Insights */}
      {analytics.bestLeague && (
        <Card className="p-6 border-primary/20 bg-primary/5">
          <div className="flex items-start gap-3">
            <TrophyIcon size={20} className="text-primary mt-0.5" />
            <div>
              <h4 className="font-semibold mb-1">Melhor Liga</h4>
              <p className="text-sm text-muted-foreground">
                Você tem {analytics.bestLeague.winRate.toFixed(1)}% de acerto em{" "}
                <span className="font-semibold text-foreground">
                  {analytics.bestLeague.name}
                </span>
                . Continue focando nessa liga!
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};