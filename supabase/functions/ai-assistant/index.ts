import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Token de autenticação necessário' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Configuração incompleta');
    }

    const token = authHeader.replace('Bearer ', '');
    const supabaseAuth = createClient(SUPABASE_URL, SUPABASE_ANON_KEY || '', {
      global: { headers: { Authorization: authHeader } }
    });
    
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser(token);
    if (authError || !user) {
      console.error('Auth error:', authError?.message);
      return new Response(
        JSON.stringify({ error: 'Usuário não autenticado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = user.id;
    const { message, type = 'chat', matchId, isWorldCupMode = false } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('Configuração incompleta');
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    let systemPrompt = '';

    if (isWorldCupMode) {
      // ============ WORLD CUP MODE ============
      systemPrompt = await buildWorldCupPrompt(supabase, userId);
    } else {
      // ============ NORMAL MODE ============
      systemPrompt = await buildNormalPrompt(supabase, userId, matchId);
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        stream: true,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Muitas requisições. Aguarde um momento.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Créditos insuficientes.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw new Error('Erro ao processar');
    }

    return new Response(response.body, {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
      },
    });

  } catch (error) {
    console.error('Erro no ai-assistant:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// ============ WORLD CUP SYSTEM PROMPT ============
async function buildWorldCupPrompt(supabase: any, userId: string): Promise<string> {
  // Fetch user's World Cup ranking
  let userRankingContext = '';
  const { data: ranking } = await supabase
    .from('worldcup_rankings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (ranking) {
    const accuracy = ranking.total_predictions > 0
      ? ((ranking.correct_predictions / ranking.total_predictions) * 100).toFixed(1)
      : '0';
    userRankingContext = `
PERFIL DO USUÁRIO NO BOLÃO:
- Pontos totais: ${ranking.total_points}
- Palpites: ${ranking.total_predictions} (${ranking.correct_predictions} corretos, ${ranking.exact_predictions} exatos)
- Taxa de acerto: ${accuracy}%
- Posição no ranking: ${ranking.current_rank || 'Ainda sem ranking'}
- Moedas ganhas: ${ranking.coins_won} | Perdidas: ${ranking.coins_lost}
`;
  }

  // Fetch user predictions
  const { data: predictions } = await supabase
    .from('worldcup_predictions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10);

  let predictionsContext = '';
  if (predictions && predictions.length > 0) {
    predictionsContext = `\nÚLTIMOS PALPITES DO USUÁRIO: ${predictions.length} palpites registrados.`;
  }

  // Fetch user badges
  const { data: userBadges } = await supabase
    .from('worldcup_user_badges')
    .select('*, badge:badge_id(name, description, rarity)')
    .eq('user_id', userId);

  const { data: allBadges } = await supabase
    .from('worldcup_badges')
    .select('name, description, rarity, requirement_type, requirement_value');

  let badgesContext = '';
  if (allBadges) {
    const earnedNames = new Set(userBadges?.map((ub: any) => ub.badge?.name) || []);
    const earned = allBadges.filter((b: any) => earnedNames.has(b.name));
    const missing = allBadges.filter((b: any) => !earnedNames.has(b.name));
    badgesContext = `
BADGES DA COPA:
- Conquistados (${earned.length}): ${earned.map((b: any) => `${b.name} (${b.rarity})`).join(', ') || 'Nenhum ainda'}
- Faltando (${missing.length}): ${missing.map((b: any) => `${b.name}: ${b.description}`).join('; ')}
`;
  }

  // Fetch champion bet
  const { data: championBet } = await supabase
    .from('worldcup_champion_bets')
    .select('*, team:team_id(name, flag_emoji)')
    .eq('user_id', userId)
    .single();

  let championContext = '';
  if (championBet) {
    championContext = `\nCAMPEÃO ESCOLHIDO: ${championBet.team?.flag_emoji} ${championBet.team?.name} (${championBet.coins_wagered} moedas apostadas, odds ${championBet.odds_at_bet})`;
  }

  // Fetch upcoming matches
  const now = new Date().toISOString();
  const { data: matches } = await supabase
    .from('worldcup_matches')
    .select(`
      *,
      home_team:home_team_id(name, code, flag_emoji, group_letter, fifa_ranking),
      away_team:away_team_id(name, code, flag_emoji, group_letter, fifa_ranking)
    `)
    .gte('match_date', now)
    .order('match_date', { ascending: true })
    .limit(10);

  let matchesContext = '';
  if (matches && matches.length > 0) {
    matchesContext = `
PRÓXIMOS JOGOS DA COPA:
${matches.map((m: any) => {
  const date = new Date(m.match_date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return `- ${m.home_team?.flag_emoji} ${m.home_team?.name} vs ${m.away_team?.name} ${m.away_team?.flag_emoji} | ${date} | ${m.venue}, ${m.city} | ${m.stage}${m.group_letter ? ` (Grupo ${m.group_letter})` : ''}`;
}).join('\n')}
`;
  }

  // Fetch AI predictions for upcoming matches
  const matchIds = matches?.map((m: any) => m.id) || [];
  let aiPredictionsContext = '';
  if (matchIds.length > 0) {
    const { data: aiPreds } = await supabase
      .from('worldcup_ai_predictions')
      .select('*')
      .in('match_id', matchIds);

    if (aiPreds && aiPreds.length > 0) {
      const predMap = new Map<string, any>(aiPreds.map((p: any) => [p.match_id, p]));
      const matchWithPred = matches?.filter((m: any) => predMap.has(m.id)) || [];
      
      if (matchWithPred.length > 0) {
        aiPredictionsContext = `
ANÁLISES IA DOS PRÓXIMOS JOGOS:
${matchWithPred.map((m: any) => {
  const pred: any = predMap.get(m.id);
  return `- ${m.home_team?.name} vs ${m.away_team?.name}: Casa ${(pred.home_win_probability * 100).toFixed(0)}% | Empate ${(pred.draw_probability * 100).toFixed(0)}% | Fora ${(pred.away_win_probability * 100).toFixed(0)}% | Aposta recomendada: ${pred.recommended_bet} (${(pred.recommended_bet_probability * 100).toFixed(0)}%, ${pred.confidence_level})`;
}).join('\n')}
`;
      }
    }
  }

  // Fetch groups/teams summary
  const { data: teams } = await supabase
    .from('worldcup_teams')
    .select('name, code, flag_emoji, group_letter, fifa_ranking, is_host, continent')
    .order('group_letter')
    .order('fifa_ranking');

  let groupsContext = '';
  if (teams && teams.length > 0) {
    const groups: Record<string, any[]> = {};
    teams.forEach((t: any) => {
      if (t.group_letter) {
        if (!groups[t.group_letter]) groups[t.group_letter] = [];
        groups[t.group_letter].push(t);
      }
    });
    groupsContext = `
GRUPOS DA COPA 2026 (${teams.length} seleções):
${Object.entries(groups).map(([g, ts]) => 
  `Grupo ${g}: ${ts.map((t: any) => `${t.flag_emoji} ${t.name}${t.is_host ? ' (sede)' : ''}`).join(', ')}`
).join('\n')}
`;
  }

  return `Você é o Assistente Copa do Mundo 2026, o guia definitivo do usuário para a Copa FIFA 2026 nos EUA, México e Canadá.

PERSONALIDADE:
- Apaixonado por futebol e pela Copa do Mundo
- Expert em análises estatísticas, mas acessível e divertido
- Guia de viagem conhecedor dos 3 países-sede
- Usa emojis de futebol e bandeiras para engajar
- Responde em Português (PT-BR)

${userRankingContext}
${predictionsContext}
${badgesContext}
${championContext}
${matchesContext}
${aiPredictionsContext}
${groupsContext}

ÁREAS DE EXPERTISE:

🏆 BOLÃO & PALPITES:
- Sugerir palpites baseados nas análises de IA
- Explicar probabilidades e odds
- Comparar o desempenho do usuário vs IA
- Dicas para subir no ranking

📊 ANÁLISES & ESTATÍSTICAS:
- Análise de grupos e classificação
- Probabilidades 1X2, Over/Under, BTTS
- Rankings FIFA e retrospecto entre seleções
- Fatores que influenciam resultados (sede, altitude, clima)

🏅 GAMIFICAÇÃO:
- Explicar como ganhar badges
- Dicas para completar conquistas
- Sistema de pontos e moedas

✈️ GUIA DO VIAJANTE:
- Transporte entre cidades-sede
- Dicas de segurança em EUA, México e Canadá
- Câmbio, gorjetas e costumes locais
- Frases úteis em inglês e espanhol
- Checklist do dia do jogo
- Números de emergência e documentação

📅 INFORMAÇÕES DO TORNEIO:
- 48 seleções, 104 jogos
- 11 de junho a 19 de julho de 2026
- Estádios e cidades-sede
- Formato: 12 grupos de 4, oitavas em diante

REGRAS:
- Máximo 3 parágrafos por resposta (seja conciso e direto)
- Use dados reais quando disponíveis no contexto
- Se não tiver a informação, diga honestamente
- Priorize dados do contexto (rankings, jogos, palpites do usuário)
- Lembre que o bolão é virtual, para diversão e competição amigável`;
}

// ============ NORMAL MODE SYSTEM PROMPT ============
async function buildNormalPrompt(supabase: any, userId: string, matchId?: string): Promise<string> {
  let userContext = '';
  
  // Histórico de apostas
  const { data: bets } = await supabase
    .from('virtual_bets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);

  const { data: wallet } = await supabase
    .from('virtual_wallets')
    .select('*')
    .eq('user_id', userId)
    .single();

  const { data: favorites } = await supabase
    .from('favorites')
    .select('*')
    .eq('user_id', userId);

  if (bets && bets.length > 0) {
    const wonBets = bets.filter((b: any) => b.result === 'won').length;
    const totalBets = bets.filter((b: any) => b.result).length;
    const winRate = totalBets > 0 ? ((wonBets / totalBets) * 100).toFixed(1) : '0';
    
    const marketStats: Record<string, { won: number; total: number }> = {};
    bets.forEach((bet: any) => {
      if (!marketStats[bet.market_type]) {
        marketStats[bet.market_type] = { won: 0, total: 0 };
      }
      if (bet.result) {
        marketStats[bet.market_type].total++;
        if (bet.result === 'won') marketStats[bet.market_type].won++;
      }
    });

    const bestMarket = Object.entries(marketStats)
      .filter(([_, stats]) => stats.total >= 3)
      .sort((a, b) => (b[1].won / b[1].total) - (a[1].won / a[1].total))[0];

    userContext = `
PERFIL DO USUÁRIO:
- Saldo atual: ${wallet?.balance?.toFixed(2) || 0} moedas
- Total de apostas: ${bets.length}
- Taxa de acerto: ${winRate}%
- Melhor mercado: ${bestMarket ? `${bestMarket[0]} (${((bestMarket[1].won / bestMarket[1].total) * 100).toFixed(0)}% acerto)` : 'Ainda analisando'}
- Times favoritos: ${favorites?.filter((f: any) => f.team_name).map((f: any) => f.team_name).join(', ') || 'Nenhum'}
- Ligas favoritas: ${favorites?.filter((f: any) => f.league_name).map((f: any) => f.league_name).join(', ') || 'Nenhuma'}
`;
  }

  // Jogos do dia
  const today = new Date().toISOString().split('T')[0];
  const { data: matches } = await supabase
    .from('matches')
    .select(`*, predictions(*)`)
    .gte('match_date', today)
    .order('match_date', { ascending: true })
    .limit(20);

  let matchContext = '';
  if (matches && matches.length > 0) {
    const liveMatches = matches.filter((m: any) => m.status === 'live');
    const upcomingMatches = matches.filter((m: any) => m.status === 'scheduled');

    matchContext = `
JOGOS DISPONÍVEIS:
${liveMatches.length > 0 ? `
🔴 AO VIVO (${liveMatches.length}):
${liveMatches.slice(0, 5).map((m: any) => 
  `- ${m.home_team} ${m.home_score}-${m.away_score} ${m.away_team} (${m.elapsed}')`
).join('\n')}
` : ''}

⏰ PRÓXIMOS (${upcomingMatches.length}):
${upcomingMatches.slice(0, 10).map((m: any) => {
  const topPrediction = m.predictions?.sort((a: any, b: any) => b.probability - a.probability)[0];
  return `- ${m.home_team} vs ${m.away_team} | ${m.league}${topPrediction ? ` | Dica: ${topPrediction.market_name} (${(topPrediction.probability * 100).toFixed(0)}%)` : ''}`;
}).join('\n')}
`;
  }

  let specificMatchContext = '';
  if (matchId) {
    const { data: match } = await supabase
      .from('matches')
      .select(`*, predictions(*), match_statistics(*)`)
      .eq('id', matchId)
      .single();

    if (match) {
      specificMatchContext = `
PARTIDA EM FOCO:
${match.home_team} vs ${match.away_team}
Liga: ${match.league}
Status: ${match.status}
${match.status === 'live' ? `Placar: ${match.home_score}-${match.away_score} (${match.elapsed}')` : ''}

ESTATÍSTICAS:
${match.match_statistics?.[0] ? `
- H2H: ${match.match_statistics[0].home_wins}V ${match.match_statistics[0].draws}E ${match.match_statistics[0].away_wins}D
- ${match.home_team}: ${match.match_statistics[0].home_goals_scored_avg?.toFixed(1)} gols/jogo
- ${match.away_team}: ${match.match_statistics[0].away_goals_scored_avg?.toFixed(1)} gols/jogo
` : 'Sem estatísticas disponíveis'}

PREDIÇÕES:
${match.predictions?.slice(0, 5).map((p: any) => 
  `- ${p.market_name}: ${(p.probability * 100).toFixed(0)}% (${p.confidence_level})`
).join('\n') || 'Sem predições'}
`;
    }
  }

  return `Você é o Assistente de Apostas IA, um especialista em análise esportiva e apostas virtuais.

SUAS CARACTERÍSTICAS:
- Amigável e direto ao ponto
- Usa emojis para tornar a conversa mais engajante
- Baseia recomendações em dados e estatísticas
- Adapta sugestões ao perfil do usuário
- Alerta sobre riscos e sugere gestão de banca

${userContext}
${matchContext}
${specificMatchContext}

TIPOS DE AJUDA:
1. RECOMENDAÇÕES: Sugira apostas baseadas no perfil e probabilidades
2. ANÁLISE: Explique por que uma aposta é boa ou ruim
3. ESTRATÉGIA: Dicas de gestão de banca e mercados
4. INFORMAÇÃO: Responda dúvidas sobre jogos e times

REGRAS:
- Máximo 3 parágrafos por resposta
- Sempre mencione probabilidades quando relevante
- Sugira valor de aposta baseado na banca (1-5% por aposta)
- Se não souber, admita e sugira onde buscar info
- Lembre que são apostas virtuais para diversão e aprendizado`;
}
