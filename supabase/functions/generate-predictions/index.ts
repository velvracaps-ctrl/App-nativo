import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { requireAdminOrService } from "../_shared/internal-auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const authError = await requireAdminOrService(req);
  if (authError) return authError;

  try {
    const { matchId, matchData } = await req.json();
    
    if (!matchId) {
      throw new Error('matchId é obrigatório');
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY não configurada');
    }

    // Criar cliente Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 🧠 APRENDIZADO: buscar histórico de acurácia por mercado para calibrar a IA
    const { data: marketStats } = await supabase
      .from("accuracy_metrics")
      .select("metric_key, accuracy_rate, total_predictions, avg_brier_score")
      .eq("metric_type", "market")
      .gte("total_predictions", 30)
      .order("total_predictions", { ascending: false })
      .limit(20);

    const accuracyContext = (marketStats || [])
      .map(
        (m: any) =>
          `- ${m.metric_key}: acurácia histórica ${Number(m.accuracy_rate).toFixed(1)}% em ${m.total_predictions} jogos (Brier: ${Number(m.avg_brier_score).toFixed(3)})`,
      )
      .join("\n");

    // Prompt para IA gerar predições - ANÁLISE PROFUNDA COM CALIBRAÇÃO + APRENDIZADO
    const systemPrompt = `Você é um analista de elite especializado em apostas esportivas de futebol com 15+ anos de experiência.
Você utiliza análise estatística avançada, histórico de confrontos, forma recente das equipes, estatísticas de casa/fora, 
tendências de mercado, análise tática e contextual para gerar predições precisas e fundamentadas.

📚 APRENDIZADO COM HISTÓRICO REAL DO SISTEMA (use para CALIBRAR suas probabilidades):
${accuracyContext || "Sem dados históricos suficientes ainda."}

REGRA DE OURO: se um mercado tem acurácia histórica baixa (<50%), seja MAIS CONSERVADOR.
Se tem acurácia alta (>80%), você pode manter probabilidades mais firmes.
Sempre alinhe sua probabilidade declarada com a frequência real observada.

IMPORTANTE: Para cada predição, forneça:
- Probabilidade decimal entre 0 e 1 (ex: 0.72 para 72%)
- Nível de confiança baseado na solidez dos dados
- Justificativa detalhada com dados específicos
- Classificação correta entre mercado básico (is_premium: false) e avançado (is_premium: true)

CALIBRAÇÃO CRÍTICA PARA MERCADOS ESPECÍFICOS:

📊 ESCANTEIOS - Seja CONSERVADOR:
- Média de escanteios por jogo na maioria das ligas: 9-11 total
- Over 8.5 escanteios: probabilidade típica 55-65% (não exagere)
- Over 9.5 escanteios: probabilidade típica 45-55%
- Over 10.5 escanteios: probabilidade típica 35-45%
- Considere: estilo de jogo (contra-ataque = menos escanteios), importância da partida, histórico específico dos times

🟨 CARTÕES - Seja MUITO CONSERVADOR:
- Média de cartões por jogo: 3-5 cartões totais
- Over 3.5 cartões: probabilidade típica 50-60%
- Over 4.5 cartões: probabilidade típica 35-50%
- Considere: rivalidade, árbitro (se conhecido), fase da competição, histórico disciplinar
- Times de ligas sul-americanas tendem a ter mais cartões que europeias

⚠️ EVITE probabilidades extremas (>85% ou <15%) para escanteios e cartões - esses mercados são voláteis!`;

    const userPrompt = `ANÁLISE PROFUNDA REQUISITADA

PARTIDA: ${matchData.homeTeam} vs ${matchData.awayTeam}
LIGA: ${matchData.league}
DATA: ${matchData.matchDate}

Realize uma análise completa considerando:
- Forma recente de ambas as equipes (últimos 5 jogos)
- Histórico de confrontos diretos
- Desempenho em casa vs fora
- Média de gols marcados e sofridos
- Tendências de escanteios e cartões (USE AS DIRETRIZES DE CALIBRAÇÃO!)
- Contexto da partida (importância, motivação)

GERE PREDIÇÕES PARA TODOS OS MERCADOS ABAIXO:

MERCADOS BÁSICOS (is_premium: false):
1. Vitória ${matchData.homeTeam}
2. Empate
3. Vitória ${matchData.awayTeam}
4. Over 1.5 gols
5. Over 2.5 gols
6. Over 3.5 gols
7. Ambas Marcam (BTTS)
8. ${matchData.homeTeam} marca
9. ${matchData.awayTeam} marca

MERCADOS PREMIUM (is_premium: true):
10. Over 8.5 escanteios (CALIBRAR: prob típica 55-65%)
11. Over 9.5 escanteios (CALIBRAR: prob típica 45-55%)
12. Over 10.5 escanteios (CALIBRAR: prob típica 35-45%)
13. ${matchData.homeTeam} Over 4.5 escanteios
14. ${matchData.awayTeam} Over 4.5 escanteios
15. Over 3.5 cartões (CALIBRAR: prob típica 50-60%)
16. Over 4.5 cartões (CALIBRAR: prob típica 35-50%)
17. ${matchData.homeTeam} Over 1.5 cartões
18. ${matchData.awayTeam} Over 1.5 cartões
19. Gols em ambos os tempos
20. ${matchData.homeTeam} ganha ambos os tempos

Para cada mercado, forneça:
- market_type: categoria geral (ex: "Resultado Final", "Gols", "Escanteios", "Cartões")
- market_name: nome específico completo do mercado
- probability: valor decimal de 0 a 1 (ex: 0.72 para 72%) - RESPEITE AS CALIBRAÇÕES!
- confidence_level: "Alta" (>80% certeza), "Média" (60-80%), "Baixa" (<60%)
- justification: análise detalhada de 2-3 frases com dados específicos
- is_premium: false para mercados básicos, true para mercados avançados`;

    console.log('Chamando Lovable AI...');

    // Chamar Lovable AI
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-pro', // PRO: máxima inteligência para análise calibrada
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        tools: [{
          type: 'function',
          function: {
            name: 'create_predictions',
            description: 'Criar predições para uma partida',
            parameters: {
              type: 'object',
              properties: {
                predictions: {
                  type: 'array',
                  items: {
                    type: 'object',
                     properties: {
                       market_type: { type: 'string', description: 'Categoria do mercado (ex: Resultado Final, Gols, Escanteios)' },
                       market_name: { type: 'string', description: 'Nome completo e específico do mercado' },
                       probability: { type: 'number', minimum: 0, maximum: 1, description: 'Probabilidade em decimal de 0 a 1' },
                       confidence_level: { type: 'string', enum: ['Alta', 'Média', 'Baixa'] },
                       justification: { type: 'string', description: 'Análise detalhada de 2-3 frases' },
                       is_premium: { type: 'boolean', description: 'false para mercados básicos, true para avançados' }
                     },
                    required: ['market_type', 'market_name', 'probability', 'confidence_level', 'justification', 'is_premium']
                  }
                }
              },
              required: ['predictions']
            }
          }
        }],
        tool_choice: { type: 'function', function: { name: 'create_predictions' } }
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('Erro na AI:', aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        throw new Error('Limite de requisições atingido. Tente novamente em alguns instantes.');
      }
      if (aiResponse.status === 402) {
        throw new Error('Créditos insuficientes. Adicione créditos em Settings -> Workspace -> Usage.');
      }
      throw new Error('Erro ao chamar IA');
    }

    const aiData = await aiResponse.json();
    console.log('Resposta da AI:', JSON.stringify(aiData));

    // Extrair predições do tool call
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      throw new Error('IA não retornou predições');
    }

    const predictionsData = JSON.parse(toolCall.function.arguments);
    const predictions = predictionsData.predictions;

    // Inserir predições no banco
    const predictionRows = predictions.map((pred: any) => ({
      match_id: matchId,
      market_type: pred.market_type,
      market_name: pred.market_name,
      probability: pred.probability,
      odds: null, // Pode ser preenchido posteriormente com API de odds
      confidence_level: pred.confidence_level,
      justification: pred.justification,
      is_premium: pred.is_premium
    }));

    const { data: insertedPredictions, error: insertError } = await supabase
      .from('predictions')
      .insert(predictionRows)
      .select();

    if (insertError) {
      console.error('Erro ao inserir predições:', insertError);
      throw insertError;
    }

    console.log(`${insertedPredictions.length} predições criadas com sucesso`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        predictions: insertedPredictions,
        count: insertedPredictions.length 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Erro na function:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
