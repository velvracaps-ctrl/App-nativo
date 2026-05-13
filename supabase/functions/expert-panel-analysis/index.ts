import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ═══════════════════════════════════════════════════════════════
// 🧠 PAINEL DE ESPECIALISTAS (Multi-IA)
// 4 agentes — Estatística / Contexto / Mercado / Risco —
// debatem entre si e produzem um consenso ponderado.
// ═══════════════════════════════════════════════════════════════

// Pesos dos especialistas (alinhados com a arquitetura profissional)
const WEIGHTS = {
  stats: 0.40,
  context: 0.25,
  market: 0.20,
  risk: 0.15, // o risco é tratado como redutor (não soma direta)
};

// Mapas auxiliares
const CONFIDENCE_MAP: Record<string, number> = { Alta: 1, Média: 0.65, Baixa: 0.35 };
const RISK_MAP: Record<string, number> = { baixo: 0.0, médio: -0.04, alto: -0.10 };

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Calcula o consenso ponderado a partir das 4 análises após o debate.
 * - Estatística / Contexto / Mercado contribuem com média ponderada da probabilidade.
 * - Risco entra como ajuste negativo proporcional.
 * - Confiança média dos especialistas atua como modulador suave.
 */
function buildConsensus(panel: any) {
  const stats = panel?.stats;
  const context = panel?.context;
  const market = panel?.market;
  const risk = panel?.risk;

  if (!stats || !context || !market || !risk) {
    return null;
  }

  // Média ponderada das 3 IAs analíticas
  const weightedProb =
    Number(stats.probability) * WEIGHTS.stats +
    Number(context.probability) * WEIGHTS.context +
    Number(market.probability) * WEIGHTS.market;

  // A IA de Risco "puxa" a probabilidade conforme a leitura dela
  // (probabilidade dela representa "chance de a tese segurar")
  const riskProb = Number(risk.probability);
  const riskAdjustment = (riskProb - 0.5) * 2 * WEIGHTS.risk; // -W..+W
  const riskPenaltyByLevel = RISK_MAP[risk.risk_level] ?? -0.04;

  // Confiança média (modulador leve)
  const avgConfidence =
    ((CONFIDENCE_MAP[stats.confidence_level] ?? 0.5) +
      (CONFIDENCE_MAP[context.confidence_level] ?? 0.5) +
      (CONFIDENCE_MAP[market.confidence_level] ?? 0.5)) /
    3;
  const confidenceModulator = (avgConfidence - 0.5) * 0.04; // -2%..+2%

  let final = weightedProb + riskAdjustment + riskPenaltyByLevel + confidenceModulator;
  final = clamp(final, 0.10, 0.88);

  // Dispersão entre as IAs analíticas — alta dispersão = baixa confiança no consenso
  const probs = [stats.probability, context.probability, market.probability].map(Number);
  const mean = probs.reduce((a, b) => a + b, 0) / probs.length;
  const variance = probs.reduce((acc, p) => acc + (p - mean) ** 2, 0) / probs.length;
  const stdDev = Math.sqrt(variance);
  const dispersion = Math.round(stdDev * 10000) / 10000;

  // Classificação do consenso
  let consensusConfidence: "alta" | "média" | "baixa";
  if (avgConfidence >= 0.8 && dispersion < 0.06) consensusConfidence = "alta";
  else if (avgConfidence >= 0.55 && dispersion < 0.12) consensusConfidence = "média";
  else consensusConfidence = "baixa";

  let consensusRisk: "baixo" | "médio" | "alto";
  if (final >= 0.7 && risk.risk_level === "baixo") consensusRisk = "baixo";
  else if (final >= 0.55 && risk.risk_level !== "alto") consensusRisk = "médio";
  else consensusRisk = "alto";

  // Mercado mais votado entre os 4
  const marketVotes: Record<string, number> = {};
  for (const a of [stats, context, market, risk]) {
    if (a?.best_market) marketVotes[a.best_market] = (marketVotes[a.best_market] || 0) + 1;
  }
  const bestMarket =
    Object.entries(marketVotes).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    stats.best_market;

  // Decisão final do gestor de risco do painel
  let decision: "entrar" | "entrar_com_odd_maior" | "evitar" | "aguardar_ao_vivo";
  if (consensusConfidence === "baixa" || dispersion >= 0.15) decision = "aguardar_ao_vivo";
  else if (final >= 0.65 && consensusRisk === "baixo") decision = "entrar";
  else if (final >= 0.58 && consensusRisk !== "alto") decision = "entrar_com_odd_maior";
  else if (final < 0.55) decision = "evitar";
  else decision = "aguardar_ao_vivo";

  return {
    final_probability: Math.round(final * 10000) / 10000,
    best_market: bestMarket,
    consensus_confidence: consensusConfidence,
    consensus_risk: consensusRisk,
    decision,
    dispersion,
    avg_confidence: Math.round(avgConfidence * 10000) / 10000,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { matchContext } = await req.json();

    if (!matchContext || !matchContext.match) {
      throw new Error("matchContext.match é obrigatório");
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY não configurada");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { match, stats, advancedStats, oddsShift, evidenceBullets } = matchContext;

    // ════════════════════════════════════════════════════════════
    // 🛰️ Buscar vozes consultoras dos AGENTES ORACLE
    // (Quant / Tactician / Sentinel / Maestro)
    // Eles entram no DEBATE — mas NÃO decidem. Decisão final = buildConsensus.
    // ════════════════════════════════════════════════════════════
    let oracleVoices: any = null;
    try {
      const [{ data: runs }, { data: ensemble }] = await Promise.all([
        supabase
          .from("agent_runs")
          .select("agent_id, output_json, confidence, created_at, success")
          .eq("match_id", match.id)
          .eq("success", true)
          .order("created_at", { ascending: false })
          .limit(20),
        supabase
          .from("prediction_ensemble")
          .select("market_name, final_probability, ci_lower, ci_upper, sentinel_score, consensus_confidence, weights, agent_outputs")
          .eq("match_id", match.id)
          .order("created_at", { ascending: false })
          .limit(8),
      ]);

      const findLatest = (id: string) => runs?.find((r: any) => r.agent_id === id) ?? null;
      const tactician = findLatest("tactician");
      const sentinel = findLatest("sentinel");
      const maestro = findLatest("maestro");
      const driftLatest = findLatest("drift_detector");

      if (tactician || sentinel || maestro || (ensemble && ensemble.length)) {
        oracleVoices = {
          tactician: tactician
            ? { confidence: tactician.confidence, output: tactician.output_json }
            : null,
          sentinel: sentinel
            ? { confidence: sentinel.confidence, output: sentinel.output_json }
            : null,
          maestro: maestro
            ? { confidence: maestro.confidence, output: maestro.output_json }
            : null,
          drift: driftLatest?.output_json ?? null,
          ensemble_markets: ensemble ?? [],
        };
      }
    } catch (oracleErr) {
      console.warn("[EXPERT-PANEL] Oracle voices indisponíveis:", oracleErr);
    }

    // ── Prompt do painel: 1 chamada que simula 4 especialistas + debate ──
    const systemPrompt = `🏛️ VOCÊ ORQUESTRA UM PAINEL DE 4 ESPECIALISTAS DE FUTEBOL QUE DEBATEM ENTRE SI.

CADA ESPECIALISTA TEM UM PAPEL CLARO:

IA 1 — ESTATÍSTICA (peso 40%):
 • Foca em xG, xGA, finalizações, forma recente, desempenho casa/fora.
 • Ignora narrativa; só aceita números.
 • Probabilidade baseada em modelo Poisson/regressão.

IA 2 — CONTEXTO (peso 25%):
 • Foca em motivação, escalações, lesões, importância do jogo, fatores externos.
 • Pode discordar da Estatística se houver fator qualitativo forte (ex: titulares poupados).

IA 3 — MERCADO (peso 20%):
 • Foca em odds, movimentação, smart money, percepção pública vs valor real.
 • Identifica onde a odd está "errada" (EV positivo).

IA 4 — RISCO (peso 15%, redutor):
 • Foca em incertezas, armadilhas, fatores ocultos.
 • Sua probabilidade representa "chance de a tese segurar sem surpresa".
 • Sempre conservador.

═══════════════════════════════════════════════════════════════
📋 PROCESSO OBRIGATÓRIO (3 fases):
═══════════════════════════════════════════════════════════════

FASE 1 — ANÁLISE INDIVIDUAL:
Cada IA produz: probabilidade, melhor mercado, confiança, justificativa (2-3 frases).

FASE 2 — DEBATE:
Cada IA pode questionar as outras e ajustar SUA PRÓPRIA probabilidade.
Liste os pontos de divergência e quem cedeu / quem manteve.

FASE 3 — CONSENSO:
Após o debate, cada IA entrega sua probabilidade FINAL ajustada.
Indique o melhor mercado consensual e o nível de incerteza geral.

═══════════════════════════════════════════════════════════════
⚖️ REGRAS DE OURO
═══════════════════════════════════════════════════════════════
1. NUNCA prometa ganho. NUNCA gere palpite emocional.
2. Probabilidades sempre entre 0.10 e 0.85.
3. Se houver alta incerteza ou dispersão entre as IAs, marque consensus_confidence = "baixa".
4. Priorize EV positivo. Se NENHUM mercado tem valor, decision = "evitar".
5. Use os dados fornecidos. NÃO invente números.`;

    // Bloco extra: vozes consultoras dos agentes Oracle
    const oracleBlock = oracleVoices
      ? `

🛰️ VOZES CONSULTORAS — AGENTES ORACLE (entram no DEBATE, NÃO no consenso):
${oracleVoices.maestro ? `• MAESTRO (ensemble bayesiano): ${JSON.stringify(oracleVoices.maestro.output).slice(0, 600)}` : ""}
${oracleVoices.tactician ? `• TACTICIAN (ajustes contextuais por mercado): ${JSON.stringify(oracleVoices.tactician.output?.adjustments ?? oracleVoices.tactician.output).slice(0, 500)}` : ""}
${oracleVoices.sentinel ? `• SENTINEL (QA gate / drift): scores=${JSON.stringify(oracleVoices.sentinel.output?.market_scores ?? {}).slice(0, 300)} blocked=${JSON.stringify(oracleVoices.sentinel.output?.blocked_markets ?? []).slice(0, 200)}` : ""}
${oracleVoices.drift ? `• DRIFT DETECTOR: ${JSON.stringify(oracleVoices.drift).slice(0, 400)}` : ""}
${oracleVoices.ensemble_markets?.length ? `• ENSEMBLE por mercado: ${oracleVoices.ensemble_markets.slice(0, 5).map((e: any) => `${e.market_name}=${(e.final_probability * 100).toFixed(0)}% [${(e.ci_lower * 100).toFixed(0)}-${(e.ci_upper * 100).toFixed(0)}] sentinel=${e.sentinel_score?.toFixed?.(2) ?? "?"}`).join(" | ")}` : ""}

INSTRUÇÃO: Cada especialista DEVE comentar pelo menos 1 voz Oracle no debate (concordando ou discordando, citando o número). Mas a probabilidade FINAL de cada IA continua sendo decisão do próprio especialista.`
      : "";

    const userPrompt = `═══════════════════════════════════════
PARTIDA: ${match.home_team} vs ${match.away_team}
LIGA: ${match.league}
STATUS: ${match.status === "live" ? "🔴 AO VIVO" : "⏰ AGENDADO"}
DATA: ${new Date(match.match_date).toLocaleString("pt-BR")}
═══════════════════════════════════════

${
      match.status === "live"
        ? `🔴 PLACAR: ${match.home_team} ${match.home_score || 0} x ${match.away_score || 0} ${match.away_team} (${match.elapsed || 0}')`
        : ""
    }

${
      stats
        ? `📊 ESTATÍSTICAS:
- H2H: ${stats.home_wins}V Casa / ${stats.draws}E / ${stats.away_wins}V Fora
- Forma Casa: ${stats.home_recent_form || "N/A"} | Fora: ${stats.away_recent_form || "N/A"}
- Gols Casa: ${stats.home_goals_scored_avg?.toFixed(2) || 0}↑ / ${stats.home_goals_conceded_avg?.toFixed(2) || 0}↓
- Gols Fora: ${stats.away_goals_scored_avg?.toFixed(2) || 0}↑ / ${stats.away_goals_conceded_avg?.toFixed(2) || 0}↓
${stats.home_injuries?.length ? `- Desfalques Casa: ${stats.home_injuries.join(", ")}` : ""}
${stats.away_injuries?.length ? `- Desfalques Fora: ${stats.away_injuries.join(", ")}` : ""}`
        : "📊 ESTATÍSTICAS: indisponíveis"
    }

${
      advancedStats
        ? `📈 PRÉ-CALCULADO:
- xG Casa: ${advancedStats.expectedHomeGoals} | Fora: ${advancedStats.expectedAwayGoals} | Total: ${advancedStats.expectedTotalGoals}
- Poisson Over 1.5: ${(advancedStats.poissonOver15 * 100).toFixed(1)}% | Over 2.5: ${(advancedStats.poissonOver25 * 100).toFixed(1)}% | BTTS: ${(advancedStats.poissonBTTS * 100).toFixed(1)}%`
        : ""
    }

${
      oddsShift
        ? `💰 Odds shift: ${oddsShift.previous?.toFixed(2)} → ${oddsShift.current?.toFixed(2)}`
        : "💰 Odds shift: [N/A]"
    }

${evidenceBullets?.length ? `🧱 EVIDÊNCIAS:\n${evidenceBullets.join("\n")}` : ""}
${oracleBlock}

EXECUTE O PROCESSO COMPLETO (análise individual → debate → consenso).

Para cada IA, retorne:
 - probability: 0.10–0.85 (já ajustada após debate)
 - best_market: nome de mercado (ex: "Mais de 1.5 Gols", "1X (Casa ou Empate)")
 - confidence_level: "Alta" | "Média" | "Baixa"
 - justification: 2-3 frases citando dados específicos
 - risk_level (apenas IA Risco): "baixo" | "médio" | "alto"

No campo "debate", liste 2-4 pontos de divergência entre as IAs.
No campo "final_analysis", escreva 1 parágrafo (3-4 frases) resumindo o consenso.`;

    const aiResponse = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-pro",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "submit_panel_analysis",
                description: "Entregar análise do painel de 4 especialistas após debate",
                parameters: {
                  type: "object",
                  properties: {
                    stats: {
                      type: "object",
                      properties: {
                        probability: { type: "number", minimum: 0.10, maximum: 0.85 },
                        best_market: { type: "string" },
                        confidence_level: { type: "string", enum: ["Alta", "Média", "Baixa"] },
                        justification: { type: "string" },
                      },
                      required: ["probability", "best_market", "confidence_level", "justification"],
                    },
                    context: {
                      type: "object",
                      properties: {
                        probability: { type: "number", minimum: 0.10, maximum: 0.85 },
                        best_market: { type: "string" },
                        confidence_level: { type: "string", enum: ["Alta", "Média", "Baixa"] },
                        justification: { type: "string" },
                      },
                      required: ["probability", "best_market", "confidence_level", "justification"],
                    },
                    market: {
                      type: "object",
                      properties: {
                        probability: { type: "number", minimum: 0.10, maximum: 0.85 },
                        best_market: { type: "string" },
                        confidence_level: { type: "string", enum: ["Alta", "Média", "Baixa"] },
                        justification: { type: "string" },
                      },
                      required: ["probability", "best_market", "confidence_level", "justification"],
                    },
                    risk: {
                      type: "object",
                      properties: {
                        probability: { type: "number", minimum: 0.10, maximum: 0.85 },
                        best_market: { type: "string" },
                        confidence_level: { type: "string", enum: ["Alta", "Média", "Baixa"] },
                        risk_level: { type: "string", enum: ["baixo", "médio", "alto"] },
                        justification: { type: "string" },
                      },
                      required: ["probability", "best_market", "confidence_level", "risk_level", "justification"],
                    },
                    debate: {
                      type: "array",
                      items: { type: "string" },
                      description: "2-4 pontos de divergência discutidos",
                    },
                    final_analysis: { type: "string" },
                  },
                  required: ["stats", "context", "market", "risk", "debate", "final_analysis"],
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "submit_panel_analysis" } },
        }),
      },
    );

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("[EXPERT-PANEL] AI error:", aiResponse.status, errorText);
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit atingido no painel de IAs." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos do AI Gateway esgotados." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      throw new Error(`AI gateway falhou: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("Painel não retornou tool_call");

    const panel = JSON.parse(toolCall.function.arguments);
    const consensus = buildConsensus(panel);

    if (!consensus) throw new Error("Não foi possível calcular consenso");

    // ════════════════════════════════════════════════════════════
    // 💾 Persistir cada agente em ai_agent_analysis (auditoria + ML)
    // ════════════════════════════════════════════════════════════
    try {
      const rows = [
        {
          match_id: match.id,
          agent_type: "statistical_agent",
          estimated_probability: Number(panel.stats.probability),
          recommended_market: panel.stats.best_market,
          confidence_level: panel.stats.confidence_level,
          reasoning: panel.stats.justification,
          raw_payload: panel.stats,
        },
        {
          match_id: match.id,
          agent_type: "context_agent",
          estimated_probability: Number(panel.context.probability),
          recommended_market: panel.context.best_market,
          confidence_level: panel.context.confidence_level,
          reasoning: panel.context.justification,
          raw_payload: panel.context,
        },
        {
          match_id: match.id,
          agent_type: "market_agent",
          estimated_probability: Number(panel.market.probability),
          recommended_market: panel.market.best_market,
          confidence_level: panel.market.confidence_level,
          reasoning: panel.market.justification,
          raw_payload: panel.market,
        },
        {
          match_id: match.id,
          agent_type: "risk_agent",
          estimated_probability: Number(panel.risk.probability),
          recommended_market: panel.risk.best_market,
          confidence_level: panel.risk.confidence_level,
          risk_level: panel.risk.risk_level,
          reasoning: panel.risk.justification,
          raw_payload: panel.risk,
        },
        {
          match_id: match.id,
          agent_type: "final_judge_agent",
          estimated_probability: Number(consensus.final_probability),
          recommended_market: consensus.best_market,
          confidence_level:
            consensus.consensus_confidence === "alta" ? "Alta" :
            consensus.consensus_confidence === "média" ? "Média" : "Baixa",
          risk_level: consensus.consensus_risk,
          reasoning: panel.final_analysis,
          raw_payload: { consensus, debate: panel.debate, weights: WEIGHTS },
        },
      ];
      await supabase.from("ai_agent_analysis").insert(rows);
    } catch (persistErr) {
      console.warn("[EXPERT-PANEL] Falha ao persistir agentes:", persistErr);
    }

    return new Response(
      JSON.stringify({
        success: true,
        match_id: match.id,
        panel,
        consensus,
        weights: WEIGHTS,
        oracle_voices: oracleVoices,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[EXPERT-PANEL] error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "unknown" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});