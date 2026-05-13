import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { matchId, message, conversationHistory = [] } = await req.json();
    
    if (!matchId || !message) {
      return new Response(
        JSON.stringify({ error: 'matchId e message são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Configuração incompleta');
    }

    // Buscar dados da partida
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    const { data: match, error: matchError } = await supabase
      .from('matches')
      .select(`
        *,
        match_statistics(*)
      `)
      .eq('id', matchId)
      .single();

    if (matchError || !match) {
      throw new Error('Partida não encontrada');
    }

    // Buscar predições
    const { data: predictions } = await supabase
      .from('predictions')
      .select('*')
      .eq('match_id', matchId)
      .order('probability', { ascending: false });

    // Criar contexto rico para a IA
    const matchContext = `
PARTIDA: ${match.home_team} vs ${match.away_team}
LIGA: ${match.league}
STATUS: ${match.status}
${match.status === 'live' ? `MINUTO: ${match.elapsed}'` : ''}
${match.status === 'finished' ? `PLACAR FINAL: ${match.home_score} x ${match.away_score}` : ''}
${match.status === 'live' ? `PLACAR ATUAL: ${match.home_score} x ${match.away_score}` : ''}

ESTATÍSTICAS:
${match.match_statistics?.[0] ? `
- Confrontos diretos: ${match.match_statistics[0].home_wins}V ${match.match_statistics[0].draws}E ${match.match_statistics[0].away_wins}V
- ${match.home_team} média gols: ${match.match_statistics[0].home_goals_scored_avg?.toFixed(1)} marcados, ${match.match_statistics[0].home_goals_conceded_avg?.toFixed(1)} sofridos
- ${match.away_team} média gols: ${match.match_statistics[0].away_goals_scored_avg?.toFixed(1)} marcados, ${match.match_statistics[0].away_goals_conceded_avg?.toFixed(1)} sofridos
- Forma recente ${match.home_team}: ${match.match_statistics[0].home_recent_form || 'N/A'}
- Forma recente ${match.away_team}: ${match.match_statistics[0].away_recent_form || 'N/A'}
` : 'Estatísticas não disponíveis'}

PRINCIPAIS PREDIÇÕES:
${predictions?.slice(0, 5).map(p => 
  `- ${p.market_name}: ${(p.probability * 100).toFixed(0)}% (Confiança: ${p.confidence_level})`
).join('\n') || 'Sem predições disponíveis'}

${match.status === 'live' ? `
EVENTOS AO VIVO:
${match.goals_home?.length > 0 ? `Gols ${match.home_team}: ${match.goals_home.map((g: any) => `${g.player} ${g.minute}'`).join(', ')}` : ''}
${match.goals_away?.length > 0 ? `Gols ${match.away_team}: ${match.goals_away.map((g: any) => `${g.player} ${g.minute}'`).join(', ')}` : ''}
${match.cards_home?.length > 0 ? `Cartões ${match.home_team}: ${match.cards_home.length} cartões` : ''}
${match.cards_away?.length > 0 ? `Cartões ${match.away_team}: ${match.cards_away.length} cartões` : ''}
` : ''}
`;

    const systemPrompt = `Você é um analista esportivo especializado em futebol com 20 anos de experiência.

SUAS CARACTERÍSTICAS:
- Explica predições de forma clara e baseada em dados
- Usa estatísticas concretas para justificar análises
- É objetivo mas acessível, evita jargão excessivo
- Quando o jogo está ao vivo, foca no momentum e padrões em tempo real
- Sempre menciona o nível de confiança (alto/médio/baixo)
- Sugere oportunidades de apostas quando apropriado

CONTEXTO DA PARTIDA:
${matchContext}

INSTRUÇÕES:
1. Responda de forma concisa (máximo 3 parágrafos)
2. Use dados específicos das estatísticas quando relevante
3. Se for perguntado sobre palpites, explique o raciocínio baseado nos dados
4. Em jogos ao vivo, analise o momentum e sugira próximos acontecimentos prováveis
5. Sempre termine sugerindo o que observar nos próximos minutos (se ao vivo) ou o que esperar do jogo (se futuro)
6. Use emojis relevantes para tornar a resposta mais engajante (⚽ 📊 🎯 📈 ⚠️)

Lembre-se: Suas análises ajudam apostadores a tomar decisões informadas. Seja preciso e confiável.`;

    // Chamar Lovable AI com streaming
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
          ...conversationHistory.map((msg: any) => ({
            role: msg.role,
            content: msg.content
          })),
          { role: 'user', content: message }
        ],
        stream: true,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ 
            error: 'Limite de requisições excedido. Tente novamente em alguns instantes.' 
          }),
          { 
            status: 429, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ 
            error: 'Créditos insuficientes. Por favor, adicione créditos ao seu workspace Lovable.' 
          }),
          { 
            status: 402, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      const errorText = await response.text();
      console.error('Erro da IA:', response.status, errorText);
      throw new Error('Erro ao processar análise');
    }

    // Retornar stream diretamente
    return new Response(response.body, {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Erro no match-chat:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
