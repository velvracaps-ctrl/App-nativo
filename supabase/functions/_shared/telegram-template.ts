// Premium institutional Telegram message template — Oracle AI consensus system
// Used by all telegram-* edge functions. Do not change the brand or format.

// ============= BRAND CONSTANTS =============
export const BRAND = {
  name: "TipsterMax",
  channelHandle: "@tipstermaxia",
  appUrl: "https://aposta-max-insights.lovable.app",
  intelligenceVersion: "v2.0",
  primary: "#10B981",
  bg: "#0E1117",
  tagline: "AI Sports Intelligence",
} as const;

const DIVIDER = "━━━━━━━━━━━━━━━━━━━━";

export type BroadcastType =
  | "daily"
  | "elite"
  | "live"
  | "result_green"
  | "result_red"
  | "briefing";

const HEADER_MAP: Record<BroadcastType, { icon: string; label: string }> = {
  daily: { icon: "📌", label: "INTELLIGENCE BRIEFING" },
  elite: { icon: "💎", label: "ELITE VALUE RADAR" },
  live: { icon: "🔴", label: "LIVE INTELLIGENCE" },
  result_green: { icon: "✅", label: "RESULT VERIFIED · GREEN" },
  result_red: { icon: "❌", label: "RESULT VERIFIED · RED" },
  briefing: { icon: "🔥", label: "VALUE BET RADAR" },
};

function esc(s: string) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ============= DYNAMIC TEMPLATES =============
// Mustache-style {{var}} replacement. Templates are stored in
// telegram_settings.templates (JSON) and editable from AdminTelegram.
// If a template is missing, the corresponding DEFAULT_TEMPLATES entry is used.

export type TemplateKey = "signal" | "live" | "result" | "daily" | "dailyItem";

export const DEFAULT_TEMPLATES: Record<TemplateKey, string> = {
  signal: [
    "{{header}}",
    "",
    "🏆 <b>{{competition}}</b>",
    "⚔️ {{home}} <b>vs</b> {{away}}{{kickoffLine}}",
    "",
    "🎯 <b>Mercado:</b> {{market}}",
    "📊 <b>Probabilidade IA:</b> {{prob}}%",
    "💎 <b>Valor esperado:</b> {{ev}}%{{oddsInline}}",
    "🧠 <b>Oracle Consensus:</b> {{personas}}",
    "🛡️ <b>Confiança:</b> {{confidence}}  ·  ⏰ <b>Entrada:</b> {{timing}}",
    "",
    "<b>TIPSTERMAX AI SCORE™</b>  ·  {{light}} <b>{{lightLabel}}</b>",
    "<code>{{scoreBar}}</code>  <b>{{score}}/100</b>",
    "{{analysisBlock}}",
    "{{footer}}",
  ].join("\n"),
  live: [
    "{{header}}",
    "",
    "🏆 <b>{{competition}}</b>",
    "⚔️ {{home}} <b>{{homeScore}} — {{awayScore}}</b> {{away}}",
    "",
    "🎯 <b>Mercado live:</b> {{market}}",
    "📊 <b>Probabilidade IA:</b> {{prob}}%",
    "💎 <b>Edge:</b> {{ev}}%{{oddsInline}}",
    "🧠 <b>Oracle Live:</b> {{personas}}",
    "",
    "<b>AI SCORE™</b> {{light}} <b>{{lightLabel}}</b>  ·  <code>{{scoreBar}}</code> <b>{{score}}</b>",
    "",
    "{{footer}}",
  ].join("\n"),
  result: [
    "{{header}}",
    "",
    "🏆 <b>{{competition}}</b>",
    "⚔️ {{home}} <b>{{homeScore}} — {{awayScore}}</b> {{away}}",
    "",
    "🎯 <b>Mercado:</b> {{market}}{{oddsInline}}",
    "",
    "{{footer}}",
  ].join("\n"),
  daily: [
    "{{header}}",
    "",
    "{{items}}",
    "{{footer}}",
  ].join("\n"),
  dailyItem: [
    "{{star}}<b>{{index}}. {{home}} vs {{away}}</b>",
    "   🏆 {{competition}}{{kickoffInline}}",
    "   🎯 {{market}}  ·  📊 <b>{{prob}}%</b>  ·  💎 {{ev}}%",
    "   🧠 {{confidence}}{{oddsInline}}",
    "   {{light}} <b>AI Score {{score}}</b>  <code>{{scoreBar}}</code>",
    "",
  ].join("\n"),
};

export function applyTpl(tpl: string, vars: Record<string, string | number | undefined>): string {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    const v = vars[k];
    return v === undefined || v === null ? "" : String(v);
  });
}

export type TemplatesBundle = Partial<Record<TemplateKey, string>>;

