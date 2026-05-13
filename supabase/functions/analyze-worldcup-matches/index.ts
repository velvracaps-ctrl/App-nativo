import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WorldCupMatch {
  id: string;
  home_team_id: string | null;
  away_team_id: string | null;
  match_date: string;
  status: string;
  stage: string;
  group_letter: string | null;
  home_team?: { name: string; code: string; flag_emoji: string; fifa_ranking: number | null };
  away_team?: { name: string; code: string; flag_emoji: string; fifa_ranking: number | null };
}

interface AIPrediction {
  home_win_probability: number;
  draw_probability: number;
  away_win_probability: number;
  over_15_probability: number;
  over_25_probability: number;
  under_25_probability: number;
  btts_yes_probability: number;
  btts_no_probability: number;
  recommended_bet: string;
  recommended_bet_probability: number;
  recommended_bet_odds: number;
  confidence_level: 'low' | 'medium' | 'high' | 'very_high';
  analysis_summary: string;
  key_factors: string[];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !LOVABLE_API_KEY) {
      throw new Error('Configuração incompleta');
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Buscar jogos que ainda não têm predição AI
    const { data: matches, error: matchError } = await supabase
      .from('worldcup_matches')
      .select(`
        id,
        home_team_id,
        away_team_id,
        match_date,
        status,
        stage,
        group_letter,
        home_team:home_team_id(name, code, flag_emoji, fifa_ranking),
        away_team:away_team_id(name, code, flag_emoji, fifa_ranking)
      `)
      .in('status', ['scheduled', 'live'])
      .order('match_date', { ascending: true })
      .limit(10);

    if (matchError) {
      throw matchError;
    }

    if (!matches || matches.length === 0) {
      return new Response(
        JSON.stringify({ message: 'Nenhum jogo pendente para análise' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar quais já têm predição
    const matchIds = matches.map(m => m.id);
    const { data: existingPreds } = await supabase
      .from('worldcup_ai_predictions')
      .select('match_id')
      .in('match_id', matchIds);

    const existingMatchIds = new Set(existingPreds?.map(p => p.match_id) || []);
    const matchesToAnalyze = matches.filter(m => !existingMatchIds.has(m.id));

    if (matchesToAnalyze.length === 0) {
      return new Response(
        JSON.stringify({ message: 'Todos os jogos já foram analisados' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[WORLDCUP-ANALYZE] Analisando ${matchesToAnalyze.length} jogos...`);

    const predictions: any[] = [];

    for (const match of matchesToAnalyze) {
      try {
        const homeTeam = match.home_team as any;
        const awayTeam = match.away_team as any;

        if (!homeTeam || !awayTeam) {
          console.log(`[WORLDCUP-ANALYZE] Jogo ${match.id} sem times definidos, pulando...`);
          continue;
        }

        const prompt = `Você é um analista especialista em Copa do Mundo FIFA 2026. Analise a partida e forneça predições precisas.

PARTIDA: ${homeTeam.name} ${homeTeam.flag_emoji} vs ${awayTeam.flag_emoji} ${awayTeam.name}
FASE: ${match.stage}${match.group_letter ? ` - Grupo ${match.group_letter}` : ''}
DATA: ${new Date(match.match_date).toLocaleDateString('pt-BR')}

CONTEXTO:
- ${homeTeam.name} FIFA Ranking: #${homeTeam.fifa_ranking || 'N/A'}
- ${awayTeam.name} FIFA Ranking: #${awayTeam.fifa_ranking || 'N/A'}

Considere:
1. Histórico em Copas do Mundo
2. Ranking FIFA e força relativa
3. Fase do torneio (grupos tendem a ter mais empates)
4. Estilo de jogo de cada seleção
5. Fator casa para seleções da América (EUA, México, Canadá)

RETORNE EXATAMENTE neste formato JSON (sem markdown):
{
  "home_win_probability": 0.XX,
  "draw_probability": 0.XX,
  "away_win_probability": 0.XX,
  "over_15_probability": 0.XX,
  "over_25_probability": 0.XX,
  "under_25_probability": 0.XX,
  "btts_yes_probability": 0.XX,
  "btts_no_probability": 0.XX,
  "recommended_bet": "Nome do melhor mercado",
  "recommended_bet_probability": 0.XX,
  "recommended_bet_odds": X.XX,
  "confidence_level": "low|medium|high|very_high",
  "analysis_summary": "Resumo em 2-3 frases",
  "key_factors": ["fator1", "fator2", "fator3"]
}

Probabilidades devem somar 1.0 para 1X2. Seja realista e calibrado.`;

        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [
              { role: 'system', content: 'Você é um analista de futebol especializado em Copa do Mundo. Responda APENAS com JSON válido.' },
              { role: 'user', content: prompt }
            ],
            temperature: 0.3,
          }),
        });

        if (!aiResponse.ok) {
          if (aiResponse.status === 429) {
            console.log('[WORLDCUP-ANALYZE] Rate limit atingido, parando...');
            break;
          }
          if (aiResponse.status === 402) {
            console.log('[WORLDCUP-ANALYZE] Créditos insuficientes');
            break;
          }
          throw new Error(`AI Error: ${aiResponse.status}`);
        }

        const aiData = await aiResponse.json();
        const content = aiData.choices?.[0]?.message?.content || '';
        
        // Extrair JSON da resposta
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          console.error(`[WORLDCUP-ANALYZE] JSON não encontrado para ${match.id}`);
          continue;
        }

        const prediction: AIPrediction = JSON.parse(jsonMatch[0]);

        // Validar e normalizar probabilidades
        const total1x2 = prediction.home_win_probability + prediction.draw_probability + prediction.away_win_probability;
        if (Math.abs(total1x2 - 1) > 0.05) {
          // Normalizar
          prediction.home_win_probability /= total1x2;
          prediction.draw_probability /= total1x2;
          prediction.away_win_probability /= total1x2;
        }

        // Inserir predição
        const { error: insertError } = await supabase
          .from('worldcup_ai_predictions')
          .upsert({
            match_id: match.id,
            home_win_probability: Math.min(0.95, Math.max(0.05, prediction.home_win_probability)),
            draw_probability: Math.min(0.95, Math.max(0.05, prediction.draw_probability)),
            away_win_probability: Math.min(0.95, Math.max(0.05, prediction.away_win_probability)),
            over_15_probability: Math.min(0.95, Math.max(0.05, prediction.over_15_probability || 0.7)),
            over_25_probability: Math.min(0.95, Math.max(0.05, prediction.over_25_probability || 0.45)),
            under_25_probability: Math.min(0.95, Math.max(0.05, prediction.under_25_probability || 0.55)),
            btts_yes_probability: Math.min(0.95, Math.max(0.05, prediction.btts_yes_probability || 0.45)),
            btts_no_probability: Math.min(0.95, Math.max(0.05, prediction.btts_no_probability || 0.55)),
            recommended_bet: prediction.recommended_bet || 'Vitória Casa',
            recommended_bet_probability: Math.min(0.95, Math.max(0.05, prediction.recommended_bet_probability || 0.6)),
            recommended_bet_odds: prediction.recommended_bet_odds || 1.85,
            confidence_level: prediction.confidence_level || 'medium',
            analysis_summary: prediction.analysis_summary || 'Análise gerada automaticamente.',
            key_factors: prediction.key_factors || ['Ranking FIFA', 'Histórico Copa'],
          }, { onConflict: 'match_id' });

        if (insertError) {
          console.error(`[WORLDCUP-ANALYZE] Erro ao inserir: ${insertError.message}`);
        } else {
          predictions.push({
            match_id: match.id,
            teams: `${homeTeam.name} vs ${awayTeam.name}`,
            recommended: prediction.recommended_bet,
          });
          console.log(`[WORLDCUP-ANALYZE] ✅ ${homeTeam.name} vs ${awayTeam.name}`);
        }

        // Delay para evitar rate limit
        await new Promise(r => setTimeout(r, 500));

      } catch (matchError) {
        console.error(`[WORLDCUP-ANALYZE] Erro no jogo ${match.id}:`, matchError);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        analyzed: predictions.length,
        predictions 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[WORLDCUP-ANALYZE] Erro:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
