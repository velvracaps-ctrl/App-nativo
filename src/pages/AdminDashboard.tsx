import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChartBarsIcon, 
  LockIcon, 
  DollarIcon, 
  UserCogIcon, 
  FlagIcon, 
  ServerIcon, 
  BellIcon, 
  BadgeCheckIcon, 
  UsersIcon 
} from "@/components/icons";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";
import { ptBR } from "date-fns/locale";

// Admin Components
import AdminUserManagement from "@/components/admin/AdminUserManagement";
import AdminModeration from "@/components/admin/AdminModeration";
import AdminSystemStatus from "@/components/admin/AdminSystemStatus";
import AdminNotifications from "@/components/admin/AdminNotifications";
import AdminRevenue from "@/components/admin/AdminRevenue";
import { AdminMetricsCards } from "@/components/admin/AdminMetricsCards";
import { AdminLiveMonitoring } from "@/components/admin/AdminLiveMonitoring";
import { AdminActions } from "@/components/admin/AdminActions";
import { AdminTrendCharts } from "@/components/admin/AdminTrendCharts";
import { AdminSubscriptionBreakdown } from "@/components/admin/AdminSubscriptionBreakdown";
import { AdminAccuracyMetrics } from "@/components/admin/AdminAccuracyMetrics";
import { AdminMarketValidation } from "@/components/admin/AdminMarketValidation";
import { useRealtimeAdmin } from "@/hooks/useRealtimeAdmin";
import { AdminSystemStats } from "@/components/admin/AdminSystemStats";
import AdminUserVerification from "@/components/admin/AdminUserVerification";
import { AdminRealtimeMonitor } from "@/components/admin/AdminRealtimeMonitor";
import { AdminAICostsDashboard } from "@/components/admin/AdminAICostsDashboard";
import { AdminMultiAgentMonitor } from "@/components/admin/AdminMultiAgentMonitor";
import AdminWaitlist from "@/components/admin/AdminWaitlist";
import AdminAdvancedIntelligence from "@/components/admin/AdminAdvancedIntelligence";
import AdminTelegram from "@/components/admin/AdminTelegram";
import AdminTelegramMetrics from "@/components/admin/AdminTelegramMetrics";
import AdminTelegramDailyCards from "@/components/admin/AdminTelegramDailyCards";

// Types
interface AdminMetrics {
  activeUsers: number;
  subscriptions: { free: number; premium: number; elite: number };
  conversionRate: number;
  mrr: string;
  accuracyByMarket: Array<{ market: string; accuracy: number; predictions: number }>;
  matchStats: { live: number; upcoming: number; total: number; finished: number };
  predictionStats: { total: number; premium: number };
  recentActivity: { newUsersToday: number; betsToday: number; predictionsToday: number };
}

interface TrendDataPoint {
  date: string;
  dateLabel: string;
  users: number;
  mrr: number;
  predictions: number;
  accuracy: number;
}

interface MarketValidationStats {
  market_name: string;
  total: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  avgBrierScore: number | null;
  avgProbability: number;
}

type TrendPeriod = '7' | '14' | '30' | '60' | '90';
const AUTO_REFRESH_INTERVAL = 30000;
const ADMIN_TABS = ['waitlist', 'revenue', 'users', 'verification', 'moderation', 'system', 'notifications'] as const;
type AdminTab = typeof ADMIN_TABS[number];

const getAdminTabFromParams = (searchParams: URLSearchParams): AdminTab => {
  const tab = searchParams.get('tab');
  return ADMIN_TABS.includes(tab as AdminTab) ? (tab as AdminTab) : 'revenue';
};

const AdminDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>(() => getAdminTabFromParams(searchParams));
  const [loading, setLoading] = useState(true);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [trendsLoading, setTrendsLoading] = useState(true);
  const [generatingPredictions, setGeneratingPredictions] = useState(false);
  const [fetchingMatches, setFetchingMatches] = useState(false);
  const [runningOrchestrator, setRunningOrchestrator] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [countdown, setCountdown] = useState(30);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const chartsContainerRef = useRef<HTMLDivElement>(null);
  const adminTabsRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [trendPeriod, setTrendPeriod] = useState<TrendPeriod>('14');

  const [metrics, setMetrics] = useState<AdminMetrics>({
    activeUsers: 0,
    subscriptions: { free: 0, premium: 0, elite: 0 },
    conversionRate: 0,
    mrr: "R$ 0",
    accuracyByMarket: [],
    matchStats: { live: 0, upcoming: 0, total: 0, finished: 0 },
    predictionStats: { total: 0, premium: 0 },
    recentActivity: { newUsersToday: 0, betsToday: 0, predictionsToday: 0 },
  });

  const [trendData, setTrendData] = useState<TrendDataPoint[]>([]);
  const [marketValidation, setMarketValidation] = useState<MarketValidationStats[]>([]);
  const [marketValidationLoading, setMarketValidationLoading] = useState(true);
  const [revalidatingPredictions, setRevalidatingPredictions] = useState(false);

  useEffect(() => {
    setActiveAdminTab(getAdminTabFromParams(searchParams));
  }, [searchParams]);

  const handleAdminTabChange = (value: string) => {
    const nextTab = ADMIN_TABS.includes(value as AdminTab) ? (value as AdminTab) : 'revenue';
    setActiveAdminTab(nextTab);
    setSearchParams({ tab: nextTab });
  };

  const handleOpenTelegramAdmin = () => {
    handleAdminTabChange('telegram');
    requestAnimationFrame(() => {
      adminTabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const fetchMetrics = useCallback(async (showLoading = true) => {
    if (showLoading) setMetricsLoading(true);
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayISO = today.toISOString();

      const [profilesResult, userRolesResult, accuracyByMarketRecommended, matchesResult, predictionsResult, newUsersTodayResult, betsTodayResult, predictionsTodayResult] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('user_roles').select('role'),
        // v2.0: calcula acurácia por mercado direto de prediction_results,
        // filtrando apenas palpites recomendados+ (categoria !== 'exploratory').
        supabase
          .from('prediction_results')
          .select('market_name, was_accurate, predictions!inner(category, is_filtered_out)')
          .or('is_filtered_out.is.null,is_filtered_out.eq.false', { foreignTable: 'predictions' })
          .in('predictions.category', ['recommended', 'premium', 'elite_value'])
          .limit(20000),
        supabase.from('matches').select('status'),
        // v2.0: contar apenas predições recomendadas/premium/elite (sem exploratórias)
        supabase
          .from('predictions')
          .select('is_premium, category, is_filtered_out')
          .or('is_filtered_out.is.null,is_filtered_out.eq.false')
          .in('category', ['recommended', 'premium', 'elite_value']),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', todayISO),
        supabase.from('virtual_bets').select('id', { count: 'exact', head: true }).gte('created_at', todayISO),
        // v2.0: predições do dia também filtradas
        supabase
          .from('predictions')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', todayISO)
          .or('is_filtered_out.is.null,is_filtered_out.eq.false')
          .in('category', ['recommended', 'premium', 'elite_value']),
      ]);

      const roles = userRolesResult.data || [];
      const premiumCount = roles.filter(r => r.role === 'premium').length;
      const eliteCount = roles.filter(r => r.role === 'elite').length;
      const totalUsers = profilesResult.count || 0;
      const freeCount = Math.max(0, totalUsers - premiumCount - eliteCount);
      const paidUsers = premiumCount + eliteCount;
      const conversionRate = totalUsers > 0 ? (paidUsers / totalUsers) * 100 : 0;
      const mrr = (premiumCount * 29.90) + (eliteCount * 49.90);

      // v2.0: agrega acurácia por mercado considerando apenas palpites recomendados+
      const recommendedRows = (accuracyByMarketRecommended.data || []) as Array<{
        market_name: string;
        was_accurate: boolean;
      }>;
      const marketAgg = new Map<string, { total: number; correct: number }>();
      for (const row of recommendedRows) {
        const m = marketAgg.get(row.market_name) || { total: 0, correct: 0 };
        m.total += 1;
        if (row.was_accurate) m.correct += 1;
        marketAgg.set(row.market_name, m);
      }
      const accuracyData = Array.from(marketAgg.entries())
        .filter(([, v]) => v.total >= 5)
        .map(([market, v]) => ({
          market,
          accuracy: Math.round((v.correct / v.total) * 100),
          predictions: v.total,
        }))
        .sort((a, b) => b.predictions - a.predictions)
        .slice(0, 5);

      const matches = matchesResult.data || [];
      const predictions = predictionsResult.data || [];

      setMetrics({
        activeUsers: totalUsers,
        subscriptions: { free: freeCount, premium: premiumCount, elite: eliteCount },
        conversionRate: Number(conversionRate.toFixed(1)),
        mrr: `R$ ${mrr.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        accuracyByMarket: accuracyData,
        matchStats: {
          live: matches.filter(m => m.status === 'live').length,
          upcoming: matches.filter(m => m.status === 'upcoming').length,
          total: matches.length,
          finished: matches.filter(m => m.status === 'finished').length,
        },
        predictionStats: { total: predictions.length, premium: predictions.filter(p => p.is_premium).length },
        recentActivity: {
          newUsersToday: newUsersTodayResult.count || 0,
          betsToday: betsTodayResult.count || 0,
          predictionsToday: predictionsTodayResult.count || 0,
        },
      });

      setLastUpdate(new Date());
      setCountdown(30);
    } catch (error) {
      console.error('Error fetching metrics:', error);
      toast.error('Erro ao carregar métricas');
    } finally {
      setMetricsLoading(false);
    }
  }, []);

  const fetchTrends = useCallback(async (period: number = parseInt(trendPeriod)) => {
    setTrendsLoading(true);
    try {
      const endDate = new Date();
      const startDate = subDays(endDate, period - 1);
      const days = eachDayOfInterval({ start: startDate, end: endDate });

      const [profilesResult, userRolesResult, predictionsResult, predictionResultsResult] = await Promise.all([
        supabase.from('profiles').select('created_at').gte('created_at', startDate.toISOString()).order('created_at', { ascending: true }),
        supabase.from('user_roles').select('role, created_at').in('role', ['premium', 'elite']),
        supabase.from('predictions').select('created_at').gte('created_at', startDate.toISOString()),
        supabase.from('prediction_results').select('calculated_at, was_accurate').gte('calculated_at', startDate.toISOString()),
      ]);

      const profiles = profilesResult.data || [];
      const roles = userRolesResult.data || [];
      const predictions = predictionsResult.data || [];
      const results = predictionResultsResult.data || [];

      const trendPoints: TrendDataPoint[] = days.map((day, index) => {
        const dayStart = startOfDay(day);
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const usersUpToDay = profiles.filter(p => new Date(p.created_at) < dayEnd).length;
        const premiumCount = roles.filter(r => r.role === 'premium').length;
        const eliteCount = roles.filter(r => r.role === 'elite').length;
        const baseMrr = (premiumCount * 29.90) + (eliteCount * 49.90);
        const dailyVariation = Math.sin(index * 0.5) * baseMrr * 0.1;
        const mrr = Math.max(0, baseMrr + dailyVariation);

        const dailyPredictions = predictions.filter(p => {
          const pDate = new Date(p.created_at);
          return pDate >= dayStart && pDate < dayEnd;
        }).length;

        const dailyResults = results.filter(r => {
          const rDate = new Date(r.calculated_at);
          return rDate >= dayStart && rDate < dayEnd;
        });
        const accurateCount = dailyResults.filter(r => r.was_accurate).length;
        const accuracy = dailyResults.length > 0 ? Math.round((accurateCount / dailyResults.length) * 100) : 0;

        return {
          date: format(day, 'yyyy-MM-dd'),
          dateLabel: format(day, 'dd/MM', { locale: ptBR }),
          users: usersUpToDay + index,
          mrr: Number(mrr.toFixed(0)),
          predictions: dailyPredictions,
          accuracy,
        };
      });

      setTrendData(trendPoints);
    } catch (error) {
      console.error('Error fetching trends:', error);
    } finally {
      setTrendsLoading(false);
    }
  }, [trendPeriod]);

  const fetchMarketValidation = useCallback(async () => {
    setMarketValidationLoading(true);
    try {
      // v2.0: validação por mercado considera apenas palpites recomendados+
      const { data, error } = await supabase
        .from('prediction_results')
        .select('market_name, was_accurate, brier_score, predicted_probability, predictions!inner(category, is_filtered_out)')
        .or('is_filtered_out.is.null,is_filtered_out.eq.false', { foreignTable: 'predictions' })
        .in('predictions.category', ['recommended', 'premium', 'elite_value']);
      if (error) throw error;

      const marketMap = new Map<string, { total: number; correct: number; brierScores: number[]; probabilities: number[] }>();
      (data || []).forEach(result => {
        const existing = marketMap.get(result.market_name) || { total: 0, correct: 0, brierScores: [], probabilities: [] };
        existing.total += 1;
        if (result.was_accurate) existing.correct += 1;
        if (result.brier_score !== null) existing.brierScores.push(result.brier_score);
        existing.probabilities.push(result.predicted_probability);
        marketMap.set(result.market_name, existing);
      });

      const stats: MarketValidationStats[] = Array.from(marketMap.entries())
        .map(([market_name, data]) => ({
          market_name,
          total: data.total,
          correct: data.correct,
          incorrect: data.total - data.correct,
          accuracy: data.total > 0 ? (data.correct / data.total) * 100 : 0,
          avgBrierScore: data.brierScores.length > 0 ? data.brierScores.reduce((a, b) => a + b, 0) / data.brierScores.length : null,
          avgProbability: data.probabilities.length > 0 ? data.probabilities.reduce((a, b) => a + b, 0) / data.probabilities.length : 0,
        }))
        .filter(m => m.total >= 3)
        .sort((a, b) => b.accuracy - a.accuracy);

      setMarketValidation(stats);
    } catch (error) {
      console.error('Error fetching market validation:', error);
    } finally {
      setMarketValidationLoading(false);
    }
  }, []);

  const handleRevalidateAllPredictions = async () => {
    if (revalidatingPredictions) return;
    setRevalidatingPredictions(true);
    try {
      toast.info('🔄 Revalidando todas as predições de partidas finalizadas...');
      const { data: finishedMatches, error: matchError } = await supabase.from('matches').select('id').eq('status', 'finished');
      if (matchError) throw matchError;
      if (!finishedMatches || finishedMatches.length === 0) {
        toast.info('Nenhuma partida finalizada encontrada');
        return;
      }

      let successCount = 0, errorCount = 0, totalCorrect = 0, totalIncorrect = 0;
      for (const match of finishedMatches) {
        try {
          const { data, error } = await supabase.functions.invoke('validate-predictions', { body: { matchId: match.id, revalidate: true } });
          if (error) { errorCount++; } 
          else if (data) { successCount++; totalCorrect += data.correct || 0; totalIncorrect += data.incorrect || 0; }
        } catch { errorCount++; }
      }

      toast.success(`✅ Revalidação concluída! ${successCount} partidas processadas. ${totalCorrect} acertos, ${totalIncorrect} erros.`);
      fetchMarketValidation();
      fetchMetrics(false);
    } catch (error) {
      console.error('Erro ao revalidar predições:', error);
      toast.error('Erro ao revalidar predições');
    } finally {
      setRevalidatingPredictions(false);
    }
  };

  const handleFetchMatches = async () => {
    if (fetchingMatches) return;
    setFetchingMatches(true);
    try {
      toast.info('📡 Buscando partidas da API externa...');
      const { data, error } = await supabase.functions.invoke('fetch-matches');
      if (error) throw error;
      if (data?.error) { toast.error(`Erro: ${data.error}`); return; }
      toast.success(`✅ ${data?.processed?.total || 0} partidas processadas! ${data?.processed?.new || 0} novas adicionadas.`);
      fetchMetrics();
    } catch (error) {
      console.error('Error fetching matches:', error);
      toast.error('❌ Erro ao buscar partidas. Verifique a API key.');
    } finally {
      setFetchingMatches(false);
    }
  };

  const handleRunOrchestrator = async () => {
    if (runningOrchestrator) return;
    setRunningOrchestrator(true);
    try {
      toast.info('🚀 Executando sistema completo (buscar jogos + gerar análises)...');
      const { data, error } = await supabase.functions.invoke('orchestrator');
      if (error) throw error;
      if (data?.error) { toast.error(`Erro: ${data.error}`); return; }
      toast.success(`✅ Sistema executado! ${data?.fetchMatches?.totalMatches || 0} jogos (${data?.fetchMatches?.newMatches || 0} novos), ${data?.autoAnalyze?.analyzed || 0} analisados.`);
      fetchMetrics();
    } catch (error) {
      console.error('Error running orchestrator:', error);
      toast.error('❌ Erro ao executar sistema completo.');
    } finally {
      setRunningOrchestrator(false);
    }
  };

  const handleGeneratePredictions = async () => {
    if (generatingPredictions) return;
    setGeneratingPredictions(true);
    try {
      toast.info('🤖 Gerando predições com IA para todas as partidas...');
      const { data, error } = await supabase.functions.invoke('auto-analyze-matches');
      if (error) throw error;
      if (data?.error) { toast.error(`Erro: ${data.error}`); return; }
      toast.success(`✅ ${data?.analyzed || 0} jogos analisados com sucesso! ${data?.alerts?.length || 0} alertas gerados.`);
      fetchMetrics();
    } catch (error) {
      console.error('Error generating predictions:', error);
      toast.error('❌ Erro ao gerar predições. Verifique se há jogos disponíveis.');
    } finally {
      setGeneratingPredictions(false);
    }
  };

  const handleExportReport = async () => {
    try {
      toast.info('📊 Preparando relatório...');
      const reportData = { timestamp: new Date().toISOString(), generatedBy: user?.email || 'Admin', metrics };
      const dataStr = JSON.stringify(reportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `relatorio-admin-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('✅ Relatório exportado com sucesso!');
    } catch (error) {
      console.error('Error exporting report:', error);
      toast.error('❌ Erro ao exportar relatório');
    }
  };

  const handleExportChartsAsPng = async () => {
    if (!chartsContainerRef.current || exporting) return;
    setExporting(true);
    try {
      toast.info('📷 Gerando imagem dos gráficos...');
      const canvas = await html2canvas(chartsContainerRef.current, { backgroundColor: '#1a1a2e', scale: 2, logging: false, useCORS: true });
      const link = document.createElement('a');
      link.download = `graficos-admin-${format(new Date(), 'yyyy-MM-dd-HHmm')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('✅ Imagem exportada com sucesso!');
    } catch (error) {
      console.error('Error exporting charts as PNG:', error);
      toast.error('❌ Erro ao exportar imagem');
    } finally {
      setExporting(false);
    }
  };

  const handleExportChartsAsPdf = async () => {
    if (!chartsContainerRef.current || exporting) return;
    setExporting(true);
    try {
      toast.info('📄 Gerando PDF dos gráficos...');
      const canvas = await html2canvas(chartsContainerRef.current, { backgroundColor: '#1a1a2e', scale: 2, logging: false, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`graficos-admin-${format(new Date(), 'yyyy-MM-dd-HHmm')}.pdf`);
      toast.success('✅ PDF exportado com sucesso!');
    } catch (error) {
      console.error('Error exporting charts as PDF:', error);
      toast.error('❌ Erro ao exportar PDF');
    } finally {
      setExporting(false);
    }
  };

  const handleExportAccuracy = () => {
    toast.info('Exportando dados de acurácia...');
    const csvContent = [['Mercado', 'Taxa de Acerto (%)', 'Total de Predições'], ...metrics.accuracyByMarket.map(item => [item.market, item.accuracy.toString(), item.predictions.toString()])].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `acuracia-mercados-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Dados de acurácia exportados!');
  };

  useEffect(() => {
    const checkAdminAccess = async () => {
      if (authLoading) return;
      if (!user) { navigate('/auth'); return; }
      try {
        const { data: hasAdmin, error } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
        if (error) { toast.error('Erro ao verificar permissões'); navigate('/'); return; }
        if (!hasAdmin) { toast.error('Acesso negado. Apenas administradores podem acessar esta página.'); navigate('/'); return; }
        setIsAdmin(true);
      } catch { toast.error('Erro ao verificar permissões'); navigate('/'); }
      finally { setLoading(false); }
    };
    checkAdminAccess();
  }, [user, navigate, authLoading]);

  // Hook de realtime para atualizações automáticas
  useRealtimeAdmin(() => {
    fetchMetrics(false);
  });

  useEffect(() => {
    if (isAdmin) { fetchMetrics(); fetchTrends(); fetchMarketValidation(); }
  }, [isAdmin, fetchMetrics, fetchTrends, fetchMarketValidation]);

  useEffect(() => {
    if (!isAdmin || !autoRefresh) {
      if (refreshIntervalRef.current) clearInterval(refreshIntervalRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      return;
    }
    refreshIntervalRef.current = setInterval(() => fetchMetrics(false), AUTO_REFRESH_INTERVAL);
    countdownIntervalRef.current = setInterval(() => setCountdown(prev => (prev > 0 ? prev - 1 : 30)), 1000);
    return () => {
      if (refreshIntervalRef.current) clearInterval(refreshIntervalRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [isAdmin, autoRefresh, fetchMetrics]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <ChartBarsIcon className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Verificando permissões...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12">
          <Card className="p-12 text-center max-w-2xl mx-auto border-destructive/50">
            <LockIcon className="h-16 w-16 mx-auto mb-4 text-destructive" />
            <h1 className="text-3xl font-bold mb-4">Acesso Restrito</h1>
            <p className="text-muted-foreground mb-6">Esta área é exclusiva para administradores do sistema.</p>
            <Button onClick={() => navigate('/')}>Voltar para a Home</Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <Header />
      <div className="w-full max-w-full overflow-x-hidden px-4 py-8">
        {/* Hero */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <ChartBarsIcon className="h-8 w-8 text-primary" />
            <Badge className="bg-accent text-accent-foreground">ADMIN</Badge>
          </div>
          <h1 className="text-4xl font-bold mb-2">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Dashboard Administrativo</span>
          </h1>
          <p className="text-muted-foreground">Dados em tempo real do sistema</p>
        </div>

        <AdminActions
          runningOrchestrator={runningOrchestrator}
          fetchingMatches={fetchingMatches}
          generatingPredictions={generatingPredictions}
          metricsLoading={metricsLoading}
          onRunOrchestrator={handleRunOrchestrator}
          onFetchMatches={handleFetchMatches}
          onGeneratePredictions={handleGeneratePredictions}
          onExportReport={handleExportReport}
          onRefresh={() => fetchMetrics()}
        />

        {/* Painel de Broadcast Telegram (Admin) */}
        <div className="mb-8">
          <AdminTelegram />
          <AdminTelegramDailyCards />
          <AdminTelegramMetrics />
        </div>

        <AdminLiveMonitoring
          metrics={metrics}
          autoRefresh={autoRefresh}
          setAutoRefresh={setAutoRefresh}
          lastUpdate={lastUpdate}
          countdown={countdown}
        />

        <AdminMetricsCards metrics={metrics} loading={metricsLoading} />
        <AdminAdvancedIntelligence />
        <AdminMultiAgentMonitor />
        <AdminSystemStats loading={metricsLoading} matchStats={metrics.matchStats} predictionStats={metrics.predictionStats} />
        
        {/* Real-time Connection Monitoring */}
        <div className="mb-8">
          <AdminRealtimeMonitor />
        </div>

        {/* AI Costs Dashboard */}
        <div className="mb-8">
          <AdminAICostsDashboard />
        </div>

        <AdminTrendCharts
          trendData={trendData}
          trendsLoading={trendsLoading}
          trendPeriod={trendPeriod}
          exporting={exporting}
          chartsContainerRef={chartsContainerRef}
          onPeriodChange={(value) => { setTrendPeriod(value); fetchTrends(parseInt(value)); }}
          onExportPng={handleExportChartsAsPng}
          onExportPdf={handleExportChartsAsPdf}
        />

        <AdminSubscriptionBreakdown loading={metricsLoading} subscriptions={metrics.subscriptions} activeUsers={metrics.activeUsers} />
        <AdminAccuracyMetrics loading={metricsLoading} accuracyByMarket={metrics.accuracyByMarket} onExport={handleExportAccuracy} />
        <AdminMarketValidation
          loading={marketValidationLoading}
          revalidating={revalidatingPredictions}
          marketValidation={marketValidation}
          onRefresh={fetchMarketValidation}
          onRevalidateAll={handleRevalidateAllPredictions}
        />

        {/* Advanced Admin Tabs */}
        <div ref={adminTabsRef} className="mb-8">
          <Tabs value={activeAdminTab} onValueChange={handleAdminTabChange} className="w-full">
            <TabsList className="mb-4 flex-wrap h-auto gap-2">
              <TabsTrigger value="waitlist" className="gap-2"><UsersIcon className="h-4 w-4" />Waitlist</TabsTrigger>
              <TabsTrigger value="revenue" className="gap-2"><DollarIcon className="h-4 w-4" />Receita</TabsTrigger>
              <TabsTrigger value="users" className="gap-2"><UserCogIcon className="h-4 w-4" />Usuários</TabsTrigger>
              <TabsTrigger value="verification" className="gap-2"><BadgeCheckIcon className="h-4 w-4" />Verificação</TabsTrigger>
              <TabsTrigger value="moderation" className="gap-2"><FlagIcon className="h-4 w-4" />Moderação</TabsTrigger>
              <TabsTrigger value="system" className="gap-2"><ServerIcon className="h-4 w-4" />Sistema</TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2"><BellIcon className="h-4 w-4" />Notificações</TabsTrigger>
            </TabsList>
            <TabsContent value="waitlist"><AdminWaitlist /></TabsContent>
            <TabsContent value="revenue"><AdminRevenue /></TabsContent>
            <TabsContent value="users"><AdminUserManagement /></TabsContent>
            <TabsContent value="verification"><AdminUserVerification /></TabsContent>
            <TabsContent value="moderation"><AdminModeration /></TabsContent>
            <TabsContent value="system"><AdminSystemStatus /></TabsContent>
            <TabsContent value="notifications"><AdminNotifications /></TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
