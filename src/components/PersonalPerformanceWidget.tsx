import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendUpIcon,
  TrendDownIcon,
  TargetIcon,
  WalletValueIcon,
  TrophyIcon,
  ChartBarsIcon,
  ChevronRightIcon,
} from "@/components/icons";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface PerformanceData {
  totalBets: number;
  wonBets: number;
  lostBets: number;
  winRate: number;
  roi: number;
  currentBalance: number;
  initialBalance: number;
  profitLoss: number;
  balanceHistory: { date: string; balance: number }[];
}

const PersonalPerformanceWidget = () => {
  const { user } = useAuth();
  const [data, setData] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // Fetch virtual wallet
        const { data: wallet } = await supabase
          .from('virtual_wallets')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        // Fetch all bets ordered by date
        const { data: bets } = await supabase
          .from('virtual_bets')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });

        if (bets && wallet) {
          const total = bets.length;
          const won = bets.filter(b => b.result === 'won').length;
          const lost = bets.filter(b => b.result === 'lost').length;
          const totalProfit = bets.reduce((sum, b) => sum + (b.profit_loss || 0), 0);
          const totalInvested = bets.reduce((sum, b) => sum + b.bet_amount, 0);

          // Calculate balance history
          let runningBalance = wallet.initial_balance || 1000;
          const balanceHistory: { date: string; balance: number }[] = [];
          
          // Group bets by day
          const betsByDay: Record<string, number> = {};
          bets.forEach(bet => {
            const day = format(new Date(bet.created_at), 'yyyy-MM-dd');
            if (!betsByDay[day]) {
              betsByDay[day] = 0;
            }
            betsByDay[day] += bet.profit_loss || 0;
          });

          // Create history
          const sortedDays = Object.keys(betsByDay).sort();
          sortedDays.forEach(day => {
            runningBalance += betsByDay[day];
            balanceHistory.push({
              date: format(new Date(day), 'dd/MM', { locale: ptBR }),
              balance: Math.round(runningBalance * 100) / 100,
            });
          });

          // Add current day if no bets today
          if (balanceHistory.length === 0 || balanceHistory[balanceHistory.length - 1].balance !== wallet.balance) {
            balanceHistory.push({
              date: format(new Date(), 'dd/MM', { locale: ptBR }),
              balance: wallet.balance,
            });
          }

          // Limit to last 7 data points
          const limitedHistory = balanceHistory.slice(-7);

          setData({
            totalBets: total,
            wonBets: won,
            lostBets: lost,
            winRate: total > 0 ? (won / total) * 100 : 0,
            roi: totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0,
            currentBalance: wallet.balance,
            initialBalance: wallet.initial_balance,
            profitLoss: wallet.balance - wallet.initial_balance,
            balanceHistory: limitedHistory,
          });
        } else {
          setData({
            totalBets: 0,
            wonBets: 0,
            lostBets: 0,
            winRate: 0,
            roi: 0,
            currentBalance: 1000,
            initialBalance: 1000,
            profitLoss: 0,
            balanceHistory: [{ date: format(new Date(), 'dd/MM', { locale: ptBR }), balance: 1000 }],
          });
        }
      } catch (error) {
        console.error('Error fetching performance:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPerformance();
  }, [user]);

  if (!user) {
    return (
      <Card className="p-6 bg-gradient-to-br from-muted/50 to-muted/20 border-border/50">
        <div className="text-center space-y-3">
          <TrophyIcon className="h-10 w-10 mx-auto text-muted-foreground" size={40} />
          <div>
            <h3 className="font-semibold">Acompanhe sua Performance</h3>
            <p className="text-sm text-muted-foreground">
              Faça login para ver suas estatísticas
            </p>
          </div>
          <Button asChild size="sm">
            <Link to="/auth">Entrar</Link>
          </Button>
        </div>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="p-6 border-border/50">
        <div className="space-y-4">
          <Skeleton className="h-6 w-40" />
          <div className="grid grid-cols-3 gap-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
          <Skeleton className="h-[100px]" />
        </div>
      </Card>
    );
  }

  const isPositive = (data?.profitLoss || 0) >= 0;

  return (
    <Card className="p-5 bg-gradient-to-br from-card via-card to-muted/20 border-border/50 overflow-hidden relative">
      {/* Subtle glow effect */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
      
      <div className="relative z-10 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <ChartBarsIcon size={16} className="text-primary" />
            </div>
            <h3 className="font-semibold">Minha Performance</h3>
          </div>
          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-primary">
              Ver Detalhes
              <ChevronRightIcon size={12} className="ml-1" />
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          {/* Win Rate */}
          <div className="p-3 bg-muted/30 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TargetIcon size={12} className="text-primary" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Acerto</span>
            </div>
            <div className="text-lg font-bold text-primary">
              {data?.winRate.toFixed(0)}%
            </div>
            <div className="text-[10px] text-muted-foreground">
              {data?.wonBets}V / {data?.lostBets}D
            </div>
          </div>

          {/* ROI */}
          <div className="p-3 bg-muted/30 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              {(data?.roi || 0) >= 0 ? (
                <TrendUpIcon size={12} className="text-green-500" />
              ) : (
                <TrendDownIcon size={12} className="text-red-500" />
              )}
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">ROI</span>
            </div>
            <div className={`text-lg font-bold ${(data?.roi || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {(data?.roi || 0) >= 0 ? '+' : ''}{data?.roi.toFixed(1)}%
            </div>
            <div className="text-[10px] text-muted-foreground">
              {data?.totalBets} análises
            </div>
          </div>

          {/* Balance */}
          <div className="p-3 bg-muted/30 rounded-lg text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <WalletValueIcon size={12} className="text-accent" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Saldo</span>
            </div>
            <div className="text-lg font-bold">
              R$ {data?.currentBalance.toFixed(0)}
            </div>
            <Badge 
              variant="outline" 
              className={`text-[9px] px-1.5 py-0 ${isPositive ? 'text-green-500 border-green-500/50' : 'text-red-500 border-red-500/50'}`}
            >
              {isPositive ? '+' : ''}{data?.profitLoss.toFixed(0)}
            </Badge>
          </div>
        </div>

        {/* Mini Chart */}
        {data && data.balanceHistory.length > 1 && (
          <div className="h-[80px] -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.balanceHistory}>
                <defs>
                  <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop 
                      offset="5%" 
                      stopColor={isPositive ? "hsl(var(--primary))" : "hsl(0, 84%, 60%)"} 
                      stopOpacity={0.3} 
                    />
                    <stop 
                      offset="95%" 
                      stopColor={isPositive ? "hsl(var(--primary))" : "hsl(0, 84%, 60%)"} 
                      stopOpacity={0} 
                    />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 9 }} 
                  stroke="hsl(var(--muted-foreground))"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide domain={['dataMin - 50', 'dataMax + 50']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [`R$ ${value.toFixed(2)}`, "Saldo"]}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke={isPositive ? "hsl(var(--primary))" : "hsl(0, 84%, 60%)"}
                  fill="url(#balanceGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Empty state for chart */}
        {data && data.balanceHistory.length <= 1 && (
          <div className="h-[60px] flex items-center justify-center text-xs text-muted-foreground bg-muted/20 rounded-lg">
            Faça simulações para ver a evolução
          </div>
        )}
      </div>
    </Card>
  );
};

export default PersonalPerformanceWidget;