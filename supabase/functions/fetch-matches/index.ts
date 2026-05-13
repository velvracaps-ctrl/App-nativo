import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[FETCH-MATCHES] ${step}${detailsStr}`);
};

// Timeout wrapper for fetch
const fetchWithTimeout = async (url: string, options: RequestInit, timeoutMs = 8000): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  const MAX_EXECUTION_TIME = 25000; // 25 seconds max

  try {
    logStep("Function started");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const today = new Date();
    const apiKey = Deno.env.get("API_FOOTBALL_KEY");
    if (!apiKey) {
      throw new Error("API_FOOTBALL_KEY não configurada");
    }

    // OTIMIZADO: buscar só hoje + amanhã (economia de 50% nas req da API-Football)
    // Isso evita estourar cota diária do plano Free/Pro
    const formatDate = (date: Date) => date.toISOString().split('T')[0];
    const dates = [];
    for (let i = 0; i < 2; i++) {
      dates.push(formatDate(new Date(today.getTime() + 86400000 * i)));
    }

    logStep("Fetching matches from API-Football", { dates });

    // Buscar todas as datas em PARALELO
    const fetchPromises = dates.map(async (date) => {
      try {
        const response = await fetchWithTimeout(
          `https://v3.football.api-sports.io/fixtures?date=${date}`,
          {
            headers: {
              'x-apisports-key': apiKey
            }
          },
          10000
        );

        if (!response.ok) {
          logStep(`Erro ao buscar jogos para ${date}`, { status: response.status });
          return [];
        }

        const data = await response.json();
        logStep(`Jogos encontrados para ${date}`, { count: data.response?.length || 0 });
        return data.response || [];
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        logStep(`Erro ao processar data ${date}`, { error: errorMsg });
        return [];
      }
    });

    const results = await Promise.all(fetchPromises);
    const allFixtures = results.flat();

    if (allFixtures.length === 0) {
      logStep("Nenhum jogo encontrado na API");
      return new Response(
        JSON.stringify({ message: "Nenhum jogo encontrado na API" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    logStep("Total de jogos encontrados", { count: allFixtures.length });

    // Identificar jogos ao vivo
    const liveStatuses = ['LIVE', '1H', '2H', 'HT', 'ET', 'BT', 'P'];
    const now = new Date();
    
    const liveFixtures = allFixtures.filter(f => {
      const statusShort = f.fixture?.status?.short;
      if (liveStatuses.includes(statusShort)) return true;
      
      const matchDate = new Date(f.fixture?.date);
      const matchStarted = matchDate <= now;
      const matchShouldBeOver = matchDate < new Date(now.getTime() - 2.5 * 60 * 60 * 1000);
      const finishedStatuses = ['FT', 'AET', 'PEN', 'PST', 'CANC', 'ABD', 'AWD', 'WO'];
      
      return matchStarted && !matchShouldBeOver && !finishedStatuses.includes(statusShort);
    });
    
    logStep("Jogos ao vivo identificados", { count: liveFixtures.length });

    // INTELIGÊNCIA: também buscar stats de jogos recém-finalizados (últimas 3h) que ainda não têm estatísticas no banco
    // Isso garante que os dados de validação (escanteios/cartões reais) cheguem para a IA aprender corretamente.
    const recentlyFinishedFixtures = allFixtures.filter((f) => {
      const statusShort = f.fixture?.status?.short;
      const finishedStatuses = ["FT", "AET", "PEN"];
      if (!finishedStatuses.includes(statusShort)) return false;
      const matchDate = new Date(f.fixture?.date);
      const hoursAgo = (now.getTime() - matchDate.getTime()) / (1000 * 60 * 60);
      return hoursAgo >= 0 && hoursAgo <= 4; // janela de 4h após o início
    });
    logStep("Jogos recém-finalizados (precisam de stats)", { count: recentlyFinishedFixtures.length });

    // Buscar estatísticas em PARALELO: prioriza ao vivo + recém-finalizados
    const fixtureStatsMap = new Map<number, any>();
    const fixturesToFetch = [
      ...liveFixtures.slice(0, 10),
      ...recentlyFinishedFixtures.slice(0, 15),
    ];
    
    if (fixturesToFetch.length > 0 && (Date.now() - startTime) < MAX_EXECUTION_TIME - 10000) {
      const statsPromises = fixturesToFetch.map(async (fixture) => {
        const fixtureId = fixture.fixture?.id;
        if (!fixtureId) return null;

        try {
          const response = await fetchWithTimeout(
            `https://v3.football.api-sports.io/fixtures?id=${fixtureId}`,
            {
              headers: {
                'x-apisports-key': apiKey
              }
            },
            6000
          );

          if (response.ok) {
            const data = await response.json();
            return { fixtureId, data: data.response?.[0] };
          }
        } catch (error) {
          // Silent fail for stats
        }
        return null;
      });

      const statsResults = await Promise.all(statsPromises);
      statsResults.forEach(result => {
        if (result?.data) {
          fixtureStatsMap.set(result.fixtureId, result.data);
          logStep(`Stats obtidas: ${result.data.teams?.home?.name} vs ${result.data.teams?.away?.name}`);
        }
      });
    }

    // Função auxiliar para extrair estatística por tipo
    const getStatValue = (stats: any[], type: string) => {
      const stat = stats?.find((s: any) => s.type === type);
      if (!stat) return 0;
      const value = stat.value;
      if (typeof value === 'string' && value.includes('%')) {
        return parseInt(value.replace('%', '')) || 0;
      }
      return parseInt(value) || 0;
    };

    // Transformar dados da API
    const finishedStatuses = ['FT', 'AET', 'PEN', 'PST', 'CANC', 'ABD', 'AWD', 'WO'];
    
    const mockMatches = allFixtures.map((fixture) => {
      const statusShort = fixture.fixture?.status?.short;
      const fixtureId = fixture.fixture?.id;
      
      const isFinished = finishedStatuses.includes(statusShort);
      const isLive = liveStatuses.includes(statusShort);
      
      let period = null;
      if (statusShort === '1H') period = '1T';
      else if (statusShort === 'HT') period = 'HT';
      else if (statusShort === '2H') period = '2T';
      else if (statusShort === 'ET') period = 'ET';
      else if (statusShort === 'P') period = 'P';
      else if (statusShort === 'FT') period = 'FT';

      let goalsHome: any[] = [];
      let goalsAway: any[] = [];
      let cardsHome: any[] = [];
      let cardsAway: any[] = [];
      
      let stats = {
        corners_home: 0, corners_away: 0,
        shots_home: 0, shots_away: 0,
        shots_on_target_home: 0, shots_on_target_away: 0,
        possession_home: 50, possession_away: 50,
        fouls_home: 0, fouls_away: 0,
        offsides_home: 0, offsides_away: 0,
        yellow_cards_home: 0, yellow_cards_away: 0,
        red_cards_home: 0, red_cards_away: 0
      };

      const cachedStats = fixtureStatsMap.get(fixtureId);
      if (cachedStats) {
        if (cachedStats.events) {
          goalsHome = cachedStats.events.filter((e: any) => 
            e.type === 'Goal' && e.team.id === fixture.teams?.home?.id && !e.detail?.includes('Missed')
          ).map((g: any) => ({ minute: g.time.elapsed, player: g.player.name, type: g.detail, assist: g.assist?.name || null }));

          goalsAway = cachedStats.events.filter((e: any) => 
            e.type === 'Goal' && e.team.id === fixture.teams?.away?.id && !e.detail?.includes('Missed')
          ).map((g: any) => ({ minute: g.time.elapsed, player: g.player.name, type: g.detail, assist: g.assist?.name || null }));

          cardsHome = cachedStats.events.filter((e: any) => e.type === 'Card' && e.team.id === fixture.teams?.home?.id)
            .map((c: any) => ({ minute: c.time.elapsed, player: c.player.name, card: c.detail }));
          cardsAway = cachedStats.events.filter((e: any) => e.type === 'Card' && e.team.id === fixture.teams?.away?.id)
            .map((c: any) => ({ minute: c.time.elapsed, player: c.player.name, card: c.detail }));

          stats.yellow_cards_home = cardsHome.filter(c => c.card === 'Yellow Card').length;
          stats.yellow_cards_away = cardsAway.filter(c => c.card === 'Yellow Card').length;
          stats.red_cards_home = cardsHome.filter(c => c.card === 'Red Card').length;
          stats.red_cards_away = cardsAway.filter(c => c.card === 'Red Card').length;
        }

        if (cachedStats.statistics?.length >= 2) {
          const homeStats = cachedStats.statistics[0]?.statistics || [];
          const awayStats = cachedStats.statistics[1]?.statistics || [];

          stats.corners_home = getStatValue(homeStats, 'Corner Kicks');
          stats.corners_away = getStatValue(awayStats, 'Corner Kicks');
          stats.shots_home = getStatValue(homeStats, 'Total Shots');
          stats.shots_away = getStatValue(awayStats, 'Total Shots');
          stats.shots_on_target_home = getStatValue(homeStats, 'Shots on Goal');
          stats.shots_on_target_away = getStatValue(awayStats, 'Shots on Goal');
          stats.possession_home = getStatValue(homeStats, 'Ball Possession') || 50;
          stats.possession_away = getStatValue(awayStats, 'Ball Possession') || 50;
          stats.fouls_home = getStatValue(homeStats, 'Fouls');
          stats.fouls_away = getStatValue(awayStats, 'Fouls');
          stats.offsides_home = getStatValue(homeStats, 'Offsides');
          stats.offsides_away = getStatValue(awayStats, 'Offsides');
        }
      }

      const matchDateStr = fixture.fixture?.date ? new Date(fixture.fixture.date).toISOString() : new Date().toISOString();

      return {
        fixture_id: fixtureId,
        home_team: fixture.teams?.home?.name || 'Time Casa',
        away_team: fixture.teams?.away?.name || 'Time Fora',
        home_logo: fixture.teams?.home?.logo || null,
        away_logo: fixture.teams?.away?.logo || null,
        match_date: matchDateStr,
        league: fixture.league?.name || 'Liga Desconhecida',
        league_logo: fixture.league?.logo || null,
        country: fixture.league?.country || 'País',
        status: isFinished ? 'finished' : (isLive ? 'live' : 'upcoming'),
        home_score: fixture.goals?.home ?? 0,
        away_score: fixture.goals?.away ?? 0,
        elapsed: fixture.fixture?.status?.elapsed || 0,
        period,
        goals_home: goalsHome,
        goals_away: goalsAway,
        cards_home: cardsHome,
        cards_away: cardsAway,
        ...stats
      };
    });

    logStep("Matches transformados", { count: mockMatches.length });

    // CORREÇÃO AUTOMÁTICA: Marcar jogos antigos como finalizados
    // Jogos com mais de 3 horas que ainda estão como "live" ou "upcoming" devem ser corrigidos
    const { data: staleMatches, error: staleError } = await supabaseClient
      .from('matches')
      .update({ status: 'finished', updated_at: new Date().toISOString() })
      .lt('match_date', new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString())
      .in('status', ['live', 'upcoming'])
      .not('home_score', 'is', null)
      .select('id');
    
    if (staleMatches && staleMatches.length > 0) {
      logStep("Jogos antigos corrigidos para finished", { count: staleMatches.length });
    }

    // Check time before database operations
    if ((Date.now() - startTime) > MAX_EXECUTION_TIME - 5000) {
      logStep("Tempo limite próximo, retornando dados parciais");
      return new Response(
        JSON.stringify({ message: "Dados obtidos, processamento parcial", stats: { total: mockMatches.length } }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // Usar UPSERT em batches para eliminar erros de duplicate key
    let upsertedCount = 0;
    let errorCount = 0;
    
    const upsertBatchSize = 50;
    
    for (let i = 0; i < mockMatches.length; i += upsertBatchSize) {
      if ((Date.now() - startTime) > MAX_EXECUTION_TIME - 3000) {
        logStep("Tempo limite próximo, parando upserts", { upserted: upsertedCount });
        break;
      }
      
      const batch = mockMatches.slice(i, i + upsertBatchSize);
      const upsertData = batch.map(m => ({
        fixture_id: m.fixture_id,
        home_team: m.home_team,
        away_team: m.away_team,
        home_team_logo: m.home_logo,
        away_team_logo: m.away_logo,
        match_date: m.match_date,
        league: m.league,
        league_logo: m.league_logo,
        status: m.status,
        home_score: m.home_score,
        away_score: m.away_score,
        elapsed: m.elapsed,
        period: m.period,
        goals_home: m.goals_home,
        goals_away: m.goals_away,
        cards_home: m.cards_home,
        cards_away: m.cards_away,
        corners_home: m.corners_home,
        corners_away: m.corners_away,
        shots_home: m.shots_home,
        shots_away: m.shots_away,
        shots_on_target_home: m.shots_on_target_home,
        shots_on_target_away: m.shots_on_target_away,
        possession_home: m.possession_home,
        possession_away: m.possession_away,
        fouls_home: m.fouls_home,
        fouls_away: m.fouls_away,
        offsides_home: m.offsides_home,
        offsides_away: m.offsides_away,
        yellow_cards_home: m.yellow_cards_home,
        yellow_cards_away: m.yellow_cards_away,
        red_cards_home: m.red_cards_home,
        red_cards_away: m.red_cards_away,
        updated_at: new Date().toISOString()
      }));
      
      const { error } = await supabaseClient
        .from('matches')
        .upsert(upsertData, { 
          onConflict: 'fixture_id',
          ignoreDuplicates: false 
        });
      
      if (error) {
        logStep("Erro no upsert batch", { error: error.message, batch: i });
        errorCount++;
      } else {
        upsertedCount += batch.length;
      }
    }

    const executionTime = Date.now() - startTime;
    logStep("Matches processed", { 
      total: mockMatches.length, 
      upserted: upsertedCount,
      errors: errorCount,
      liveStats: fixtureStatsMap.size,
      executionTimeMs: executionTime
    });

    return new Response(
      JSON.stringify({ 
        message: `${upsertedCount} jogos sincronizados`,
        stats: {
          total: mockMatches.length,
          upserted: upsertedCount,
          errors: errorCount,
          liveWithStats: fixtureStatsMap.size,
          executionTimeMs: executionTime
        }
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
    logStep("ERROR in fetch-matches", { error: errorMessage, executionTimeMs: Date.now() - startTime });
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
