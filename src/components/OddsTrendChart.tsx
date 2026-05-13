import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useOddsHistory } from "@/hooks/useOddsHistory";
import { LoaderIcon, TrendUpIcon } from "@/components/icons";
import { format } from "date-fns";

interface OddsTrendChartProps {
  predictionId: string;
  title?: string;
}

export const OddsTrendChart = ({ predictionId, title = "Evolução das Odds" }: OddsTrendChartProps) => {
  const { history, loading } = useOddsHistory(predictionId);

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex justify-center items-center h-64">
          <LoaderIcon size={32} className="animate-spin text-primary" />
        </div>
      </Card>
    );
  }

  if (!history || history.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendUpIcon size={20} className="text-primary" />
          {title}
        </h3>
        <div className="text-center py-8 text-sm text-muted-foreground">
          Dados insuficientes para exibir tendência
        </div>
      </Card>
    );
  }

  const chartData = history.map(point => ({
    time: format(new Date(point.recorded_at), 'HH:mm'),
    fullTime: new Date(point.recorded_at).toLocaleString('pt-BR'),
    odds: parseFloat(point.odds.toString()),
    probability: parseFloat((point.probability * 100).toFixed(2)),
  }));

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
        <TrendUpIcon size={20} className="text-primary" />
        {title}
      </h3>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis 
            dataKey="time" 
            className="text-xs"
            stroke="hsl(var(--muted-foreground))"
          />
          <YAxis 
            yAxisId="left"
            className="text-xs"
            stroke="hsl(var(--muted-foreground))"
            label={{ value: 'Odds', angle: -90, position: 'insideLeft' }}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            className="text-xs"
            stroke="hsl(var(--muted-foreground))"
            label={{ value: 'Probabilidade (%)', angle: 90, position: 'insideRight' }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Legend />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="odds" 
            stroke="hsl(var(--accent))" 
            strokeWidth={2}
            dot={{ fill: 'hsl(var(--accent))', r: 4 }}
            activeDot={{ r: 6 }}
            name="Odds"
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="probability" 
            stroke="hsl(var(--primary))" 
            strokeWidth={2}
            dot={{ fill: 'hsl(var(--primary))', r: 4 }}
            activeDot={{ r: 6 }}
            name="Probabilidade (%)"
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-4 grid grid-cols-2 gap-4 text-center">
        <div className="p-3 bg-accent/10 rounded-lg">
          <div className="text-sm text-muted-foreground">Odds Atual</div>
          <div className="text-2xl font-bold text-accent">
            {chartData[chartData.length - 1]?.odds.toFixed(2)}
          </div>
        </div>
        <div className="p-3 bg-primary/10 rounded-lg">
          <div className="text-sm text-muted-foreground">Probabilidade Atual</div>
          <div className="text-2xl font-bold text-primary">
            {chartData[chartData.length - 1]?.probability.toFixed(1)}%
          </div>
        </div>
      </div>
    </Card>
  );
};
