import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAdminOrService } from "../_shared/internal-auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ════════════════════════════════════════════════════════════════
// QUALITY SCORE (0–100) — fórmula oficial da arquitetura multiagente
// quality_score =
//   (statistical_score * 0.35) + (context_score * 0.20)
// + (market_score * 0.25)      + (confidence_score * 0.10)
// - (risk_score * 0.10)
// ════════════════════════════════════════════════════════════════
function computeQualityScore(p: any, match: any): number {
  // Statistical (0–100): probabilidade ajustada
  const probability = Number(p.probability) || 0;
  const statistical = Math.min(100, probability * 110);

  // Context (0–100): confiança + tier de análise
  let context = 0;
  if (p.confidence_level === "Alta") context += 60;
  else if (p.confidence_level === "Média") context += 35;
  else context += 15;
  if (p.analysis_layers?.tier === "elite") context += 30;
  else if (p.analysis_layers?.tier === "forte") context += 18;
  else if (p.analysis_layers?.tier === "bom") context += 8;
  context = Math.min(100, context);

  // Market (0–100): EV / edge
  const ev = Number(p.expected_value) || 0;
  let market = 0;
  if (ev >= 0.20) market = 100;
  else if (ev >= 0.12) market = 80;
  else if (ev >= 0.08) market = 65;
  else if (ev >= 0.05) market = 45;
  else if (ev >= 0) market = 20;

  // Confidence (0–100): consistência entre prob e EV
  const confidence = Math.min(100, (probability * 60) + (Math.max(ev, 0) * 200));

  // Risk (0–100): quanto maior, mais penaliza
  let risk = 0;
  if (p.risk_level === "alto") risk = 90;
  else if (p.risk_level === "médio") risk = 45;
  else risk = 15;
  if (match?.status === "live") risk += 15;
  const odds = Number(p.market_odds || p.odds) || 0;
  if (odds && odds < 1.35) risk += 25;
  risk = Math.min(100, risk);

  const score =
    statistical * 0.35 +
    context * 0.20 +
    market * 0.25 +
    confidence * 0.10 -
    risk * 0.10;

  return Math.max(0, Math.min(100, Math.round(score)));
}

// Tier label
function tierFromScore(s: number): string {
  if (s >= 85) return "Elite";
  if (s >= 75) return "Forte";
  if (s >= 65) return "Bom";
  if (s >= 50) return "Fraco";
  return "Evitar";
}

