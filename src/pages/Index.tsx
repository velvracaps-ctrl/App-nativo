import { SEO } from "@/components/SEO";
import { useAnalytics } from "@/components/Analytics";
import Header from "@/components/Header";
import { IntelligentFilters } from "@/components/IntelligentFilters";
import { LiveSidebar } from "@/components/LiveSidebar";
import { EnhancedMatchCard } from "@/components/EnhancedMatchCard";
import { VirtualizedMatchGrid } from "@/components/VirtualizedMatchGrid";
import { PalpitesCarousel } from "@/components/PalpitesCarousel";
import { PickOfTheDay } from "@/components/PickOfTheDay";
import { HomeHeaderSubline } from "@/components/home/HomeHeaderSubline";
import { HomeStatusHub } from "@/components/home/HomeStatusHub";
import { HomeLiveSpotlight } from "@/components/home/HomeLiveSpotlight";
import { HomeAIInsights } from "@/components/home/HomeAIInsights";
import { HomeLeagueExplorer } from "@/components/home/HomeLeagueExplorer";
import { InteractiveTutorial } from "@/components/InteractiveTutorial";
import { DailyLimitNotice } from "@/components/DailyLimitNotice";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { MatchListSkeleton } from "@/components/MatchListSkeleton";
import PersonalPerformanceWidget from "@/components/PersonalPerformanceWidget";
import { NextActionCard } from "@/components/NextActionCard";
import { BadgeProgressWidget } from "@/components/BadgeProgressWidget";
import { PremiumTeaser } from "@/components/PremiumTeaser";
import { LockedPremiumPreview } from "@/components/LockedPremiumPreview";
import { PremiumValueReinforcement } from "@/components/PremiumValueReinforcement";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ContextualUpgradePrompt } from "@/components/ContextualUpgradePrompt";
import { InstallAppBanner } from "@/components/InstallAppBanner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { LoaderIcon } from "@/components/icons";
import { 
  TrophyIcon, 
  ActivityLineIcon, 
  TrendUpIcon,
  RefreshIcon,
  CalendarIcon
} from "@/components/icons";
import { useMatches } from "@/hooks/useMatches";
import { useFavorites } from "@/hooks/useFavorites";
import { useDailyLimits } from "@/hooks/useDailyLimits";
import { useRetry } from "@/hooks/useRetry";
import { usePredictionsCache } from "@/hooks/usePredictionsCache";
import { useUpgradeTriggers } from "@/hooks/useUpgradeTriggers";
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import type { Prediction } from "@/hooks/useMatches";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

