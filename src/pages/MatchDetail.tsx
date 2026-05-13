import { useParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PredictionCard } from "@/components/PredictionCard";
import { MatchContext } from "@/components/MatchContext";
import { LiveMatchStats } from "@/components/LiveMatchStats";
import { BettingOpportunities } from "@/components/BettingOpportunities";
import { PostGameValidation } from "@/components/PostGameValidation";
import { FavoriteButton } from "@/components/FavoriteButton";
import { PremiumFeatureGate } from "@/components/PremiumFeatureGate";
import { MomentumAnalysis } from "@/components/MomentumAnalysis";
import { MatchStats } from "@/components/MatchStats";
import { LivePredictionHits } from "@/components/LivePredictionHits";
import { AfterContentUpgradeHint } from "@/components/ContextualUpgradePrompt";
import { ExpertPanelCard, type ExpertPanelData } from "@/components/ExpertPanelCard";
import { OracleAuditLog } from "@/components/OracleAuditLog";
import {
  LazyAnalyticsDashboard,
  LazyMatchStatistics,
  LazyLiveProbabilities,
  LazyOddsTrendChart,
  LazyComponentWrapper,
  ChartSkeleton,
  StatsSkeleton,
} from "@/components/LazyComponents";
import { ArrowLeftIcon, ExternalLinkIcon, TrendUpIcon, LoaderIcon } from "@/components/icons";
import { useMatchPredictions } from "@/hooks/useMatches";
import { useEventBasedUpdates } from "@/hooks/useEventBasedUpdates";
import { useUpgradeTriggers } from "@/hooks/useUpgradeTriggers";
import { PageHeader } from "@/components/native/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { evaluatePrediction } from "@/utils/predictionResolved";