// Filtros estritos do Palpite do Dia
const PICK_RULES = {
  minQualityScore: 80,
  minExpectedValue: 0.08,
  requiredConfidence: "Alta",
  forbiddenRisk: "alto",
  minOdds: 1.35,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const authError = await requireAdminOrService(req);
  if (authError) return authError;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const next36h = new Date(today.getTime() + 36 * 60 * 60 * 1000);

    // 1) Filtro inicial — pegar candidatos qualificados
    const { data: candidates, error } = await supabase
      .from("predictions")
      .select(`
        id, match_id, market_type, market_name, probability,
        market_odds, odds, implied_probability, edge_percentage,
        expected_value, value_type, risk_level, decision,
        confidence_level, justification, is_premium, analysis_layers,
        matches!inner (
          id, home_team, away_team, home_team_logo, away_team_logo,
          league, status, match_date
        )
      `)
      .gte("probability", 0.55)
      .gte("expected_value", 0.0)
      .in("confidence_level", ["Alta", "Média"])
      .order("expected_value", { ascending: false })
      .limit(120);

    if (error) throw error;

    if (!candidates || candidates.length === 0) {
      await supabase.from("daily_picks").upsert({
        pick_date: todayStr,
        prediction_id: null as any,
        match_id: null as any,
        score: 0,
        adjusted_probability: 0,
        reasoning: "Hoje não há Palpite do Dia com valor suficiente.",
        no_pick_reason: "Sem candidatos qualificados",
        decision: "evitar",
      }, { onConflict: "pick_date" });
      return new Response(
        JSON.stringify({ success: false, no_pick: true, message: "Hoje não há Palpite do Dia com valor suficiente." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2) Filtrar apenas jogos do dia / próximas 36h e não finalizados
    const valid = candidates.filter((c: any) => {
      const m = c.matches;
      if (!m) return false;
      if (m.status === "finished") return false;
      const matchDate = new Date(m.match_date);
      return matchDate >= today && matchDate <= next36h;
    });

    if (valid.length === 0) {
      return new Response(
        JSON.stringify({ success: false, no_pick: true, message: "Hoje não há Palpite do Dia com valor suficiente." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 3) Calcular quality_score para cada candidato (fórmula oficial)
    const scored = valid.map((p: any) => ({
      ...p,
      _score: computeQualityScore(p, p.matches),
    }));

    // 4) Persistir o quality_score em predictions (boa prática)
    await Promise.all(
      scored.slice(0, 30).map((p: any) =>
        supabase.from("predictions")
          .update({ quality_score: p._score })
          .eq("id", p.id),
      ),
    );

    // 5) APLICAR FILTROS ESTRITOS DO PALPITE DO DIA
    const eligible = scored.filter((p: any) => {
      const odds = Number(p.market_odds || p.odds) || 0;
      return (
        p._score >= PICK_RULES.minQualityScore &&
        Number(p.expected_value) > PICK_RULES.minExpectedValue &&
        p.confidence_level === PICK_RULES.requiredConfidence &&
        p.risk_level !== PICK_RULES.forbiddenRisk &&
        odds >= PICK_RULES.minOdds
      );
    });

    // 6) Se nenhum passou: NÃO há palpite do dia (transparência)
    if (eligible.length === 0) {
      const topReject = scored.sort((a, b) => b._score - a._score)[0];
      const reasonParts: string[] = [];
      if ((topReject?._score || 0) < PICK_RULES.minQualityScore) reasonParts.push(`score máx ${topReject?._score}/100`);
      if (Number(topReject?.expected_value || 0) <= PICK_RULES.minExpectedValue) reasonParts.push(`EV insuficiente`);
      if (topReject?.confidence_level !== "Alta") reasonParts.push(`confiança não-Alta`);
      if (topReject?.risk_level === "alto") reasonParts.push(`risco alto`);
      const noPickReason = reasonParts.join(", ") || "Critérios não atendidos";

      await supabase.from("daily_picks").upsert({
        pick_date: todayStr,
        prediction_id: null as any,
        match_id: null as any,
        score: 0,
        adjusted_probability: 0,
        reasoning: "Hoje não há Palpite do Dia com valor suficiente.",
        no_pick_reason: noPickReason,
        decision: "evitar",
        updated_at: new Date().toISOString(),
      }, { onConflict: "pick_date" });

      return new Response(
        JSON.stringify({
          success: true,
          no_pick: true,
          message: "Hoje não há Palpite do Dia com valor suficiente.",
          reason: noPickReason,
          candidates_evaluated: scored.length,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 7) Escolher o melhor entre os elegíveis
    eligible.sort((a, b) => b._score - a._score);
    const best = eligible[0];

    // Plano B: o de menor risco entre os 5 melhores (excluindo o pick)
    const planB = scored
      .slice(1, 6)
      .filter((p) => p.match_id !== best.match_id)
      .sort((a, b) => {
        const riskOrder = (r: string) => r === "baixo" ? 0 : r === "médio" ? 1 : 2;
        return riskOrder(a.risk_level) - riskOrder(b.risk_level)
             || Number(b.probability) - Number(a.probability);
      })[0];

    const reasoning = [
      `🎯 Quality Score: ${best._score}/100 (${tierFromScore(best._score)})`,
      `📊 Probabilidade ajustada: ${(Number(best.probability) * 100).toFixed(1)}%`,
      `💰 EV: ${(Number(best.expected_value) * 100).toFixed(1)}% (odd ${Number(best.market_odds || best.odds).toFixed(2)})`,
      `⚠️ Risco: ${best.risk_level}`,
      best.analysis_layers?.tier ? `✨ Tier: ${best.analysis_layers.tier}` : null,
      `🧠 Decisão: ${best.decision}`,
    ].filter(Boolean).join("\n");

    const altReasoning = planB
      ? `Alternativa conservadora: ${planB.matches.home_team} vs ${planB.matches.away_team} — ${planB.market_name} (${(Number(planB.probability) * 100).toFixed(1)}%, risco ${planB.risk_level}).`
      : null;

    // 8) Marcar o palpite como is_pick_of_day
    await supabase.from("predictions")
      .update({ is_pick_of_day: true, quality_score: best._score })
      .eq("id", best.id);

    // 6) Upsert do dia (índice único em pick_date garante 1 pick/dia)
    const { data: saved, error: upsertError } = await supabase
      .from("daily_picks")
      .upsert({
        pick_date: todayStr,
        prediction_id: best.id,
        match_id: best.match_id,
        score: best._score,
        quality_score: best._score,
        expected_value: best.expected_value,
        market_odds: best.market_odds || best.odds,
        adjusted_probability: best.probability,
        reasoning,
        alternative_prediction_id: planB?.id || null,
        alternative_reasoning: altReasoning,
        decision: best.decision,
        no_pick_reason: null,
        updated_at: new Date().toISOString(),
      }, { onConflict: "pick_date" })
      .select()
      .single();

    if (upsertError) throw upsertError;

    return new Response(
      JSON.stringify({
        success: true,
        pick: saved,
        candidates_evaluated: scored.length,
        eligible_count: eligible.length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[PICK-OF-THE-DAY] error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "unknown" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});