import { useState, useEffect, useCallback } from "react";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PremiumFeatureGate } from "@/components/PremiumFeatureGate";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";
import {
  AccuracyTargetIcon,
  ChartBarsIcon,
  TrendUpIcon,
  TrendDownIcon,
  ActivityLineIcon,
  CalendarIcon,
  DownloadIcon,
} from "@/components/icons";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { supabase } from "@/integrations/supabase/client";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/components/PullToRefreshIndicator";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const Dashboard = () => {
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const [stats, setStats] = useState({
    totalBets: 0,
    wonBets: 0,
    lostBets: 0,
    profit: 0,
    roi: 0,
    winRate: 0,
  });
  const [betsHistory, setBetsHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    if (!user) return;
    const { data: bets } = await supabase
        .from('virtual_bets')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (bets) {
        const total = bets.length;
        const won = bets.filter(b => b.result === 'won').length;
        const lost = bets.filter(b => b.result === 'lost').length;
        const totalProfit = bets.reduce((sum, b) => sum + (b.profit_loss || 0), 0);
        const totalInvested = bets.reduce((sum, b) => sum + b.bet_amount, 0);

        setStats({
          totalBets: total,
          wonBets: won,
          lostBets: lost,
          profit: totalProfit,
          roi: totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0,
          winRate: total > 0 ? (won / total) * 100 : 0,
        });

        setBetsHistory(bets.slice(0, 20));
      }

      setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const { pull, refreshing, progress } = usePullToRefresh({
    onRefresh: fetchStats,
  });

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--secondary))'];

  const pieData = [
    { name: 'Vitórias', value: stats.wonBets },
    { name: 'Derrotas', value: stats.lostBets },
    { name: 'Pendentes', value: stats.totalBets - stats.wonBets - stats.lostBets },
  ];

  const isPremium = subscriptionStatus.subscribed && 
    (subscriptionStatus.tier?.name === 'Premium' || subscriptionStatus.tier?.name === 'Elite');

  return (
    <div className="relative min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <PullToRefreshIndicator pull={pull} refreshing={refreshing} progress={progress} />
      <Header />
      <div className="w-full max-w-full overflow-x-hidden px-4 py-8">

      <PremiumFeatureGate
        feature="Painel de Análises"
        description="Acompanhe seu histórico de decisões e identifique padrões no seu processo"
        benefits={[
          "Histórico completo de análises",
          "Métricas de precisão pessoal",
          "Identificação de padrões",
          "Exportação de dados"
        ]}
        requiredTier="premium"
        variant="card"
      >
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview" className="gap-2">
              <ChartBarsIcon size={16} />
              Resumo
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <ActivityLineIcon size={16} />
              Detalhes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold mb-1">Suas análises</h1>
              <p className="text-muted-foreground text-sm">
                Acompanhe seu histórico e identifique padrões
              </p>
            </div>
            <Button asChild variant="outline" className="gap-2">
              <Link to="/insights/export-stats" aria-label="Exportar estatísticas">
                <DownloadIcon size={16} />
                Exportar
              </Link>
            </Button>
          </div>

          {/* Stats Cards - Simplified */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="group relative overflow-hidden p-5 rounded-2xl border border-white/[0.06] bg-gradient-to-b from-card to-card/80 shadow-[0_1px_0_hsl(0_0%_100%/0.04)_inset,0_12px_32px_-16px_hsl(0_0%_0%/0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_12px_32px_-12px_hsl(var(--primary)/0.25)]">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground/80">Precisão</span>
                <div className="p-1.5 rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <AccuracyTargetIcon size={14} className="text-primary" />
                </div>
              </div>
              <div className="text-3xl font-bold tabular-nums text-gradient-primary">
                {stats.winRate.toFixed(0)}%
              </div>
            </Card>

            <Card className="group relative overflow-hidden p-5 rounded-2xl border border-white/[0.06] bg-gradient-to-b from-card to-card/80 shadow-[0_1px_0_hsl(0_0%_100%/0.04)_inset,0_12px_32px_-16px_hsl(0_0%_0%/0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground/80">Análises</span>
                <div className="p-1.5 rounded-lg bg-muted/40 ring-1 ring-white/[0.05]">
                  <ChartBarsIcon size={14} className="text-muted-foreground" />
                </div>
              </div>
              <div className="text-3xl font-bold tabular-nums">
                {stats.totalBets}
              </div>
            </Card>

            <Card className="group relative overflow-hidden p-5 rounded-2xl border border-white/[0.06] bg-gradient-to-b from-card to-card/80 shadow-[0_1px_0_hsl(0_0%_100%/0.04)_inset,0_12px_32px_-16px_hsl(0_0%_0%/0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground/80">Acertos</span>
                <div className="p-1.5 rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <TrendUpIcon size={14} className="text-primary" />
                </div>
              </div>
              <div className="text-3xl font-bold tabular-nums text-primary drop-shadow-[0_0_12px_hsl(var(--primary)/0.35)]">
                {stats.wonBets}
              </div>
            </Card>

            <Card className="group relative overflow-hidden p-5 rounded-2xl border border-white/[0.06] bg-gradient-to-b from-card to-card/80 shadow-[0_1px_0_hsl(0_0%_100%/0.04)_inset,0_12px_32px_-16px_hsl(0_0%_0%/0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-destructive/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground/80">Erros</span>
                <div className="p-1.5 rounded-lg bg-muted/40 ring-1 ring-white/[0.05]">
                  <TrendDownIcon size={14} className="text-muted-foreground" />
                </div>
              </div>
              <div className="text-3xl font-bold tabular-nums text-muted-foreground">
                {stats.lostBets}
              </div>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="p-5">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <ActivityLineIcon size={16} className="text-primary" />
                Distribuição
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <RePieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RePieChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-5">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <ChartBarsIcon size={16} className="text-primary" />
                Por categoria
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={[
                    { name: 'Resultado', acertos: 12, erros: 5 },
                    { name: 'Escanteios', acertos: 8, erros: 7 },
                    { name: 'Cartões', acertos: 6, erros: 4 },
                    { name: 'Handicap', acertos: 10, erros: 8 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="acertos" fill="hsl(var(--primary))" name="Acertos" />
                  <Bar dataKey="erros" fill="hsl(var(--muted-foreground))" name="Erros" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Recent Activity - Simplified */}
          <Card className="p-5">
            <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
              <CalendarIcon size={16} className="text-muted-foreground" />
              Histórico recente
            </h3>
            <div className="space-y-2">
              {betsHistory.slice(0, 8).map((bet) => (
                <div
                  key={bet.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="font-medium text-sm">{bet.market_name}</div>
                    <div className="text-xs text-muted-foreground">
                      {bet.market_type}
                    </div>
                  </div>
                  <Badge
                    variant={bet.result === 'won' ? 'default' : bet.result === 'lost' ? 'secondary' : 'outline'}
                    className="text-xs"
                  >
                    {bet.result === 'won' ? 'Acerto' : bet.result === 'lost' ? 'Erro' : 'Pendente'}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsDashboard />
          </TabsContent>
        </Tabs>
      </PremiumFeatureGate>
      </div>
    </div>
  );
};

export default Dashboard;