/**
 * Loads dynamic templates from telegram_settings.templates row.
 * Returns a complete bundle, falling back to DEFAULT_TEMPLATES for missing keys.
 * Pass any Supabase client (service-role recommended for edge functions).
 */
export async function loadTemplates(supabase: any): Promise<Record<TemplateKey, string>> {
  const merged: Record<TemplateKey, string> = { ...DEFAULT_TEMPLATES };
  try {
    const { data } = await supabase
      .from("telegram_settings")
      .select("value")
      .eq("key", "templates")
      .maybeSingle();
    const stored = (data?.value ?? {}) as TemplatesBundle;
    (Object.keys(merged) as TemplateKey[]).forEach((k) => {
      const v = stored[k];
      if (typeof v === "string" && v.trim().length > 0) merged[k] = v;
    });
  } catch (_err) {
    // fail-soft: keep defaults
  }
  return merged;
}

export function renderHeader(type: BroadcastType, subtitle?: string): string {
  const { icon, label } = HEADER_MAP[type];
  const out = [DIVIDER, `${icon} <b>${label}</b>`, DIVIDER];
  if (subtitle) out.push(`<i>${esc(subtitle)}</i>`);
  return out.join("\n");
}

export function renderFooter(): string {
  return [
    DIVIDER,
    `<i>⚡ ${BRAND.name} AI · Intelligence ${BRAND.intelligenceVersion}</i>`,
    `<i>📡 ${BRAND.channelHandle} · ${BRAND.tagline}</i>`,
  ].join("\n");
}

export function renderAnalysisBlock(text: string): string {
  return `<blockquote>${esc(text)}</blockquote>`;
}

export type OraclePersona =
  | "Scout"
  | "Quant"
  | "Maestro"
  | "Sentinel"
  | "Pulse";

export interface OracleConsensus {
  agreement: number;
  personas: OraclePersona[];
  confidence: "Baixa" | "Média" | "Alta" | "Elite";
  edge: number;
}

export interface SignalCardInput {
  competition: string;
  homeTeam: string;
  awayTeam: string;
  market: string;
  probability: number;
  odds?: number;
  oracle?: OracleConsensus;
  timing?: "Pre-live" | "Live" | "Early" | "Late";
  kickoffLabel?: string;
  ctaUrl?: string;
  category?: string;
  analysis?: string;
}

function impliedProb(odds?: number) {
  if (!odds || odds <= 1) return null;
  return 1 / odds;
}

export function calcExpectedValue(prob: number, odds?: number) {
  if (!odds || odds <= 1) return 0;
  const p = prob > 1 ? prob / 100 : prob;
  return p * (odds - 1) - (1 - p);
}

