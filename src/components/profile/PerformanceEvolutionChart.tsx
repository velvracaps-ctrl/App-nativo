import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TrendUpIcon } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';

interface MonthlyData {
  month: string;
  monthLabel: string;
  winRate: number;
  profit: number;
  totalBets: number;
  wonBets: number;
}

const PerformanceEvolutionChart = () => {
  const { user } = useAuth();
  const [data, setData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMonthlyData = async () => {
      if (!user) return;

      setLoading(true);

      try {
        // Get last 6 months of data
        const sixMonthsAgo = subMonths(new Date(), 5);
        const startDate = startOfMonth(sixMonthsAgo).toISOString();

        const { data: bets, error } = await supabase
          .from('virtual_bets')
          .select('created_at, result, profit_loss, bet_amount')
          .eq('user_id', user.id)
          .in('result', ['won', 'lost'])
          .gte('created_at', startDate)
          .order('created_at', { ascending: true });

        if (error) {
          console.error('Error fetching bets:', error);
          setLoading(false);
          return;
        }

        // Group by month
        const monthlyMap = new Map<string, { won: number; lost: number; profit: number }>();

        // Initialize all months
        for (let i = 5; i >= 0; i--) {
          const monthDate = subMonths(new Date(), i);
          const monthKey = format(monthDate, 'yyyy-MM');
          monthlyMap.set(monthKey, { won: 0, lost: 0, profit: 0 });
        }

        // Aggregate data
        bets?.forEach((bet) => {
          const monthKey = format(new Date(bet.created_at), 'yyyy-MM');
          const existing = monthlyMap.get(monthKey);
          
          if (existing) {
            if (bet.result === 'won') {
              existing.won++;
            } else {
              existing.lost++;
            }
            existing.profit += bet.profit_loss || 0;
            monthlyMap.set(monthKey, existing);
          }
        });

        // Convert to array
        const chartData: MonthlyData[] = Array.from(monthlyMap.entries()).map(([month, stats]) => {
          const totalBets = stats.won + stats.lost;
          const winRate = totalBets > 0 ? (stats.won / totalBets) * 100 : 0;

          return {
            month,
            monthLabel: format(new Date(month + '-01'), 'MMM', { locale: ptBR }),
            winRate: Number(winRate.toFixed(1)),
            profit: Number(stats.profit.toFixed(2)),
            totalBets,
            wonBets: stats.won,
          };
        });

        setData(chartData);
      } catch (err) {
        console.error('Error processing monthly data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthlyData();
  }, [user]);

  if (loading) {
    return (
      <Card className="p-6 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
        <div className="flex items-center gap-2 mb-4">
          <TrendUpIcon className="text-primary" size={20} />
          <h3 className="font-bold">Evolução Mensal</h3>
        </div>
        <Skeleton className="h-[300px] w-full" />
      </Card>
    );
  }

  const hasData = data.some(d => d.totalBets > 0);

  if (!hasData) {
    return (
      <Card className="p-6 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
        <div className="flex items-center gap-2 mb-4">
          <TrendUpIcon className="text-primary" size={20} />
          <h3 className="font-bold">Evolução Mensal</h3>
        </div>
        <div className="h-[200px] flex items-center justify-center text-muted-foreground">
          Nenhum dado disponível ainda. Faça simulações para ver sua evolução!
        </div>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const monthData = data.find(d => d.monthLabel === label);
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
          <p className="font-bold text-sm mb-2 capitalize">{label}</p>
          <div className="space-y-1 text-sm">
            <p className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary" />
              Win Rate: <span className="font-bold">{payload[0]?.value}%</span>
            </p>
            <p className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-accent" />
              Lucro: <span className={`font-bold ${payload[1]?.value >= 0 ? 'text-primary' : 'text-destructive'}`}>
                ${payload[1]?.value?.toFixed(2)}
              </span>
            </p>
            {monthData && (
              <p className="text-muted-foreground text-xs mt-1">
                {monthData.wonBets}/{monthData.totalBets} análises corretas
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-6 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1">
      <div className="flex items-center gap-2 mb-6">
        <TrendUpIcon className="text-primary" size={20} />
        <h3 className="font-bold">Evolução Mensal de Performance</h3>
      </div>

      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="winRateGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
            <XAxis 
              dataKey="monthLabel" 
              tick={{ fontSize: 12 }}
              className="text-muted-foreground capitalize"
            />
            <YAxis 
              yAxisId="left"
              tick={{ fontSize: 12 }}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              className="text-muted-foreground"
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `$${value}`}
              className="text-muted-foreground"
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              formatter={(value) => (
                <span className="text-sm text-muted-foreground">
                  {value === 'winRate' ? 'Win Rate (%)' : 'Lucro ($)'}
                </span>
              )}
            />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="winRate"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#winRateGradient)"
              name="winRate"
            />
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="profit"
              stroke="hsl(var(--accent))"
              strokeWidth={2}
              fill="url(#profitGradient)"
              name="profit"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default PerformanceEvolutionChart;