const MatchDetail = () => {
  const { id } = useParams();
  const [matchData, setMatchData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newEvents, setNewEvents] = useState<Set<string>>(new Set());
  const prevEventsRef = useRef<{ goalsHome: number; goalsAway: number; cardsHome: number; cardsAway: number }>({
    goalsHome: 0,
    goalsAway: 0,
    cardsHome: 0,
    cardsAway: 0
  });
  const { data: predictions, isLoading: loadingPredictions, refetch } = useMatchPredictions(id || '');
  const { trackEngagement } = useUpgradeTriggers();

  // Track match view
  useEffect(() => {
    if (id) {
      trackEngagement("view_match");
    }
  }, [id, trackEngagement]);

  // Hook para detectar eventos e atualizar predições
  useEventBasedUpdates({
    matchId: id || '',
    onEventDetected: (event) => {
      console.log('[MATCH-DETAIL] Event detected:', event);
      // Refetch predictions após evento crítico
      refetch();
    }
  });

  // Fetch inicial e realtime
  useEffect(() => {
    const fetchMatch = async () => {
      if (!id) {
        setLoading(false);
        return;
      }
      
      try {
        const { data, error } = await supabase
          .from('matches')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        
        if (!error && data) {
          setMatchData(data);
        }
      } catch (err) {
        console.error('[MATCH-DETAIL] Error fetching match:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMatch();

    // Subscrever a atualizações do jogo em tempo real
    const channel = supabase
      .channel(`match-realtime-${id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'matches',
          filter: `id=eq.${id}`
        },
        (payload) => {
          console.log('[MATCH-DETAIL] Realtime update received:', payload);
          setMatchData(payload.new);
        }
      )
      .subscribe((status) => {
        console.log('[MATCH-DETAIL] Realtime subscription status:', status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  // Polling fallback para jogos ao vivo (a cada 10 segundos)
  useEffect(() => {
    if (!id || matchData?.status !== 'live') return;

    const pollLiveMatch = async () => {
      console.log('[MATCH-DETAIL] Polling live match...');
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .eq('id', id)
        .single();
      
      if (!error && data) {
        setMatchData(data);
      }
    };

    const pollInterval = setInterval(pollLiveMatch, 10000);
    
    return () => clearInterval(pollInterval);
  }, [id, matchData?.status]);

  // Detectar novos eventos e animar
  useEffect(() => {
    if (!matchData) return;

    const currentGoalsHome = Array.isArray(matchData.goals_home) ? matchData.goals_home.length : 0;
    const currentGoalsAway = Array.isArray(matchData.goals_away) ? matchData.goals_away.length : 0;
    const currentCardsHome = Array.isArray(matchData.cards_home) ? matchData.cards_home.length : 0;
    const currentCardsAway = Array.isArray(matchData.cards_away) ? matchData.cards_away.length : 0;

    const newEventKeys = new Set<string>();

    // Detectar novos gols home
    if (currentGoalsHome > prevEventsRef.current.goalsHome) {
      for (let i = prevEventsRef.current.goalsHome; i < currentGoalsHome; i++) {
        newEventKeys.add(`goal-home-${i}`);
      }
    }
    // Detectar novos gols away
    if (currentGoalsAway > prevEventsRef.current.goalsAway) {
      for (let i = prevEventsRef.current.goalsAway; i < currentGoalsAway; i++) {
        newEventKeys.add(`goal-away-${i}`);
      }
    }
    // Detectar novos cartões home
    if (currentCardsHome > prevEventsRef.current.cardsHome) {
      for (let i = prevEventsRef.current.cardsHome; i < currentCardsHome; i++) {
        newEventKeys.add(`card-home-${i}`);
      }
    }
    // Detectar novos cartões away
    if (currentCardsAway > prevEventsRef.current.cardsAway) {
      for (let i = prevEventsRef.current.cardsAway; i < currentCardsAway; i++) {
        newEventKeys.add(`card-away-${i}`);
      }
    }

    if (newEventKeys.size > 0) {
      setNewEvents(prev => new Set([...prev, ...newEventKeys]));
      
      // Remover animação após 3 segundos
      setTimeout(() => {
        setNewEvents(prev => {
          const updated = new Set(prev);
          newEventKeys.forEach(key => updated.delete(key));
          return updated;
        });
      }, 3000);
    }

    // Atualizar referência
    prevEventsRef.current = {
      goalsHome: currentGoalsHome,
      goalsAway: currentGoalsAway,
      cardsHome: currentCardsHome,
      cardsAway: currentCardsAway
    };
  }, [matchData?.goals_home, matchData?.goals_away, matchData?.cards_home, matchData?.cards_away]);

  // Mostrar loading apenas no carregamento inicial do match, não das predictions
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex justify-center items-center h-[60vh]">
          <LoaderIcon size={48} className="animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!matchData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">Partida não encontrada</h1>
          <Link to="/">
            <Button>Voltar para Jogos</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Agrupar predições por categoria
  const groupedPredictions: Record<string, any[]> = {};
  predictions?.forEach((pred: any) => {
    const liveEvaluation = evaluatePrediction(pred.market_name, {
      status: matchData.status,
      homeScore: matchData.home_score,
      awayScore: matchData.away_score,
      elapsed: matchData.elapsed,
      totalCards: (matchData.yellow_cards_home ?? 0) + (matchData.yellow_cards_away ?? 0) + (matchData.red_cards_home ?? 0) + (matchData.red_cards_away ?? 0),
      totalCorners: (matchData.corners_home ?? 0) + (matchData.corners_away ?? 0),
      homeTeamName: matchData.home_team,
      awayTeamName: matchData.away_team,
    });

    if (matchData.status === 'live' && liveEvaluation.status === 'resolved') {
      return;
    }

    if (!groupedPredictions[pred.market_type]) {
      groupedPredictions[pred.market_type] = [];
    }
    groupedPredictions[pred.market_type].push({
      ...pred,
      liveStatus: liveEvaluation.status,
      liveReason: liveEvaluation.reason,
    });
  });

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <Header />
      <PageHeader
        title={matchData.home_team && matchData.away_team ? `${matchData.home_team} × ${matchData.away_team}` : "Detalhes da partida"}
        subtitle={matchData.league_name}
        backTo="/"
      />

      <div className="w-full max-w-full overflow-x-hidden px-4 py-8">
        {/* Back Button */}
        <Link to="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeftIcon size={16} className="mr-2" />
            Voltar aos Jogos
          </Button>
        </Link>

        {/* Match Header */}
        <Card className="p-4 md:p-6 mb-8 border-primary/30 shadow-[0_0_20px_hsl(var(--neon-green)/0.2)] overflow-hidden">
          <div className="space-y-4">
            {/* Top bar: Status + Actions */}
            <div className="flex items-center justify-between gap-2">
              <Badge
                variant={matchData.status === 'finished' ? 'secondary' : 'default'}
                className={matchData.status === 'finished' 
                  ? 'bg-muted text-muted-foreground text-xs' 
                  : 'bg-accent text-accent-foreground animate-pulse-glow text-xs'}
              >
                {matchData.status === 'finished' 
                  ? '🏁 FINALIZADO' 
                  : matchData.status === 'live' 
                    ? 'AO VIVO' 
                    : new Date(matchData.match_date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </Badge>
              <div className="flex items-center gap-2">
                <FavoriteButton matchId={id} size="sm" variant="outline" />
                <Button asChild variant="neon" size="sm" className="text-xs">
                  <Link to="/insights/betting-houses" aria-label="Sobre apostas">
                    <ExternalLinkIcon size={12} className="mr-1" />
                    Apostar Agora
                  </Link>
                </Button>
              </div>
            </div>

            {/* Teams and Score */}
            <div className="flex items-center justify-between gap-2">
              {/* Home Team */}
              <div className="flex-1 flex flex-col items-center gap-2 min-w-0">
                <div className="w-14 h-14 md:w-20 md:h-20 flex items-center justify-center bg-card-foreground/5 rounded-full shrink-0">
                  <img
                    src={matchData.home_team_logo}
                    alt={matchData.home_team}
                    className="w-10 h-10 md:w-16 md:h-16 object-contain peer"
                    onError={(e) => e.currentTarget.classList.add("hidden")}
                  />
                  <span className="text-lg md:text-2xl font-bold text-primary hidden peer-[.hidden]:block">
                    {matchData.home_team.substring(0, 3).toUpperCase()}
                  </span>
                </div>
                <h2 className="text-sm md:text-xl font-bold text-primary text-center truncate max-w-full">
                  {matchData.home_team}
                </h2>
                {/* Home Scorers & Cards */}
                {(matchData.status === 'finished' || matchData.status === 'live') && (
                  <div className="flex flex-col gap-0.5 items-center w-full overflow-hidden">
                    {Array.isArray(matchData.goals_home) && matchData.goals_home.slice(0, 3).map((goal: any, idx: number) => (
                      <span 
                        key={`goal-${idx}`} 
                        className={`text-[10px] md:text-xs text-green-500 flex items-center gap-1 truncate max-w-full transition-all duration-300 ${
                          newEvents.has(`goal-home-${idx}`) 
                            ? 'animate-pulse bg-green-500/20 px-1 py-0.5 rounded-full scale-105 font-semibold' 
                            : ''
                        }`}
                      >
                        ⚽ {goal.player || goal.scorer} {goal.minute && `${goal.minute}'`}
                      </span>
                    ))}
                    {Array.isArray(matchData.cards_home) && matchData.cards_home.slice(0, 2).map((card: any, idx: number) => (
                      <span 
                        key={`card-${idx}`} 
                        className={`text-[10px] md:text-xs flex items-center gap-1 truncate max-w-full transition-all duration-300 ${
                          card.card === 'Red Card' ? 'text-red-500' : 'text-yellow-500'
                        } ${
                          newEvents.has(`card-home-${idx}`) 
                            ? `animate-pulse ${card.card === 'Red Card' ? 'bg-red-500/20' : 'bg-yellow-500/20'} px-1 py-0.5 rounded-full scale-105 font-semibold` 
                            : ''
                        }`}
                      >
                        {card.card === 'Red Card' ? '🟥' : '🟨'} {card.player} {card.minute && `${card.minute}'`}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Score or VS */}
              <div className="flex flex-col items-center gap-1 px-2 md:px-6 shrink-0">
                {matchData.status === 'finished' ? (
                  <>
                    <div className="flex items-center gap-2 md:gap-4">
                      <span className={`text-3xl md:text-5xl font-bold ${
                        (matchData.home_score ?? 0) > (matchData.away_score ?? 0) 
                          ? 'text-green-500' 
                          : (matchData.home_score ?? 0) < (matchData.away_score ?? 0) 
                            ? 'text-red-500' 
                            : 'text-primary'
                      }`}>
                        {matchData.home_score ?? 0}
                      </span>
                      <span className="text-xl md:text-2xl text-muted-foreground">-</span>
                      <span className={`text-3xl md:text-5xl font-bold ${
                        (matchData.away_score ?? 0) > (matchData.home_score ?? 0) 
                          ? 'text-green-500' 
                          : (matchData.away_score ?? 0) < (matchData.home_score ?? 0) 
                            ? 'text-red-500' 
                            : 'text-primary'
                      }`}>
                        {matchData.away_score ?? 0}
                      </span>
                    </div>
                    <span className="text-[10px] md:text-xs text-muted-foreground text-center">
                      {matchData.league}
                    </span>
                  </>
                ) : matchData.status === 'live' ? (
                  <>
                    <div className="flex items-center gap-2 md:gap-4">
                      <span className="text-3xl md:text-5xl font-bold text-primary">
                        {matchData.home_score ?? 0}
                      </span>
                      <span className="text-xl md:text-2xl text-muted-foreground">-</span>
                      <span className="text-3xl md:text-5xl font-bold text-primary">
                        {matchData.away_score ?? 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                      <span className="text-[10px] md:text-xs text-red-500 font-semibold whitespace-nowrap">
                        {matchData.elapsed ? `${matchData.elapsed}'` : ''} {matchData.period || '1T'}
                      </span>
                    </div>
                    <span className="text-[10px] md:text-xs text-muted-foreground text-center">
                      {matchData.league}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl md:text-4xl font-bold text-muted-foreground">
                      VS
                    </span>
                    <span className="text-[10px] md:text-xs text-muted-foreground text-center">
                      {matchData.league}
                    </span>
                  </>
                )}
              </div>

              {/* Away Team */}
              <div className="flex-1 flex flex-col items-center gap-2 min-w-0">
                <div className="w-14 h-14 md:w-20 md:h-20 flex items-center justify-center bg-card-foreground/5 rounded-full shrink-0">
                  <img
                    src={matchData.away_team_logo}
                    alt={matchData.away_team}
                    className="w-10 h-10 md:w-16 md:h-16 object-contain peer"
                    onError={(e) => e.currentTarget.classList.add("hidden")}
                  />
                  <span className="text-lg md:text-2xl font-bold text-primary hidden peer-[.hidden]:block">
                    {matchData.away_team.substring(0, 3).toUpperCase()}
                  </span>
                </div>
                <h2 className="text-sm md:text-xl font-bold text-primary text-center truncate max-w-full">
                  {matchData.away_team}
                </h2>
                {/* Away Scorers & Cards */}
                {(matchData.status === 'finished' || matchData.status === 'live') && (
                  <div className="flex flex-col gap-0.5 items-center w-full overflow-hidden">
                    {Array.isArray(matchData.goals_away) && matchData.goals_away.slice(0, 3).map((goal: any, idx: number) => (
                      <span 
                        key={`goal-${idx}`} 
                        className={`text-[10px] md:text-xs text-green-500 flex items-center gap-1 truncate max-w-full transition-all duration-300 ${
                          newEvents.has(`goal-away-${idx}`) 
                            ? 'animate-pulse bg-green-500/20 px-1 py-0.5 rounded-full scale-105 font-semibold' 
                            : ''
                        }`}
                      >
                        ⚽ {goal.player || goal.scorer} {goal.minute && `${goal.minute}'`}
                      </span>
                    ))}
                    {Array.isArray(matchData.cards_away) && matchData.cards_away.slice(0, 2).map((card: any, idx: number) => (
                      <span 
                        key={`card-${idx}`} 
                        className={`text-[10px] md:text-xs flex items-center gap-1 truncate max-w-full transition-all duration-300 ${
                          card.card === 'Red Card' ? 'text-red-500' : 'text-yellow-500'
                        } ${
                          newEvents.has(`card-away-${idx}`) 
                            ? `animate-pulse ${card.card === 'Red Card' ? 'bg-red-500/20' : 'bg-yellow-500/20'} px-1 py-0.5 rounded-full scale-105 font-semibold` 
                            : ''
                        }`}
                      >
                        {card.card === 'Red Card' ? '🟥' : '🟨'} {card.player} {card.minute && `${card.minute}'`}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Venue */}
            <div className="text-center text-xs md:text-sm text-muted-foreground truncate">
              {matchData.venue}
            </div>
          </div>
        </Card>

        {/* Relatório Profissional - Tabs */}
        <Tabs defaultValue={matchData.status === 'finished' ? 'pos-jogo' : 'pre-jogo'} className="mb-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pre-jogo">📋 Pré-Jogo</TabsTrigger>
            <TabsTrigger value="ao-vivo">⚽ Ao Vivo</TabsTrigger>
            <TabsTrigger value="oportunidades">💡 Oportunidades</TabsTrigger>
            <TabsTrigger value="pos-jogo">🏁 Pós-Jogo</TabsTrigger>
          </TabsList>

          {/* 1. PRÉ-JOGO */}
          <TabsContent value="pre-jogo" className="space-y-6">
            <MatchContext 
              venue={matchData.venue}
              league={matchData.league}
              matchDate={matchData.match_date}
              homeTeam={matchData.home_team}
              awayTeam={matchData.away_team}
            />
            
            <LazyComponentWrapper skeleton={<StatsSkeleton />}>
              <LazyMatchStatistics 
                matchId={id || ''} 
                homeTeam={matchData.home_team}
                awayTeam={matchData.away_team}
              />
            </LazyComponentWrapper>
          </TabsContent>

          {/* 2. DURANTE O JOGO (AO VIVO) */}
          <TabsContent value="ao-vivo" className="space-y-6">
            {/* Widget de Acertos ao Vivo */}
            {(matchData.status === 'live' || matchData.status === 'finished') && (
              <LivePredictionHits
                matchId={id || ''}
                homeScore={matchData.home_score ?? 0}
                awayScore={matchData.away_score ?? 0}
                elapsed={matchData.elapsed ?? 0}
                status={matchData.status}
              />
            )}

            {/* Estatísticas Completas do Jogo */}
            <MatchStats match={matchData} />

            {/* Análise de Momentum */}
            <MomentumAnalysis matchData={matchData} />

            <LiveMatchStats 
              matchId={id || ''}
              homeTeam={matchData.home_team}
              awayTeam={matchData.away_team}
              matchData={matchData}
            />

            {/* Probabilidades Atualizadas */}
            {matchData.status === "live" && (
              <PremiumFeatureGate
                feature="Probabilidades ao Vivo"
                description="Acompanhe as probabilidades atualizadas em tempo real durante a partida"
                benefits={[
                  "Atualização a cada minuto",
                  "Gráficos de tendência",
                  "Alertas de mudanças significativas",
                  "Histórico completo da partida"
                ]}
                variant="card"
              >
                <LazyComponentWrapper skeleton={<ChartSkeleton />}>
                  <LazyLiveProbabilities matchId={id || ''} />
                </LazyComponentWrapper>
              </PremiumFeatureGate>
            )}
          </TabsContent>

          {/* 3. OPORTUNIDADES DE APOSTA */}
          <TabsContent value="oportunidades" className="space-y-6">
            <BettingOpportunities 
              matchId={id || ''}
              homeTeam={matchData.home_team}
              awayTeam={matchData.away_team}
              predictions={predictions}
            />
            
            {/* Contextual upgrade after viewing opportunities */}
            <AfterContentUpgradeHint contentType="analysis" />
          </TabsContent>

          {/* 4. PÓS-JOGO */}
          <TabsContent value="pos-jogo" className="space-y-6">
            {/* Validação dos Palpites da IA - PRIMEIRO */}
            <PostGameValidation 
              matchId={id || ''}
              homeTeam={matchData.home_team}
              awayTeam={matchData.away_team}
              homeScore={matchData.home_score || 0}
              awayScore={matchData.away_score || 0}
              status={matchData.status}
            />

            {/* Estatísticas Finais - DEPOIS */}
            <MatchStats match={matchData} />
          </TabsContent>
        </Tabs>


        {/* Markets - Only show for non-finished matches */}
        {matchData.status !== 'finished' && (
          <div className="space-y-6">
            {/* 🏛️ Painel Multi-IA: extrai consenso da predição com is_value_bet=true */}
            {(() => {
              const valueBet = (predictions as any[] | undefined)?.find(
                (p: any) => p?.is_value_bet,
              );
              const panelData: ExpertPanelData | undefined =
                valueBet?.analysis_layers?.expert_panel;
              if (!panelData?.panel || !panelData?.consensus) return null;
              return (
                <>
                  <ExpertPanelCard
                    data={panelData}
                    homeTeam={matchData.home_team}
                    awayTeam={matchData.away_team}
                  />
                  <OracleAuditLog
                    voices={panelData.oracle_voices ?? null}
                    finalDecision={panelData.consensus.decision}
                    bestMarket={panelData.consensus.best_market}
                    finalProbability={panelData.consensus.final_probability}
                    predictions={(predictions as any[]) ?? []}
                  />
                </>
              );
            })()}

            {!predictions || predictions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">Ainda não há predições para esta partida.</p>
                <Link to="/plans">
                  <Button variant="neon">Ver Planos Premium</Button>
                </Link>
              </div>
            ) : (
              Object.entries(groupedPredictions).map(([category, preds]) => (
                <div key={category} className="space-y-4">
                  <h3 className="text-2xl font-bold flex items-center gap-2">
                    <TrendUpIcon size={24} className="text-primary" />
                    {category}
                  </h3>

                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {preds.map((pred: any, idx: number) => (
                      <div key={pred.id} className="space-y-4">
                        <PredictionCard
                          matchId={id || ''}
                          predictionId={pred.id}
                          market_name={pred.market_name}
                          market_type={pred.market_type}
                          probability={pred.probability}
                          confidence_level={pred.confidence_level}
                          justification={pred.justification}
                          odds={pred.odds}
                          is_premium={pred.is_premium}
                          isPalpiteDoDia={pred.probability >= 0.80}
                          category={pred.category}
                          performance_score={pred.performance_score}
                        />
                        {idx === 0 && (
                          <LazyComponentWrapper skeleton={<ChartSkeleton />}>
                            <LazyOddsTrendChart 
                              predictionId={pred.id}
                              title="Tendência de Odds"
                            />
                          </LazyComponentWrapper>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* CTA Section - Only show for non-finished matches */}
        {matchData.status !== 'finished' && (
          <Card className="mt-12 p-8 text-center gradient-neon">
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              Quer ver TODOS os mercados e alertas em tempo real?
            </h3>
            <p className="text-foreground/90 mb-6 max-w-2xl mx-auto">
              Assinantes Premium e Elite têm acesso a mais de 100 mercados por
              jogo, alertas personalizados e histórico detalhado de acertos.
            </p>
            <Link to="/plans">
              <Button variant="secondary" size="lg" className="glow-purple">
                Ver Planos
              </Button>
            </Link>
          </Card>
        )}
      </div>

      {/* Footer Warning */}
      <footer className="border-t border-border mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="bg-accent/10 border border-accent/30 rounded-lg p-4 text-center">
            <p className="text-sm text-muted-foreground">
              ⚠️ Conteúdo informativo, não é garantia de ganhos. Jogue com
              responsabilidade. 18+
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MatchDetail;