// ============= TIPSTERMAX AI SCORE™ =============
// Score proprietário 0-100, derivado das predictions existentes.
// Combina: probabilidade IA (50%) + EV normalizado (25%) + quality_score (15%) + bônus categoria (10%).
export function computeAiScore(opts: {
  probability: number;     // 0-1 ou 0-100
  ev?: number;             // -1..1 (decimal). Se ausente, calcula de odds.
  odds?: number;
  qualityScore?: number;   // 0-100
  category?: string;       // 'elite_value' | 'premium' | 'recommended' | 'exploratory'
}): number {
  const p = opts.probability > 1 ? opts.probability / 100 : opts.probability;
  const ev = opts.ev ?? calcExpectedValue(p, opts.odds);
  // EV normalizado: -0.10..+0.20 → 0..1
  const evNorm = Math.max(0, Math.min(1, (ev + 0.10) / 0.30));
  const q = Math.max(0, Math.min(100, opts.qualityScore ?? 0)) / 100;
  const catBonus =
    opts.category === "elite_value" ? 1 :
    opts.category === "premium" ? 0.75 :
    opts.category === "recommended" ? 0.5 :
    0.25;
  const raw = (p * 50) + (evNorm * 25) + (q * 15) + (catBonus * 10);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export type TrafficLight = { emoji: "🟢" | "🟡" | "🔴"; label: "ENTRADA FORTE" | "ENTRADA MODERADA" | "RISCO ELEVADO" };

export function computeTrafficLight(opts: {
  probability: number;
  ev?: number;
  odds?: number;
  confidence?: OracleConsensus["confidence"];
}): TrafficLight {
  const p = opts.probability > 1 ? opts.probability / 100 : opts.probability;
  const ev = opts.ev ?? calcExpectedValue(p, opts.odds);
  const c = opts.confidence ?? "Média";
  if ((c === "Elite" || c === "Alta") && p >= 0.7 && ev >= 0.05) {
    return { emoji: "🟢", label: "ENTRADA FORTE" };
  }
  if (p < 0.55 || ev < -0.05 || c === "Baixa") {
    return { emoji: "🔴", label: "RISCO ELEVADO" };
  }
  return { emoji: "🟡", label: "ENTRADA MODERADA" };
}

export function renderScoreBar(score: number, width = 10): string {
  const s = Math.max(0, Math.min(100, Math.round(score)));
  const filled = Math.round((s / 100) * width);
  return "█".repeat(filled) + "░".repeat(width - filled);
}

export function buildOracle(opts: {
  probability: number;
  odds?: number;
  category?: string;
  qualityScore?: number;
  confidenceLevel?: string;
}): OracleConsensus {
  const p = opts.probability > 1 ? opts.probability / 100 : opts.probability;
  const ev = calcExpectedValue(p, opts.odds);
  const personas: OraclePersona[] = [];

  if (p >= 0.65) personas.push("Quant");
  if (opts.qualityScore && opts.qualityScore >= 70) personas.push("Scout");
  if (ev > 0.05) personas.push("Maestro");
  if (p >= 0.6 && (opts.qualityScore ?? 0) >= 60) personas.push("Sentinel");
  if (opts.category === "premium" || opts.category === "elite_value") {
    if (!personas.includes("Pulse")) personas.push("Pulse");
  }

  const agreement = Math.min(1, personas.length / 5);
  let confidence: OracleConsensus["confidence"] = "Média";
  if (opts.category === "elite_value" && p >= 0.75) confidence = "Elite";
  else if (p >= 0.78 || (p >= 0.7 && ev > 0.1)) confidence = "Alta";
  else if (p < 0.6) confidence = "Baixa";

  return { agreement, personas, confidence, edge: ev };
}

export function renderSignalCard(s: SignalCardInput, template?: string): string {
  const prob = Math.round(s.probability > 1 ? s.probability : s.probability * 100);
  const ev = s.oracle?.edge ?? calcExpectedValue(s.probability, s.odds);
  const evPct = (ev * 100).toFixed(1);
  const evSign = ev >= 0 ? "+" : "";
  const personas = s.oracle?.personas?.length
    ? s.oracle.personas.join(" · ")
    : "Quant";
  const conf = s.oracle?.confidence ?? "Média";
  const timing = s.timing ?? "Pre-live";
  const isElite = s.category === "elite_value";
  const score = computeAiScore({
    probability: s.probability,
    ev,
    odds: s.odds,
    category: s.category,
  });
  const light = computeTrafficLight({
    probability: s.probability,
    ev,
    odds: s.odds,
    confidence: s.oracle?.confidence,
  });

  const tpl = template ?? DEFAULT_TEMPLATES.signal;
  return applyTpl(tpl, {
    header: renderHeader(isElite ? "elite" : "briefing"),
    footer: "\n" + renderFooter(),
    competition: esc(s.competition),
    home: esc(s.homeTeam),
    away: esc(s.awayTeam),
    market: esc(s.market),
    prob,
    ev: `${evSign}${evPct}`,
    personas: esc(personas),
    confidence: conf,
    timing,
    kickoffLine: s.kickoffLabel ? `\n⏰ ${esc(s.kickoffLabel)}` : "",
    oddsInline: s.odds ? `  ·  💰 <b>${s.odds.toFixed(2)}</b>` : "",
    analysisBlock: s.analysis ? `\n${renderAnalysisBlock(s.analysis)}` : "",
    score,
    scoreBar: renderScoreBar(score),
    light: light.emoji,
    lightLabel: light.label,
  }).replace(/\n{3,}/g, "\n\n");
}

export interface LiveAlertInput {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  elapsed: number | string;
  competition: string;
  market: string;
  probability: number;
  odds?: number;
  oracle?: OracleConsensus;
}

export function renderLiveAlert(s: LiveAlertInput, template?: string): string {
  const prob = Math.round(s.probability);
  const ev = s.oracle?.edge ?? calcExpectedValue(s.probability, s.odds);
  const evPct = (ev * 100).toFixed(1);
  const evSign = ev >= 0 ? "+" : "";
  const personas = s.oracle?.personas?.join(" · ") ?? "Pulse · Quant";
  const score = computeAiScore({ probability: s.probability, ev, odds: s.odds });
  const light = computeTrafficLight({
    probability: s.probability,
    ev,
    odds: s.odds,
    confidence: s.oracle?.confidence,
  });
  const tpl = template ?? DEFAULT_TEMPLATES.live;
  return applyTpl(tpl, {
    header: renderHeader("live", `Sinal ao vivo · ${s.elapsed}'`),
    footer: renderFooter(),
    competition: esc(s.competition),
    home: esc(s.homeTeam),
    away: esc(s.awayTeam),
    homeScore: s.homeScore,
    awayScore: s.awayScore,
    elapsed: String(s.elapsed),
    market: esc(s.market),
    prob,
    ev: `${evSign}${evPct}`,
    personas: esc(personas),
    oddsInline: s.odds ? `  ·  💰 <b>${s.odds.toFixed(2)}</b>` : "",
    score,
    scoreBar: renderScoreBar(score),
    light: light.emoji,
    lightLabel: light.label,
  }).replace(/\n{3,}/g, "\n\n");
}

export interface ResultCardInput {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  competition: string;
  market: string;
  odds?: number;
  wasAccurate: boolean;
}

export function renderResultCard(s: ResultCardInput, template?: string): string {
  const tpl = template ?? DEFAULT_TEMPLATES.result;
  return applyTpl(tpl, {
    header: renderHeader(s.wasAccurate ? "result_green" : "result_red"),
    footer: renderFooter(),
    competition: esc(s.competition),
    home: esc(s.homeTeam),
    away: esc(s.awayTeam),
    homeScore: s.homeScore,
    awayScore: s.awayScore,
    market: esc(s.market),
    oddsInline: s.odds ? `  ·  💰 <b>${s.odds.toFixed(2)}</b>` : "",
  }).replace(/\n{3,}/g, "\n\n");
}

export interface DailyDigestPick {
  competition: string;
  homeTeam: string;
  awayTeam: string;
  market: string;
  probability: number;
  odds?: number;
  kickoffLabel?: string;
  oracle?: OracleConsensus;
  isPickOfDay?: boolean;
}

export function renderDailyDigest(
  date: string,
  picks: DailyDigestPick[],
  templates?: { daily?: string; dailyItem?: string },
): string {
  const itemTpl = templates?.dailyItem ?? DEFAULT_TEMPLATES.dailyItem;
  const outerTpl = templates?.daily ?? DEFAULT_TEMPLATES.daily;
  const items = picks
    .map((p, i) => {
      const prob = Math.round(p.probability);
      const ev = p.oracle?.edge ?? calcExpectedValue(p.probability, p.odds);
      const evPct = (ev * 100).toFixed(1);
      const evSign = ev >= 0 ? "+" : "";
      const score = computeAiScore({ probability: p.probability, ev, odds: p.odds });
      const light = computeTrafficLight({
        probability: p.probability,
        ev,
        odds: p.odds,
        confidence: p.oracle?.confidence,
      });
      return applyTpl(itemTpl, {
        star: p.isPickOfDay ? "⭐ " : "",
        index: i + 1,
        home: esc(p.homeTeam),
        away: esc(p.awayTeam),
        competition: esc(p.competition),
        market: esc(p.market),
        prob,
        ev: `${evSign}${evPct}`,
        confidence: p.oracle?.confidence ?? "—",
        kickoffInline: p.kickoffLabel ? ` · ⏰ ${esc(p.kickoffLabel)}` : "",
        oddsInline: p.odds ? `  ·  💰 <b>${p.odds.toFixed(2)}</b>` : "",
        score,
        scoreBar: renderScoreBar(score, 8),
        light: light.emoji,
        lightLabel: light.label,
      });
    })
    .join("\n");
  return applyTpl(outerTpl, {
    header: renderHeader("daily", `${date.toUpperCase()} · Top ${picks.length} picks AI-curated`),
    footer: renderFooter(),
    date,
    count: picks.length,
    items,
  }).replace(/\n{3,}/g, "\n\n");
}

// Caption short version (used when sending as photo — 1024 char limit)
export function renderCaptionShort(s: SignalCardInput | LiveAlertInput, type: BroadcastType): string {
  const isLive = type === "live";
  const live = s as LiveAlertInput;
  const sig = s as SignalCardInput;
  const prob = Math.round((isLive ? live.probability : sig.probability) > 1 ? (isLive ? live.probability : sig.probability) : (isLive ? live.probability : sig.probability) * 100);
  const ev = calcExpectedValue(isLive ? live.probability : sig.probability, s.odds);
  const evPct = (ev * 100).toFixed(1);
  const lines = [
    renderHeader(type),
    ``,
    `🏆 <b>${esc(s.competition)}</b>`,
    isLive
      ? `⚔️ ${esc(s.homeTeam)} <b>${live.homeScore} — ${live.awayScore}</b> ${esc(s.awayTeam)} · ⏱ ${live.elapsed}'`
      : `⚔️ ${esc(s.homeTeam)} <b>vs</b> ${esc(s.awayTeam)}${sig.kickoffLabel ? ` · ⏰ ${esc(sig.kickoffLabel)}` : ""}`,
    ``,
    `🎯 ${esc(s.market)}  ·  📊 <b>${prob}%</b>${s.odds ? `  ·  💰 <b>${s.odds.toFixed(2)}</b>` : ""}`,
    `💎 EV ${ev >= 0 ? "+" : ""}${evPct}%`,
    ``,
    `<i>⚡ ${BRAND.name} AI · ${BRAND.channelHandle}</i>`,
  ];
  return lines.join("\n");
}

export function buildUtmUrl(base: string, params: Record<string, string>) {
  const url = new URL(base);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
}