const Index = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { retry } = useRetry();
  const { trackEngagement } = useUpgradeTriggers();
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [selectedLeague, setSelectedLeague] = useState<string | null>(null);
  const [selectedCompetitionCategory, setSelectedCompetitionCategory] = useState<string[]| null>(null);
  const [activeCompetitionTab, setActiveCompetitionTab] = useState("all");
  const [palpitesDoDia, setPalpitesDoDia] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [aiAccuracy, setAiAccuracy] = useState<number>(0);
  const [quickFilters, setQuickFilters] = useState({
    highConfidence: false,
    hotOdds: false,
    valueBets: false,
    freeOnly: false,
  });
  const { data: liveMatches, isLoading: loadingLive, refetch: refetchLive } = useMatches('live');
  const { data: upcomingMatches, isLoading: loadingUpcoming, refetch: refetchUpcoming } = useMatches('upcoming');
  const { data: finishedMatches, isLoading: loadingFinished, refetch: refetchFinished } = useMatches('finished');
  const { favorites, isFavorite } = useFavorites();
  const { limits, freeLimits, isPremiumUser } = useDailyLimits();
  
  // Track page views
  useAnalytics();
  
  // Hooks que rodam em background (não bloqueiam UI)
  // usePremiumNotifications - movido para lazy load
  // useAutoAnalysis - movido para lazy load
  // useRealtimeMatches - já roda no App.tsx (removida duplicação)
  // useLiveNotifications - movido para lazy load
  
  // Usar cache hook otimizado - com lista de IDs limitada
  const allMatches = useMemo(() => 
    [...(liveMatches || []), ...(upcomingMatches || [])].slice(0, 50), // Limitar para evitar sobrecarga
    [liveMatches, upcomingMatches]
  );
  
  const matchIds = useMemo(() => allMatches.map(m => m.id), [allMatches]);
  const { data: matchPredictions = {} } = usePredictionsCache(matchIds);
  
  // Buscar palpites do dia - com DIVERSIDADE de probabilidades E mercados
  useEffect(() => {
    const fetchPalpitesDoDia = async () => {
      // Buscar predições variadas
      const { data: predictions } = await supabase
        .from('predictions')
        .select(`
          *,
          matches!inner (
            id,
            home_team,
            away_team,
            home_team_logo,
            away_team_logo,
            league,
            status,
            match_date
          )
        `)
        .gte('probability', 0.55)
        .lte('probability', 0.92)
        .in('confidence_level', ['Alta', 'Média'])
        .or('is_filtered_out.is.null,is_filtered_out.eq.false')
        .in('category', ['recommended', 'premium', 'elite_value'])
        .order('probability', { ascending: false })
        .limit(200);

      if (predictions && predictions.length > 0) {
        // Filtrar: apenas jogos upcoming ou live
        const validPredictions = predictions.filter((p: any) => {
          const match = p.matches;
          if (!match) return false;
          return match.status === 'upcoming' || match.status === 'live';
        });

        if (validPredictions.length === 0) {
          setPalpitesDoDia([]);
          return;
        }

        // Estratégia: diversificar por MERCADO e PROBABILIDADE
        const diversePalpites: any[] = [];
        const usedMatchIds = new Set<string>();
        const usedMarketTypes = new Set<string>();
        
        // Categorizar mercados
        const getMarketCategory = (name: string) => {
          const lower = name.toLowerCase();
          if (lower.includes('gol') || lower.includes('goal')) return 'gols';
          if (lower.includes('escante') || lower.includes('corner')) return 'escanteios';
          if (lower.includes('cart') || lower.includes('card')) return 'cartoes';
          if (lower.includes('ambas') || lower.includes('btts')) return 'btts';
          if (lower.includes('1x') || lower.includes('x2') || lower.includes('12')) return 'dupla_chance';
          if (lower.includes('vitória') || lower.includes('empate')) return 'resultado';
          return 'outros';
        };
        
        // Ordenar por probabilidade mas priorizar variedade de mercados
        const sortedPredictions = [...validPredictions].sort((a: any, b: any) => {
          const catA = getMarketCategory(a.market_name);
          const catB = getMarketCategory(b.market_name);
          
          // Priorizar mercados ainda não usados
          const aUsed = usedMarketTypes.has(catA);
          const bUsed = usedMarketTypes.has(catB);
          if (!aUsed && bUsed) return -1;
          if (aUsed && !bUsed) return 1;
          
          // Depois por probabilidade
          return b.probability - a.probability;
        });
        
        // Selecionar garantindo diversidade
        for (const p of sortedPredictions) {
          if (diversePalpites.length >= 6) break;
          if (usedMatchIds.has(p.matches.id)) continue;
          
          const category = getMarketCategory(p.market_name);
          
          // Limitar a 2 palpites do mesmo tipo de mercado
          const sameCategory = diversePalpites.filter(dp => 
            getMarketCategory(dp.prediction.market_name) === category
          );
          if (sameCategory.length >= 2) continue;
          
          usedMatchIds.add(p.matches.id);
          usedMarketTypes.add(category);
          diversePalpites.push({ match: p.matches, prediction: p });
        }
        
        // Se não completou 6, relaxar restrições
        if (diversePalpites.length < 6) {
          for (const p of sortedPredictions) {
            if (diversePalpites.length >= 6) break;
            if (usedMatchIds.has(p.matches.id)) continue;
            usedMatchIds.add(p.matches.id);
            diversePalpites.push({ match: p.matches, prediction: p });
          }
        }

        setPalpitesDoDia(diversePalpites);
      } else {
        setPalpitesDoDia([]);
      }
    };
    
    fetchPalpitesDoDia();
    const interval = setInterval(fetchPalpitesDoDia, 3 * 60 * 1000);
    return () => clearInterval(interval);
  }, [liveMatches, finishedMatches]);

  // Buscar precisão da IA do banco
  useEffect(() => {
    const fetchAiAccuracy = async () => {
      const { data } = await supabase
        .from('accuracy_metrics')
        .select('accuracy_rate')
        .eq('metric_type', 'overall')
        .single();
      
      if (data?.accuracy_rate) {
        setAiAccuracy(Math.round(data.accuracy_rate));
      }
    };
    
    fetchAiAccuracy();
    const interval = setInterval(fetchAiAccuracy, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // ❌ REMOVIDO: trigger automático de fetch-matches ao abrir o app.
  // Estratégia native-like: o servidor (pg_cron) já roda `fetch-matches-cron` a cada 15min,
  // `auto-analyze-cron` a cada 30min e `orchestrator-hourly` de hora em hora.
  // O app apenas LÊ o banco via react-query — análises ficam prontas antes do usuário abrir.
  // Atualização manual continua disponível via `handleRefreshMatches` (botão refresh).

  const handleRefreshMatches = async () => {
    setIsRefreshing(true);
    try {
      console.log('Iniciando atualização de jogos da API...');
      const { data, error } = await supabase.functions.invoke('fetch-matches');
      
      if (error) {
        console.error('Erro na API:', error);
        throw error;
      }
      
      console.log('Resposta da API:', data);
      setLastUpdate(new Date());
      
      if (data?.stats?.inserted > 0) {
        toast({
          title: `✓ ${t('toast.matchesUpdated')}`,
          description: `${data.stats.inserted} ${t('toast.newMatchesAdded')}`,
        });
      } else {
        toast({
          title: t('toast.noNewMatches'),
          description: data?.message || t('toast.allMatchesUpdated'),
        });
      }
      
      // Refetch para mostrar os novos jogos
      await Promise.all([refetchLive(), refetchUpcoming(), refetchFinished()]);
    } catch (error: any) {
      console.error('Erro completo:', error);
      toast({
        title: t('toast.updateError'),
        description: error.message || t('toast.checkApiKey'),
        variant: "destructive",
      });
    } finally {
      setIsRefreshing(false);
    }
  };
  
  const filterMatches = (matches: any[] | undefined) => {
    if (!matches) return [];
    
    let filtered = matches;
    
    // Filtro de busca
    if (searchTerm) {
      filtered = filtered.filter(match => 
        match.home_team.toLowerCase().includes(searchTerm.toLowerCase()) ||
        match.away_team.toLowerCase().includes(searchTerm.toLowerCase()) ||
        match.league.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filtro de categoria de competição (múltiplas ligas)
    if (selectedCompetitionCategory && selectedCompetitionCategory.length > 0) {
      filtered = filtered.filter(match => 
        selectedCompetitionCategory.includes(match.league)
      );
    }
    
    // Filtro de "Em Alta" (trending)
    if (activeCompetitionTab === "trending") {
      filtered = filtered.filter(match => 
        match.status === "live" || 
        (matchPredictions[match.id] && matchPredictions[match.id].some((p: any) => p.probability >= 80))
      );
    }
    
    // Filtro de liga (por nome da liga)
    if (selectedLeague) {
      filtered = filtered.filter(match => match.league === selectedLeague);
    }
    
    // Filtro de favoritos
    if (showOnlyFavorites) {
      filtered = filtered.filter(match => isFavorite(match.id));
    }
    
    // Quick Filters
    if (quickFilters.highConfidence) {
      filtered = filtered.filter(match => {
        const predictions = matchPredictions[match.id] || [];
        return predictions.some(p => p.probability >= 85);
      });
    }
    
    if (quickFilters.freeOnly) {
      filtered = filtered.filter(match => {
        const predictions = matchPredictions[match.id] || [];
        return predictions.some(p => !p.is_premium);
      });
    }
    
    if (quickFilters.valueBets) {
      filtered = filtered.filter(match => {
        const predictions = matchPredictions[match.id] || [];
        return predictions.some(p => p.odds && p.odds >= 2.0 && p.probability >= 70);
      });
    }
    
    if (quickFilters.hotOdds) {
      filtered = filtered.filter(match => {
        const predictions = matchPredictions[match.id] || [];
        return predictions.some(p => p.probability >= 75 && p.probability <= 85);
      });
    }
    
    return filtered;
  };
  
  const handleToggleQuickFilter = (filter: keyof typeof quickFilters) => {
    setQuickFilters(prev => ({ ...prev, [filter]: !prev[filter] }));
  };

  // Função inteligente para ordenar ligas por importância
  const getLeaguePriority = (leagueName: string): number => {
    const name = leagueName.toLowerCase();
    
    // Prioridade 1: Ligas brasileiras principais
    if (name.includes('brasileirão') || name.includes('brasileiro') || name.includes('série a')) return 1;
    if (name.includes('série b')) return 2;
    if (name.includes('copa do brasil')) return 3;
    
    // Prioridade 2: Ligas europeias top
    if (name.includes('champions league') || name.includes('uefa')) return 4;
    if (name.includes('premier league')) return 5;
    if (name.includes('la liga')) return 6;
    if (name.includes('serie a') && name.includes('italy')) return 7;
    if (name.includes('bundesliga')) return 8;
    if (name.includes('ligue 1')) return 9;
    
    // Prioridade 3: Outras ligas sul-americanas
    if (name.includes('libertadores')) return 10;
    if (name.includes('sul-americana')) return 11;
    if (name.includes('argentina')) return 12;
    
    // Prioridade 4: Outras ligas europeias
    if (name.includes('portugal') || name.includes('liga portugal')) return 13;
    
    // Prioridade 5: Copa do Mundo e internacionais
    if (name.includes('world cup') || name.includes('copa do mundo')) return 14;
    
    // Resto vai por ordem alfabética
    return 999;
  };

  // Group matches by league com ordenação inteligente
  const groupByLeague = (matches: any[]): [string, any[]][] => {
    const grouped = matches.reduce((acc: Record<string, any[]>, match) => {
      const leagueName = match.league || 'Outras Ligas';
      if (!acc[leagueName]) {
        acc[leagueName] = [];
      }
      acc[leagueName].push(match);
      return acc;
    }, {} as Record<string, any[]>);
    
    // Ordenar por prioridade, depois alfabeticamente
    return Object.entries(grouped).sort(([a], [b]) => {
      const priorityA = getLeaguePriority(a);
      const priorityB = getLeaguePriority(b);
      
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }
      
      return a.localeCompare(b);
    }) as [string, any[]][];
  };

  // Obter ligas únicas para o carrossel
  const getAvailableLeagues = (matches: any[]) => {
    const leagueMap = new Map<string, { name: string; logo?: string; count: number }>();
    
    matches.forEach(match => {
      const leagueName = match.league || 'Outras Ligas';
      if (leagueMap.has(leagueName)) {
        leagueMap.get(leagueName)!.count++;
      } else {
        leagueMap.set(leagueName, {
          name: leagueName,
          logo: match.league_logo,
          count: 1
        });
      }
    });

    // Ordenar por prioridade
    return Array.from(leagueMap.values()).sort((a, b) => {
      const priorityA = getLeaguePriority(a.name);
      const priorityB = getLeaguePriority(b.name);
      
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }
      
      return a.name.localeCompare(b.name);
    });
  };

  const filteredLive = filterMatches(liveMatches);
  const filteredUpcoming = filterMatches(upcomingMatches);
  const filteredFinished = filterMatches(finishedMatches);

  // Calcular ligas disponíveis baseado na aba ativa
  const [activeTab, setActiveTab] = useState<'live' | 'upcoming' | 'finished'>('live');
  
  const availableLeagues = useMemo(() => {
    const matches = activeTab === 'live' 
      ? filteredLive 
      : activeTab === 'upcoming' 
        ? filteredUpcoming 
        : filteredFinished;
    return getAvailableLeagues(matches);
  }, [activeTab, filteredLive, filteredUpcoming, filteredFinished]);

  const groupedLive = groupByLeague(filteredLive);
  const groupedUpcoming = groupByLeague(filteredUpcoming);
  const groupedFinished = groupByLeague(filteredFinished);

  return (
    <>
      <SEO 
        title="Trading Dashboard - Análises de Futebol com IA"
        description="Plataforma de análise de jogos de futebol com inteligência artificial. Predições em tempo real, estatísticas detalhadas e insights para suas decisões."
        keywords="análise de futebol, predições IA, trading esportivo, estatísticas futebol, inteligência artificial"
      />
      <div className="min-h-screen min-h-[100dvh] bg-background w-full overflow-x-hidden" style={{ maxWidth: '100vw' }}>
        <Header />
        <HomeHeaderSubline />
        <div>
          <InteractiveTutorial />

        {/* Install App Banner - Mobile only */}
        <InstallAppBanner />

        {/* Main Content */}
        <section className="container mx-auto py-4 sm:py-6 md:py-8 w-full overflow-hidden px-3 sm:px-4">
        <div className="grid lg:grid-cols-[1fr_320px] gap-4 sm:gap-6 lg:gap-8 w-full overflow-hidden">
          {/* Main Column */}
          <div className="space-y-6 sm:space-y-8 min-w-0 overflow-hidden">
            {/* 🎯 STATUS HUB — KPIs + Decisão + Status IA em um único card */}
            <HomeStatusHub lastUpdate={lastUpdate} />

            {/* AO VIVO — destaque + lista compacta */}
            <HomeLiveSpotlight
              liveMatches={liveMatches}
              matchPredictions={matchPredictions}
            />

            {/* Insights da IA */}
            <HomeAIInsights />

            {/* Explorar por ligas */}
            <HomeLeagueExplorer
              leagues={availableLeagues}
              selectedLeague={selectedLeague}
              onSelectLeague={setSelectedLeague}
            />

            {/* Limite diário (apenas se relevante) */}
            {!isPremiumUser && limits.matchesViewed > 0 && (
              <DailyLimitNotice
                current={limits.matchesViewed}
                limit={freeLimits.matchesViewed}
                type="matches"
              />
            )}

            {/* Busca + Filtros — logo acima das abas de jogos, onde realmente atuam */}
            <IntelligentFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              showOnlyFavorites={showOnlyFavorites}
              onToggleFavorites={() => setShowOnlyFavorites(!showOnlyFavorites)}
              favoritesCount={favorites.length}
              selectedLeague={selectedLeague}
              onSelectLeague={setSelectedLeague}
              availableLeagues={availableLeagues.map(l => l.name)}
              onRefresh={handleRefreshMatches}
              isRefreshing={isRefreshing}
              quickFilters={quickFilters}
              onToggleQuickFilter={handleToggleQuickFilter}
            />

            {/* Tabs - Matches Grid */}
            <Tabs defaultValue="live" className="space-y-4" onValueChange={(v) => {
              setActiveTab(v as 'live' | 'upcoming' | 'finished');
              setSelectedLeague(null);
            }}>
              <TabsList className="grid w-full grid-cols-3 h-11">
              <TabsTrigger value="live" className="gap-2">
                  <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
                  {t('match.live')}
                  {filteredLive.length > 0 && (
                    <Badge variant="secondary" className="ml-1 text-xs">{filteredLive.length}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="upcoming" className="gap-2">
                  {t('match.upcoming')}
                  {filteredUpcoming.length > 0 && (
                    <Badge variant="secondary" className="ml-1 text-xs">{filteredUpcoming.length}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="finished">
                  {t('match.finished')}
                  {filteredFinished.length > 0 && (
                    <Badge variant="secondary" className="ml-1 text-xs">{filteredFinished.length}</Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="live" className="mt-4 space-y-3">
                {loadingLive ? (
                  <MatchListSkeleton count={4} />
                ) : filteredLive.length === 0 ? (
                  <EmptyState
                    icon={<TrophyIcon size={48} className="text-muted-foreground" />}
                    title={t('match.noLiveGames')}
                    description={t('match.noLiveGamesDesc')}
                    illustrationType="no-live"
                    variant="compact"
                    action={{
                      label: t('match.updateMatches'),
                      onClick: handleRefreshMatches
                    }}
                  />
                ) : (
                  <VirtualizedMatchGrid
                    matches={filteredLive.map(match => ({
                      ...match,
                      status: "live" as const
                    }))}
                    matchPredictions={Object.fromEntries(
                      Object.entries(matchPredictions).map(([matchId, preds]) => [
                        matchId,
                        preds.map(p => ({
                          market: p.market_name,
                          probability: p.probability,
                          trend: (p.probability >= 75 ? 'up' : 'down') as "up" | "down",
                          odds: p.odds,
                          decision: p.decision ?? null,
                        }))
                      ])
                    )}
                    hasAccess={isPremiumUser}
                  />
                )}
              </TabsContent>

              <TabsContent value="upcoming" className="mt-4 space-y-3">
                {loadingUpcoming ? (
                  <MatchListSkeleton count={6} />
                ) : filteredUpcoming.length === 0 ? (
                  <EmptyState
                    icon={<CalendarIcon size={48} className="text-muted-foreground" />}
                    title={t('match.noUpcomingGames')}
                    description={t('match.noUpcomingGamesDesc')}
                    illustrationType="no-matches"
                    variant="compact"
                    action={{
                      label: t('match.updateMatches'),
                      onClick: handleRefreshMatches
                    }}
                  />
                ) : (
                  <VirtualizedMatchGrid
                    matches={filteredUpcoming.map(match => ({
                      ...match,
                      status: "upcoming" as const
                    }))}
                    matchPredictions={Object.fromEntries(
                      Object.entries(matchPredictions).map(([matchId, preds]) => [
                        matchId,
                        preds.map(p => ({
                          market: p.market_name,
                          probability: p.probability,
                          trend: (p.probability >= 75 ? 'up' : 'down') as "up" | "down",
                          odds: p.odds,
                          decision: p.decision ?? null,
                        }))
                      ])
                    )}
                    hasAccess={isPremiumUser}
                  />
                )}
              </TabsContent>

              <TabsContent value="finished" className="mt-4 space-y-3">
                {loadingFinished ? (
                  <MatchListSkeleton count={4} />
                ) : filteredFinished.length === 0 ? (
                  <EmptyState
                    icon={<TrophyIcon size={48} className="text-muted-foreground" />}
                    title={t('match.noFinishedGames')}
                    description={t('match.noFinishedGamesDesc')}
                    illustrationType="no-results"
                    variant="compact"
                  />
                ) : (
                  <VirtualizedMatchGrid
                    matches={filteredFinished.map(match => ({
                      ...match,
                      status: "finished" as const
                    }))}
                    matchPredictions={Object.fromEntries(
                      Object.entries(matchPredictions).map(([matchId, preds]) => [
                        matchId,
                        preds.map(p => ({
                          market: p.market_name,
                          probability: p.probability,
                          trend: (p.probability >= 75 ? 'up' : 'down') as "up" | "down",
                          odds: p.odds,
                          decision: p.decision ?? null,
                        }))
                      ])
                    )}
                    hasAccess={isPremiumUser}
                  />
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Desktop Only */}
          <aside className="hidden lg:block space-y-5">
            <PersonalPerformanceWidget />
            
            {/* Premium user - Value reinforcement */}
            {isPremiumUser && (
              <PremiumValueReinforcement />
            )}
            
            {/* Free user - Passive Premium reminders */}
            {!isPremiumUser && (
              <>
                <LockedPremiumPreview 
                  title="Insights avançados" 
                  variant="card"
                />
                <LockedPremiumPreview 
                  title="Análise de valor" 
                  previewValue="3 oportunidades detectadas"
                  variant="blurred"
                />
              </>
            )}
            
            <BadgeProgressWidget />
            {!isPremiumUser && <PremiumTeaser />}
            <LiveSidebar />
          </aside>
        </div>
        </section>
        </div>

      {/* Footer - Responsible Gaming */}
      <footer className="border-t border-border/40 mt-8">
        <div className="container mx-auto px-4 py-5">
          <div className="bg-muted/50 border border-border/50 rounded-lg p-4 text-center">
            <p className="text-sm text-muted-foreground">
              ⚠️ {t('home.responsibleGaming')}
            </p>
          </div>
        </div>
      </footer>

    </div>
    </>
  );
};

export default Index;
