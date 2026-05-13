import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { StatsCard } from "@/components/StatsCard";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarketAccuracyRanking } from "@/components/MarketAccuracyRanking";
import { PremiumTeaser } from "@/components/PremiumTeaser";
import { useSubscription } from "@/hooks/useSubscription";
import { 
  TrendUpIcon as TrendingUp, 
  TargetIcon as Target, 
  DollarIcon as DollarSign, 
  TrophyIcon as Trophy,
  ChartBarsIcon as BarChart3,
  CalendarIcon as Calendar,
  ZapIcon as Zap,
  AwardMedalIcon as Award,
  FlameIcon as Flame,
  BrainIcon as Brain
} from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  LineChart, 
  Line, 
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart
} from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/native/PageHeader";

export default function StatsPage() {
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const isPremium = subscriptionStatus.subscribed;
  const [period, setPeriod] = useState<string>("all");
  const [stats, setStats] = useState({
    totalBets: 0,
    wonBets: 0,
    lostBets: 0,
    pendingBets: 0,
    totalProfit: 0,
    winRate: 0,
    currentStreak: 0,
    roi: 0,
    avgOdds: 0,
    bestStreak: 0,
  });

  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [leagueData, setLeagueData] = useState<any[]>([]);
  const [marketData, setMarketData] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      let query = supabase
        .from("virtual_bets")
        .select("*, matches(league)")
        .eq("user_id", user.id);

      // Apply period filter
      if (period !== "all") {
        const now = new Date();
        let startDate = new Date();
        if (period === "week") {
          startDate.setDate(now.getDate() - 7);
        } else if (period === "month") {
          startDate.setMonth(now.getMonth() - 1);
        } else if (period === "year") {
          startDate.setFullYear(now.getFullYear() - 1);
        }
        query = query.gte("created_at", startDate.toISOString());
      }

      const { data: bets } = await query;

      if (!bets) return;

      const wonBets = bets.filter(b => b.result === "won").length;
      const lostBets = bets.filter(b => b.result === "lost").length;
      const pendingBets = bets.filter(b => b.status === "pending").length;
      const totalProfit = bets.reduce((sum, b) => sum + (b.profit_loss || 0), 0);
      const totalStaked = bets.reduce((sum, b) => sum + (b.bet_amount || 0), 0);
      const winRate = (wonBets + lostBets) > 0 ? (wonBets / (wonBets + lostBets)) * 100 : 0;
      const roi = totalStaked > 0 ? (totalProfit / totalStaked) * 100 : 0;
      const avgOdds = bets.length > 0 ? bets.reduce((sum, b) => sum + (b.odds || 0), 0) / bets.length : 0;

      // Calculate best streak
      let currentStreak = 0;
      let bestStreak = 0;
      const sortedBets = [...bets].sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      
      for (const bet of sortedBets) {
        if (bet.result === "won") {
          currentStreak++;
          bestStreak = Math.max(bestStreak, currentStreak);
        } else if (bet.result === "lost") {
          break;
        }
      }

      setStats({
        totalBets: bets.length,
        wonBets,
        lostBets,
        pendingBets,
        totalProfit: Number(totalProfit),
        winRate,
        currentStreak,
        roi,
        avgOdds,
        bestStreak,
      });

      // Monthly data
      const last6Months = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - (5 - i));
        const monthBets = bets.filter(b => {
          const betDate = new Date(b.created_at);
          return betDate.getMonth() === date.getMonth() && 
                 betDate.getFullYear() === date.getFullYear();
        });
        const monthWon = monthBets.filter(b => b.result === "won").length;
        const monthTotal = monthBets.filter(b => b.result !== null).length;
        
        return {
          month: date.toLocaleDateString('pt-BR', { month: 'short' }),
          apostas: monthBets.length,
          lucro: monthBets.reduce((sum, b) => sum + (b.profit_loss || 0), 0),
          winRate: monthTotal > 0 ? (monthWon / monthTotal) * 100 : 0
        };
      });
      setMonthlyData(last6Months);

      // League distribution
      const leagueGroups = bets.reduce((acc: any, bet: any) => {
        const league = bet.matches?.league || 'Outros';
        if (!acc[league]) acc[league] = { total: 0, won: 0, profit: 0 };
        acc[league].total++;
        if (bet.result === "won") acc[league].won++;
        acc[league].profit += bet.profit_loss || 0;
        return acc;
      }, {});

      const leagueChartData = Object.entries(leagueGroups)
        .map(([name, data]: [string, any]) => ({ 
          name, 
          value: data.total,
          winRate: data.total > 0 ? (data.won / data.total) * 100 : 0,
          profit: data.profit
        }))
        .sort((a: any, b: any) => b.value - a.value)
        .slice(0, 5);

      setLeagueData(leagueChartData);

      // Market type distribution
      const marketGroups = bets.reduce((acc: any, bet: any) => {
        const market = bet.market_type || 'Outros';
        if (!acc[market]) acc[market] = { total: 0, won: 0, profit: 0 };
        acc[market].total++;
        if (bet.result === "won") acc[market].won++;
        acc[market].profit += bet.profit_loss || 0;
        return acc;
      }, {});

      const marketChartData = Object.entries(marketGroups)
        .map(([name, data]: [string, any]) => ({ 
          name, 
          value: data.total,
          winRate: data.total > 0 ? (data.won / data.total) * 100 : 0,
          profit: data.profit
        }))
        .sort((a: any, b: any) => b.value - a.value);

      setMarketData(marketChartData);
    };

    fetchStats();
  }, [user, period]);

  const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <Header />
      <PageHeader title="Estatísticas" subtitle="Seu desempenho e histórico" backTo="/" />
      
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/20 via-accent/10 to-secondary/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.3),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--accent)/0.2),transparent_50%)]" />
        
        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-primary/30 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>

        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent">
                Estatísticas Avançadas
              </h1>
              <p className="text-muted-foreground flex items-center gap-2">
                <Brain className="h-4 w-4" />
                Analise seu desempenho com inteligência de dados
              </p>
            </div>
            
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-[180px] bg-background/50 backdrop-blur-sm border-primary/20">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Última Semana</SelectItem>
                <SelectItem value="month">Último Mês</SelectItem>
                <SelectItem value="year">Último Ano</SelectItem>
                <SelectItem value="all">Todo Período</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quick Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-background/40 backdrop-blur-sm rounded-xl p-4 border border-primary/20">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="text-xs">Taxa de Acerto</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{stats.winRate.toFixed(1)}%</p>
            </div>
            <div className="bg-background/40 backdrop-blur-sm rounded-xl p-4 border border-green-500/20">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-xs">ROI</span>
              </div>
              <p className={cn("text-2xl font-bold", stats.roi >= 0 ? "text-green-500" : "text-red-500")}>
                {stats.roi >= 0 ? "+" : ""}{stats.roi.toFixed(1)}%
              </p>
            </div>
            <div className="bg-background/40 backdrop-blur-sm rounded-xl p-4 border border-orange-500/20">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-xs">Sequência Atual</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{stats.currentStreak} 🔥</p>
            </div>
            <div className="bg-background/40 backdrop-blur-sm rounded-xl p-4 border border-purple-500/20">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Zap className="w-4 h-4 text-purple-500" />
                <span className="text-xs">Odds Média</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{stats.avgOdds.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
      
      <main className="container mx-auto px-4 py-8">
        {/* Premium Teaser for non-premium users */}
        {!isPremium && (
          <div className="mb-8">
            <PremiumTeaser />
          </div>
        )}
        
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-muted/50 backdrop-blur-sm p-1">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Visão Geral
            </TabsTrigger>
            <TabsTrigger value="accuracy" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Acurácia IA
            </TabsTrigger>
            <TabsTrigger value="performance" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Desempenho
            </TabsTrigger>
            <TabsTrigger value="markets" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Mercados
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20 hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/20">
                    <BarChart3 className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total de Apostas</p>
                    <p className="text-2xl font-bold">{stats.totalBets}</p>
                  </div>
                </div>
              </Card>
              
              <Card className="p-4 bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20 hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/20">
                    <Trophy className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Apostas Ganhas</p>
                    <p className="text-2xl font-bold text-green-500">{stats.wonBets}</p>
                  </div>
                </div>
              </Card>
              
              <Card className="p-4 bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-500/20 hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-500/20">
                    <Target className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Apostas Perdidas</p>
                    <p className="text-2xl font-bold text-red-500">{stats.lostBets}</p>
                  </div>
                </div>
              </Card>
              
              <Card className={cn(
                "p-4 hover:scale-[1.02] transition-transform",
                stats.totalProfit >= 0 
                  ? "bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/20"
                  : "bg-gradient-to-br from-rose-500/10 to-rose-600/5 border-rose-500/20"
              )}>
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-2 rounded-lg",
                    stats.totalProfit >= 0 ? "bg-emerald-500/20" : "bg-rose-500/20"
                  )}>
                    <DollarSign className={cn(
                      "w-5 h-5",
                      stats.totalProfit >= 0 ? "text-emerald-500" : "text-rose-500"
                    )} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Lucro Total</p>
                    <p className={cn(
                      "text-2xl font-bold",
                      stats.totalProfit >= 0 ? "text-emerald-500" : "text-rose-500"
                    )}>
                      R$ {stats.totalProfit.toFixed(2)}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/10">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Evolução Mensal
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorApostas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorLucro" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" />
                  <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Legend />
                  <Area 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="apostas" 
                    stroke="#10B981" 
                    fillOpacity={1}
                    fill="url(#colorApostas)"
                    name="Apostas"
                  />
                  <Area 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="lucro" 
                    stroke="#3B82F6" 
                    fillOpacity={1}
                    fill="url(#colorLucro)"
                    name="Lucro (R$)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </TabsContent>

          <TabsContent value="accuracy" className="space-y-6 animate-fade-in">
            <MarketAccuracyRanking />
          </TabsContent>

          <TabsContent value="performance" className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/10">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" />
                  Resultado das Apostas
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Ganhas', value: stats.wonBets },
                        { name: 'Perdidas', value: stats.lostBets },
                        { name: 'Pendentes', value: stats.pendingBets },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#10B981" />
                      <Cell fill="#EF4444" />
                      <Cell fill="#F59E0B" />
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/10">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Lucro por Mês
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyData}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.3}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Bar dataKey="lucro" fill="url(#barGradient)" name="Lucro (R$)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/10 lg:col-span-2">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Taxa de Acerto por Mês
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                      formatter={(value: number) => [`${value.toFixed(1)}%`, 'Taxa de Acerto']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="winRate" 
                      stroke="#8B5CF6" 
                      strokeWidth={3}
                      dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, fill: '#8B5CF6' }}
                      name="Taxa de Acerto"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="markets" className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/10">
                <h3 className="text-lg font-semibold mb-4">Apostas por Liga</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={leagueData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                    <YAxis dataKey="name" type="category" width={120} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Bar dataKey="value" fill="#10B981" name="Apostas" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/10">
                <h3 className="text-lg font-semibold mb-4">Apostas por Tipo de Mercado</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={marketData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {marketData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              {/* Market Performance Table */}
              <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/10 lg:col-span-2">
                <h3 className="text-lg font-semibold mb-4">Desempenho por Mercado</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-muted-foreground font-medium">Mercado</th>
                        <th className="text-center py-3 px-4 text-muted-foreground font-medium">Apostas</th>
                        <th className="text-center py-3 px-4 text-muted-foreground font-medium">Taxa Acerto</th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">Lucro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {marketData.map((market, index) => (
                        <tr key={market.name} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4 flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                            />
                            {market.name}
                          </td>
                          <td className="text-center py-3 px-4">{market.value}</td>
                          <td className="text-center py-3 px-4">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              market.winRate >= 50 
                                ? "bg-green-500/20 text-green-500" 
                                : "bg-red-500/20 text-red-500"
                            )}>
                              {market.winRate.toFixed(1)}%
                            </span>
                          </td>
                          <td className={cn(
                            "text-right py-3 px-4 font-medium",
                            market.profit >= 0 ? "text-green-500" : "text-red-500"
                          )}>
                            R$ {market.profit.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}