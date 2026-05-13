import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ─────────────────────────────────────────────────────────────
// API-Football helpers
// ─────────────────────────────────────────────────────────────

async function apiGet(apiKey: string, path: string): Promise<any | null> {
  try {
    const res = await fetch(`https://v3.football.api-sports.io${path}`, {
      headers: { 'x-apisports-key': apiKey }
    });
    if (!res.ok) {
      console.error(`[STATS] API ${path} -> ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (e) {
    console.error(`[STATS] erro fetch ${path}:`, e);
    return null;
  }
}

async function fetchH2H(apiKey: string, homeId: number, awayId: number) {
  const data = await apiGet(apiKey, `/fixtures/headtohead?h2h=${homeId}-${awayId}&last=10`);
  const matches = data?.response || [];
  let homeWins = 0, awayWins = 0, draws = 0;
  for (const m of matches) {
    const hs = m.goals?.home ?? 0;
    const as = m.goals?.away ?? 0;
    const homePlayed = m.teams?.home?.id === homeId;
    if (hs === as) draws++;
    else if (homePlayed) (hs > as ? homeWins++ : awayWins++);
    else (as > hs ? homeWins++ : awayWins++);
  }
  return { homeWins, awayWins, draws, totalMatches: matches.length };
}

async function fetchTeamStats(apiKey: string, teamId: number, league: number, season: number) {
  const data = await apiGet(apiKey, `/teams/statistics?team=${teamId}&league=${league}&season=${season}`);
  const s = data?.response;
  if (!s) return null;
  return {
    goalsScoredAvg: parseFloat(s.goals?.for?.average?.total ?? '0') || 0,
    goalsConcededAvg: parseFloat(s.goals?.against?.average?.total ?? '0') || 0,
    form: (s.form || '').slice(-5) || 'XXXXX',
  };
}

// Extrai estatísticas reais de uma fixture finalizada
// Retorna corners, cards, shots, possession por time
async function fetchFixtureRealStats(apiKey: string, fixtureId: number) {
  const data = await apiGet(apiKey, `/fixtures/statistics?fixture=${fixtureId}`);
  const teams = data?.response || [];
  if (teams.length < 2) return null;

  const parseStat = (stats: any[], type: string): number => {
    const item = stats.find((s: any) => s.type === type);
    if (!item || item.value === null || item.value === undefined) return 0;
    const v = String(item.value).replace('%', '');
    const n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  };

  const [home, away] = teams;
  return {
    home: {
      corners: parseStat(home.statistics, 'Corner Kicks'),
      yellow: parseStat(home.statistics, 'Yellow Cards'),
      red: parseStat(home.statistics, 'Red Cards'),
      shots: parseStat(home.statistics, 'Total Shots'),
      shotsOnTarget: parseStat(home.statistics, 'Shots on Goal'),
      possession: parseStat(home.statistics, 'Ball Possession'),
    },
    away: {
      corners: parseStat(away.statistics, 'Corner Kicks'),
      yellow: parseStat(away.statistics, 'Yellow Cards'),
      red: parseStat(away.statistics, 'Red Cards'),
      shots: parseStat(away.statistics, 'Total Shots'),
      shotsOnTarget: parseStat(away.statistics, 'Shots on Goal'),
      possession: parseStat(away.statistics, 'Ball Possession'),
    }
  };
}

async function fetchFixtureMeta(apiKey: string, fixtureId: number) {
  const data = await apiGet(apiKey, `/fixtures?id=${fixtureId}`);
  return data?.response?.[0] || null;
}

// Busca lesões/suspensões de uma fixture
async function fetchFixtureInjuries(
  apiKey: string,
  fixtureId: number,
  homeId: number,
  awayId: number,
) {
  const data = await apiGet(apiKey, `/injuries?fixture=${fixtureId}`);
  const items: any[] = data?.response || [];
  const home: { injuries: string[]; suspensions: string[] } = { injuries: [], suspensions: [] };
  const away: { injuries: string[]; suspensions: string[] } = { injuries: [], suspensions: [] };
  for (const it of items) {
    const teamId = it?.team?.id;
    const playerName = it?.player?.name || 'Jogador';
    const type = String(it?.player?.type || '').toLowerCase(); // "missing fixture" | "questionable"
    const reason = String(it?.player?.reason || '').toLowerCase();
    const bucket = teamId === homeId ? home : teamId === awayId ? away : null;
    if (!bucket) continue;
    // API-Football não diferencia explicitamente: usa reason
    const entry = `${playerName}${it?.player?.reason ? ` (${it.player.reason})` : ''}`;
    if (reason.includes('suspen') || reason.includes('card') || reason.includes('red')) {
      bucket.suspensions.push(entry);
    } else if (type.includes('missing') || type.includes('question')) {
      bucket.injuries.push(entry);
    } else {
      bucket.injuries.push(entry);
    }
  }
  return { home, away };
}

// ─────────────────────────────────────────────────────────────
// Main handler
// ─────────────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  console.log('[STATS] Iniciando...');

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const apiKey = Deno.env.get("API_FOOTBALL_KEY");

    if (!supabaseUrl || !supabaseKey || !apiKey) {
      return new Response(
        JSON.stringify({ error: "Configuração inválida" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

    let body: any = {};
    try { body = await req.json(); } catch { /* empty */ }

    const { matchId, mode = 'auto', limit = 20 } = body;

    // ─────────────────────────────────────────────────────
    // Selecionar partidas a processar
    // mode: 'finished' = só finalizadas sem stats reais (escanteios/cartões)
    //       'upcoming' = próximas partidas (H2H/forma)
    //       'auto'     = ambos
    //       específico: matchId
    // ─────────────────────────────────────────────────────
    let matches: any[] = [];

    if (matchId) {
      const { data } = await supabase
        .from('matches')
        .select('id, fixture_id, home_team, away_team, league, status, match_date, corners_home, yellow_cards_home')
        .eq('id', matchId);
      matches = data || [];
    } else {
      if (mode === 'finished' || mode === 'auto') {
        const { data: finished } = await supabase
          .from('matches')
          .select('id, fixture_id, home_team, away_team, league, status, match_date, corners_home, yellow_cards_home')
          .in('status', ['finished', 'FT', 'AET', 'PEN'])
          .or('corners_home.is.null,corners_home.eq.0')
          .order('match_date', { ascending: false })
          .limit(limit);
        matches.push(...(finished || []));
      }
      if (mode === 'upcoming' || mode === 'auto') {
        const { data: upcoming } = await supabase
          .from('matches')
          .select('id, fixture_id, home_team, away_team, league, status, match_date, corners_home, yellow_cards_home')
          .in('status', ['upcoming', 'live', '1H', '2H', 'HT'])
          .order('match_date', { ascending: true })
          .limit(Math.max(5, Math.floor(limit / 2)));
        matches.push(...(upcoming || []));
      }
    }

    if (matches.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "Nenhuma partida", updated: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[STATS] Processando ${matches.length} partidas (mode=${mode})...`);

    let realStatsUpdated = 0;
    let h2hUpdated = 0;
    let errors = 0;
    const isFinished = (s: string) => ['finished', 'FT', 'AET', 'PEN'].includes(s);

    for (const match of matches) {
      if (!match.fixture_id) continue;

      try {
        // ── PARTIDA FINALIZADA: buscar stats reais e gravar em matches ──
        if (isFinished(match.status)) {
          const realStats = await fetchFixtureRealStats(apiKey, match.fixture_id);
          if (realStats) {
            const upd: any = {
              corners_home: realStats.home.corners,
              corners_away: realStats.away.corners,
              yellow_cards_home: realStats.home.yellow,
              yellow_cards_away: realStats.away.yellow,
              red_cards_home: realStats.home.red,
              red_cards_away: realStats.away.red,
              shots_home: realStats.home.shots,
              shots_away: realStats.away.shots,
              shots_on_target_home: realStats.home.shotsOnTarget,
              shots_on_target_away: realStats.away.shotsOnTarget,
              possession_home: realStats.home.possession,
              possession_away: realStats.away.possession,
            };
            const { error: updErr } = await supabase
              .from('matches')
              .update(upd)
              .eq('id', match.id);

            if (updErr) {
              console.error(`[STATS] Erro update matches ${match.id}:`, updErr.message);
              errors++;
            } else {
              realStatsUpdated++;
              console.log(`[STATS] ✓ Real stats: ${match.home_team} vs ${match.away_team} | corners=${realStats.home.corners}-${realStats.away.corners} | cards=${realStats.home.yellow + realStats.home.red}-${realStats.away.yellow + realStats.away.red}`);
            }
          }
          await new Promise(r => setTimeout(r, 250));
          continue;
        }

        // ── PARTIDA FUTURA/AO VIVO: H2H + forma → match_statistics ──
        const meta = await fetchFixtureMeta(apiKey, match.fixture_id);
        if (!meta) continue;

        const homeId = meta.teams?.home?.id;
        const awayId = meta.teams?.away?.id;
        const leagueId = meta.league?.id;
        const season = meta.league?.season || new Date().getFullYear();

        let h2h = null;
        let homeStats = null;
        let awayStats = null;
        let injuries: { home: { injuries: string[]; suspensions: string[] }; away: { injuries: string[]; suspensions: string[] } } | null = null;

        if (homeId && awayId) {
          h2h = await fetchH2H(apiKey, homeId, awayId);
          await new Promise(r => setTimeout(r, 200));
        }
        if (homeId && leagueId) {
          homeStats = await fetchTeamStats(apiKey, homeId, leagueId, season);
          await new Promise(r => setTimeout(r, 200));
        }
        if (awayId && leagueId) {
          awayStats = await fetchTeamStats(apiKey, awayId, leagueId, season);
          await new Promise(r => setTimeout(r, 200));
        }
        if (homeId && awayId) {
          try {
            injuries = await fetchFixtureInjuries(apiKey, match.fixture_id, homeId, awayId);
          } catch (e) {
            console.error(`[STATS] injuries fail ${match.fixture_id}:`, e);
          }
          await new Promise(r => setTimeout(r, 200));
        }

        const statsData = {
          match_id: match.id,
          home_wins: h2h?.homeWins || 0,
          away_wins: h2h?.awayWins || 0,
          draws: h2h?.draws || 0,
          home_goals_scored_avg: homeStats?.goalsScoredAvg ?? 1.2,
          home_goals_conceded_avg: homeStats?.goalsConcededAvg ?? 1.0,
          away_goals_scored_avg: awayStats?.goalsScoredAvg ?? 1.0,
          away_goals_conceded_avg: awayStats?.goalsConcededAvg ?? 1.2,
          home_recent_form: homeStats?.form || 'XXXXX',
          away_recent_form: awayStats?.form || 'XXXXX',
          home_injuries: injuries?.home.injuries ?? [],
          away_injuries: injuries?.away.injuries ?? [],
          home_suspensions: injuries?.home.suspensions ?? [],
          away_suspensions: injuries?.away.suspensions ?? [],
          updated_at: new Date().toISOString(),
        };

        const { error: upErr } = await supabase
          .from('match_statistics')
          .upsert(statsData, { onConflict: 'match_id' });

        if (upErr) {
          console.error(`[STATS] upsert match_statistics ${match.id}:`, upErr.message);
          errors++;
        } else {
          h2hUpdated++;
        }
      } catch (e) {
        console.error(`[STATS] Erro ${match.id}:`, e);
        errors++;
      }
    }

    console.log(`[STATS] ✅ Real stats: ${realStatsUpdated} | H2H: ${h2hUpdated} | erros: ${errors}`);

    return new Response(
      JSON.stringify({
        success: true,
        processed: matches.length,
        realStatsUpdated,
        h2hUpdated,
        errors
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[STATS] Fatal:', msg);
    return new Response(
      JSON.stringify({ error: msg }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
