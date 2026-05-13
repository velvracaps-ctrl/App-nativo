import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { requireAdminOrService } from "../_shared/internal-auth.ts";
import {
  renderDailyDigest,
  renderLiveAlert,
  renderResultCard,
  buildOracle,
  buildUtmUrl,
  renderCaptionShort,
  loadTemplates,
  computeAiScore,
  computeTrafficLight,
  renderScoreBar,
  calcExpectedValue,
  type DailyDigestPick,
} from "../_shared/telegram-template.ts";
import { getOrCreateCardUrl, type CardPayload } from "../_shared/card-renderer.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/telegram";
const APP_URL = "https://aposta-max-insights.lovable.app";
const OFFICIAL_CHAT_ID = "-1003237997116";

// Retry config
const MAX_RETRIES = 4;
const BASE_BACKOFF_MS = 500;

// Module-level supabase ref for error logging from send helpers
let errorLoggerClient: ReturnType<typeof createClient> | null = null;
// Modo atual da execução (para rotular métricas de envio)
let currentMode: string | null = null;

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function recordSendMetric(params: {
  endpoint: string;
  chatId?: string;
  dedupKey?: string;
  success: boolean;
  statusCode?: number;
  attempts: number;
  durationMs: number;
  errorMessage?: string;
}) {
  if (!errorLoggerClient) return;
  try {
    await errorLoggerClient.from("telegram_send_metrics").insert({
      endpoint: params.endpoint,
      mode: currentMode,
      chat_id: params.chatId ?? null,
      dedup_key: params.dedupKey ?? null,
      success: params.success,
      status_code: params.statusCode ?? null,
      attempts: params.attempts,
      duration_ms: params.durationMs,
      error_message: params.errorMessage?.slice(0, 1000) ?? null,
    });
  } catch (e) {
    console.error("[telegram] failed to record send metric:", e);
  }
}

async function logSendError(params: {
  endpoint: string;
  chatId?: string;
  dedupKey?: string;
  attempts: number;
  statusCode?: number;
  retryAfter?: number;
  errorMessage: string;
  payload?: unknown;
}) {
  if (!errorLoggerClient) return;
  try {
    await errorLoggerClient.from("telegram_send_errors").insert({
      endpoint: params.endpoint,
      chat_id: params.chatId ?? null,
      dedup_key: params.dedupKey ?? null,
      attempts: params.attempts,
      status_code: params.statusCode ?? null,
      retry_after: params.retryAfter ?? null,
      error_message: params.errorMessage.slice(0, 2000),
      payload: params.payload ?? null,
    });
  } catch (e) {
    console.error("[telegram] failed to log send error:", e);
  }
}

/**
 * Sends a request to the Telegram gateway with exponential backoff.
 * - Retries on network errors, 5xx responses and 429 (respeitando retry_after).
 * - Não retenta em 4xx (exceto 429), evitando reenvios duplicados.
 * - O dedup é controlado pelo chamador via tabela telegram_broadcasts;
 *   uma única chamada bem-sucedida nunca é repetida.
 */
async function fetchTelegramWithRetry(
  endpoint: string,
  payload: Record<string, unknown>,
  ctx: { dedupKey?: string; chatId?: string },
): Promise<any> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
  const TELEGRAM_API_KEY = Deno.env.get("TELEGRAM_API_KEY")!;
  let lastErr = "unknown";
  let lastStatus: number | undefined;
  let lastRetryAfter: number | undefined;
  const startedAt = Date.now();
  let attemptsUsed = 0;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    attemptsUsed = attempt;
    try {
      const res = await fetch(`${GATEWAY_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "X-Connection-Api-Key": TELEGRAM_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        const durationMs = Date.now() - startedAt;
        console.log(
          `[telegram] ${endpoint} ok mode=${currentMode} attempts=${attempt} duration_ms=${durationMs}`,
        );
        // fire and forget metric
        recordSendMetric({
          endpoint,
          chatId: ctx.chatId,
          dedupKey: ctx.dedupKey,
          success: true,
          statusCode: res.status,
          attempts: attempt,
          durationMs,
        });
        return data;
      }

      lastStatus = res.status;
      lastErr = `[${res.status}] ${JSON.stringify(data)}`;
      const retryAfter = Number(data?.parameters?.retry_after) || undefined;
      lastRetryAfter = retryAfter;

      const isRateLimit = res.status === 429;
      const isServerErr = res.status >= 500;
      const retriable = isRateLimit || isServerErr;

      if (!retriable || attempt === MAX_RETRIES) break;

      const backoff = isRateLimit && retryAfter
        ? retryAfter * 1000
        : BASE_BACKOFF_MS * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 250);
      console.warn(
        `[telegram] ${endpoint} attempt ${attempt} failed (${res.status}); retrying in ${backoff}ms`,
      );
      await sleep(backoff);
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
      if (attempt === MAX_RETRIES) break;
      const backoff = BASE_BACKOFF_MS * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 250);
      console.warn(`[telegram] ${endpoint} attempt ${attempt} network error; retrying in ${backoff}ms`);
      await sleep(backoff);
    }
  }

  const durationMs = Date.now() - startedAt;
  console.error(
    `[telegram] ${endpoint} FAIL mode=${currentMode} attempts=${attemptsUsed} duration_ms=${durationMs} status=${lastStatus} err=${lastErr}`,
  );
  await recordSendMetric({
    endpoint,
    chatId: ctx.chatId,
    dedupKey: ctx.dedupKey,
    success: false,
    statusCode: lastStatus,
    attempts: attemptsUsed,
    durationMs,
    errorMessage: lastErr,
  });
  await logSendError({
    endpoint,
    chatId: ctx.chatId,
    dedupKey: ctx.dedupKey,
    attempts: attemptsUsed,
    statusCode: lastStatus,
    retryAfter: lastRetryAfter,
    errorMessage: lastErr,
    payload,
  });
  throw new Error(`telegram ${endpoint} failed after ${MAX_RETRIES} attempts: ${lastErr}`);
}

type Mode =
  | "daily"
  | "live"
  | "results"
  | "morning_brief"
  | "teaser_vip"
  | "roi_recap"
  | "mix_analysis";

type FilterConfig = {
  min_probability: number;
  allowed_categories: string[];
  max_picks: number;
};

const DEFAULT_DAILY: FilterConfig = {
  min_probability: 0.7,
  allowed_categories: ["premium", "elite_value", "recommended", "exploratory"],
  max_picks: 5,
};
const DEFAULT_LIVE: FilterConfig = {
  min_probability: 70,
  allowed_categories: ["premium", "elite_value"],
  max_picks: 3,
};

async function loadFilterConfig(
  supabase: ReturnType<typeof createClient>,
  key: "daily_filters" | "live_filters",
  fallback: FilterConfig,
): Promise<FilterConfig> {
  try {
    const { data } = await supabase
      .from("telegram_settings")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    const v = (data as any)?.value;
    if (!v) return fallback;
    return {
      min_probability: typeof v.min_probability === "number" ? v.min_probability : fallback.min_probability,
      allowed_categories: Array.isArray(v.allowed_categories) && v.allowed_categories.length
        ? v.allowed_categories
        : fallback.allowed_categories,
      max_picks: typeof v.max_picks === "number" ? v.max_picks : fallback.max_picks,
    };
  } catch {
    return fallback;
  }
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type TgButton = { text: string; url: string };
type ButtonsInput = TgButton[] | TgButton[][];

function normalizeButtons(buttons?: ButtonsInput): TgButton[][] | undefined {
  if (!buttons || buttons.length === 0) return undefined;
  return Array.isArray((buttons as TgButton[][])[0]) ? (buttons as TgButton[][]) : [buttons as TgButton[]];
}

async function sendTelegram(opts: {
  text: string;
  buttons?: ButtonsInput;
  silent?: boolean;
  chatId?: string;
  dedupKey?: string;
}) {
  const CHAT_ID = opts.chatId ?? OFFICIAL_CHAT_ID;
  const payload: Record<string, unknown> = {
    chat_id: CHAT_ID,
    text: opts.text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    disable_notification: opts.silent ?? false,
  };
  const rows = normalizeButtons(opts.buttons);
  if (rows) {
    payload.reply_markup = {
      inline_keyboard: rows.map((row) => row.map((b) => ({ text: b.text, url: b.url }))),
    };
  }
  const data = await fetchTelegramWithRetry("sendMessage", payload, {
    dedupKey: opts.dedupKey,
    chatId: CHAT_ID,
  });
  return { message_id: data.result.message_id, chat_id: String(data.result.chat.id) };
}

async function sendTelegramPhoto(opts: {
  photoUrl: string;
  caption: string;
  buttons?: ButtonsInput;
  silent?: boolean;
  chatId?: string;
  dedupKey?: string;
}) {
  const CHAT_ID = opts.chatId ?? OFFICIAL_CHAT_ID;
  const payload: Record<string, unknown> = {
    chat_id: CHAT_ID,
    photo: opts.photoUrl,
    caption: opts.caption.slice(0, 1024),
    parse_mode: "HTML",
    disable_notification: opts.silent ?? false,
  };
  const rows = normalizeButtons(opts.buttons);
  if (rows) {
    payload.reply_markup = {
      inline_keyboard: rows.map((row) => row.map((b) => ({ text: b.text, url: b.url }))),
    };
  }
  const data = await fetchTelegramWithRetry("sendPhoto", payload, {
    dedupKey: opts.dedupKey,
    chatId: CHAT_ID,
  });
  return { message_id: data.result.message_id, chat_id: String(data.result.chat.id) };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const authError = await requireAdminOrService(req);
  if (authError) return authError;

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY);
  errorLoggerClient = supabase;

  let mode: Mode = "daily";
  let bodyOpts: any = {};
  let triggerLabel: string | undefined;
  try {
    const url = new URL(req.url);
    const q = (url.searchParams.get("mode") as Mode) || null;
    if (q) mode = q;
    if (req.method === "POST") {
      bodyOpts = await req.json().catch(() => ({}));
      if (!q && bodyOpts?.mode) mode = bodyOpts.mode as Mode;
      triggerLabel = bodyOpts?.trigger;
    }
  } catch (_) {}
  currentMode = mode;

  // Inicia run de cron (estruturado)
  const runStartedAt = Date.now();
  const runIso = new Date().toISOString();
  console.log(`[telegram-auto-broadcast] start mode=${mode} trigger=${triggerLabel ?? "manual"} at=${runIso}`);
  let runId: string | null = null;
  try {
    const { data: runRow } = await supabase
      .from("telegram_cron_runs")
      .insert({
        mode,
        trigger: triggerLabel ?? "manual",
        started_at: runIso,
      })
      .select("id")
      .single();
    runId = (runRow as any)?.id ?? null;
  } catch (e) {
    console.error("[telegram-auto-broadcast] failed to insert run row:", e);
  }

  const finalizeRun = async (
    success: boolean,
    extras: { skipped?: boolean; skipReason?: string; errorMessage?: string; result?: any } = {},
  ) => {
    const durationMs = Date.now() - runStartedAt;
    const result = extras.result ?? null;
    const sentCount = Number(result?.sent === true ? (result?.count ?? 1) : (result?.count ?? 0)) || 0;
    console.log(
      `[telegram-auto-broadcast] end mode=${mode} success=${success} duration_ms=${durationMs} sent=${sentCount} skipped=${!!extras.skipped}`,
    );
    if (!runId) return;
    try {
      await supabase
        .from("telegram_cron_runs")
        .update({
          finished_at: new Date().toISOString(),
          duration_ms: durationMs,
          success,
          sent_count: sentCount,
          error_count: success ? 0 : 1,
          skipped: !!extras.skipped,
          skip_reason: extras.skipReason ?? null,
          error_message: extras.errorMessage ?? null,
          result,
        })
        .eq("id", runId);
    } catch (e) {
      console.error("[telegram-auto-broadcast] failed to finalize run:", e);
    }
  };

  try {
    const templates = await loadTemplates(supabase);
    let response: Response;
    if (mode === "daily") response = await handleDaily(supabase, templates);
    else if (mode === "live") response = await handleLive(supabase, templates);
    else if (mode === "results") response = await handleResults(supabase, templates);
    else if (mode === "morning_brief") response = await handleMorningBrief(supabase);
    else if (mode === "teaser_vip") response = await handleTeaserVip(supabase);
    else if (mode === "roi_recap") response = await handleRoiRecap(supabase);
    else if (mode === "mix_analysis") response = await handleMixAnalysis(supabase, bodyOpts);
    else {
      await finalizeRun(false, { errorMessage: "invalid mode" });
      return new Response(JSON.stringify({ error: "invalid mode" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Inspect response body to capture skipped/sent metadata
    let parsed: any = null;
    try {
      const cloned = response.clone();
      parsed = await cloned.json();
    } catch {
      /* ignore */
    }
    const skipped = !!parsed?.skipped;
    await finalizeRun(true, {
      skipped,
      skipReason: typeof parsed?.skipped === "string" ? parsed.skipped : undefined,
      result: parsed,
    });
    return response;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown";
    console.error(`[telegram-auto-broadcast/${mode}]`, msg);
    await finalizeRun(false, { errorMessage: msg });
    return new Response(JSON.stringify({ error: msg, mode }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// ============ DAILY PICKS (once a day) ============
async function handleDaily(
  supabase: ReturnType<typeof createClient>,
  templates: Awaited<ReturnType<typeof loadTemplates>>,
) {
  const today = new Date();
  const dedupKey = `daily:${today.toISOString().slice(0, 10)}`;

  const { data: existing } = await supabase
    .from("telegram_broadcasts")
    .select("id")
    .eq("dedup_key", dedupKey)
    .maybeSingle();
  if (existing) {
    return new Response(JSON.stringify({ skipped: "already sent today" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(today);
  endOfDay.setHours(23, 59, 59, 999);

  // Filtros configuráveis via Admin (tabela telegram_settings).
  const cfg = await loadFilterConfig(supabase, "daily_filters", DEFAULT_DAILY);
  const { data: picks } = await supabase
    .from("predictions")
    .select(
      "id, market_name, probability, odds, justification, category, is_pick_of_day, matches!inner(id, home_team, away_team, home_team_logo, away_team_logo, league, league_logo, match_date, status)",
    )
    .in("category", cfg.allowed_categories)
    .or("is_filtered_out.is.null,is_filtered_out.eq.false")
    .gte("matches.match_date", startOfDay.toISOString())
    .lte("matches.match_date", endOfDay.toISOString())
    .eq("matches.status", "upcoming")
    .gte("probability", cfg.min_probability)
    .order("probability", { ascending: false })
    .limit(cfg.max_picks);

  if (!picks || picks.length === 0) {
    return new Response(JSON.stringify({ skipped: "no picks today" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const dateLabel = today.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
  });

  const digestPicks: DailyDigestPick[] = (picks as any[]).map((p) => {
    const m = p.matches;
    const oracle = buildOracle({
      probability: p.probability,
      odds: p.odds ?? undefined,
      category: p.category,
    });
    return {
      competition: m.league,
      homeTeam: m.home_team,
      awayTeam: m.away_team,
      market: p.market_name,
      probability: p.probability,
      odds: p.odds ?? undefined,
      kickoffLabel: new Date(m.match_date).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      oracle,
      isPickOfDay: !!p.is_pick_of_day,
    };
  });

  const ctaUrl = buildUtmUrl(APP_URL, {
    utm_source: "telegram",
    utm_medium: "signals",
    utm_campaign: `daily_${today.toISOString().slice(0, 10)}`,
  });
  const vipUrl = buildUtmUrl(`${APP_URL}/plans`, {
    utm_source: "telegram",
    utm_medium: "signals",
    utm_campaign: `daily_vip_${today.toISOString().slice(0, 10)}`,
  });

  const digestText = renderDailyDigest(dateLabel, digestPicks, {
    daily: templates.daily,
    dailyItem: templates.dailyItem,
  });
  const digestButtons: TgButton[][] = [
    [{ text: "⚡ Abrir TipsterMax", url: ctaUrl }],
    [{ text: "💎 Entrar VIP", url: vipUrl }],
  ];

  // Render premium card using the TOP pick (Pick of the Day if available, else highest prob)
  let sent: { message_id: number; chat_id: string };
  try {
    const topRow = (picks as any[]).find((x) => x.is_pick_of_day) ?? (picks as any[])[0];
    const tm = topRow.matches;
    const topOracle = buildOracle({
      probability: topRow.probability,
      odds: topRow.odds ?? undefined,
      category: topRow.category,
    });
    const topScore = computeAiScore({
      probability: topRow.probability,
      odds: topRow.odds ?? undefined,
      category: topRow.category,
    });
    const topLight = computeTrafficLight({
      probability: topRow.probability,
      odds: topRow.odds ?? undefined,
      confidence: topOracle.confidence,
    });
    const cardKind: CardPayload["kind"] = topRow.category === "elite_value" ? "elite" : "daily";
    // Derive up to 3 IA insights from probability/EV/odds/category + justification
    const insights: string[] = [];
    if (topOracle.edge != null) {
      const edgePct = (topOracle.edge * 100).toFixed(1);
      insights.push(`Edge de valor estimado em ${topOracle.edge >= 0 ? "+" : ""}${edgePct}% vs mercado`);
    }
    if (topRow.probability >= 75) insights.push("Modelo sinaliza alta confiança no mercado");
    else if (topRow.probability >= 65) insights.push("Confiança sólida sustentada por consenso interno");
    if (topRow.odds && topRow.odds <= 1.80) insights.push("Odd curta — gestão de banca conservadora recomendada");
    else if (topRow.odds && topRow.odds >= 2.20) insights.push("Odd longa — potencial assimétrico de retorno");
    if (topRow.is_pick_of_day) insights.push("Pick of the Day · destaque editorial");
    if (topRow.justification) {
      const j = String(topRow.justification).split(/[.\n]/)[0]?.trim();
      if (j && j.length > 8) insights.push(j);
    }
    const card: CardPayload = {
      kind: cardKind,
      competition: tm.league,
      homeTeam: tm.home_team,
      awayTeam: tm.away_team,
      homeLogo: tm.home_team_logo,
      awayLogo: tm.away_team_logo,
      leagueLogo: tm.league_logo,
      market: topRow.market_name,
      probability: topRow.probability,
      odds: topRow.odds ?? null,
      ev: topOracle.edge,
      kickoffLabel: new Date(tm.match_date).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      score: topScore,
      light: topLight.emoji === "🟢" ? "green" : topLight.emoji === "🔴" ? "red" : "yellow",
      confidenceLabel: topOracle.confidence.toUpperCase(),
      insights: insights.slice(0, 3),
    };
    const { url: photoUrl } = await getOrCreateCardUrl(supabase, card);
    // Telegram caption hard limit is 1024 chars; truncate digest safely
    const caption = digestText.length > 1020 ? digestText.slice(0, 1017) + "…" : digestText;
    sent = await sendTelegramPhoto({
      photoUrl,
      caption,
      buttons: digestButtons,
      dedupKey,
    });
  } catch (err) {
    console.warn("[daily] card render failed, falling back to text:", err);
    sent = await sendTelegram({
      text: digestText,
      buttons: digestButtons,
      dedupKey,
    });
  }

  await supabase.from("telegram_broadcasts").insert({
    kind: "daily",
    dedup_key: dedupKey,
    message_id: sent.message_id,
    chat_id: sent.chat_id,
    payload: { count: picks.length },
  });

  // Mirror to signal_history for analytics
  await supabase.from("telegram_signal_history").insert(
    (picks as any[]).map((p) => ({
      prediction_id: p.id,
      match_id: p.matches?.id ?? null,
      channel_kind: "signals",
      chat_id: sent.chat_id,
      message_id: sent.message_id,
      oracle_consensus: buildOracle({
        probability: p.probability,
        odds: p.odds ?? undefined,
        category: p.category,
      }) as unknown as Record<string, unknown>,
      payload: {
        kind: "daily_digest",
        market: p.market_name,
        probability: p.probability,
      },
    })),
  );

  return new Response(JSON.stringify({ sent: true, count: picks.length }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ============ LIVE ALERTS (every ~5 min) ============
async function handleLive(
  supabase: ReturnType<typeof createClient>,
  templates: Awaited<ReturnType<typeof loadTemplates>>,
) {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString(); // last hour

  const cfg = await loadFilterConfig(supabase, "live_filters", DEFAULT_LIVE);
  const { data: livePicks } = await supabase
    .from("predictions")
    .select(
      "id, market_name, probability, odds, category, matches!inner(id, home_team, away_team, home_team_logo, away_team_logo, league, league_logo, status, elapsed, home_score, away_score)",
    )
    .in("category", cfg.allowed_categories)
    .or("is_filtered_out.is.null,is_filtered_out.eq.false")
    .gte("probability", cfg.min_probability)
    .gte("created_at", since)
    .eq("matches.status", "live")
    .order("probability", { ascending: false })
    .limit(cfg.max_picks);

  if (!livePicks || livePicks.length === 0) {
    return new Response(JSON.stringify({ skipped: "no live picks" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const results: any[] = [];
  for (const p of livePicks as any[]) {
    const dedupKey = `live:${p.id}`;
    const { data: exists } = await supabase
      .from("telegram_broadcasts")
      .select("id")
      .eq("dedup_key", dedupKey)
      .maybeSingle();
    if (exists) continue;

    const m = p.matches;
    const oracle = buildOracle({
      probability: p.probability,
      odds: p.odds ?? undefined,
      category: p.category,
    });
    const aiScore = computeAiScore({
      probability: p.probability,
      odds: p.odds ?? undefined,
      category: p.category,
    });
    const tl = computeTrafficLight({
      probability: p.probability,
      odds: p.odds ?? undefined,
      confidence: oracle.confidence,
    });
    const lightKind: "green" | "yellow" | "red" =
      tl.emoji === "🟢" ? "green" : tl.emoji === "🔴" ? "red" : "yellow";
    const text = renderLiveAlert({
      homeTeam: m.home_team,
      awayTeam: m.away_team,
      homeScore: m.home_score ?? 0,
      awayScore: m.away_score ?? 0,
      elapsed: m.elapsed ?? "?",
      competition: m.league,
      market: p.market_name,
      probability: p.probability,
      odds: p.odds ?? undefined,
      oracle,
    }, templates.live);
    const ctaUrl = buildUtmUrl(APP_URL, {
      utm_source: "telegram",
      utm_medium: "live",
      utm_campaign: `live_${p.id}`,
    });
    const matchUrl = buildUtmUrl(`${APP_URL}/match/${m.id}`, {
      utm_source: "telegram",
      utm_medium: "live",
      utm_campaign: `live_match_${p.id}`,
    });
    const vipUrl = buildUtmUrl(`${APP_URL}/plans`, {
      utm_source: "telegram",
      utm_medium: "live",
      utm_campaign: `live_vip_${p.id}`,
    });
    const liveButtons: TgButton[][] = [
      [
        { text: "📊 Ver análise", url: matchUrl },
        { text: "⚡ Abrir app", url: ctaUrl },
      ],
      [{ text: "💎 Entrar VIP", url: vipUrl }],
    ];
    let sent: { message_id: number; chat_id: string };
    try {
      const card: CardPayload = {
        kind: "live",
        competition: m.league,
        homeTeam: m.home_team,
        awayTeam: m.away_team,
        homeLogo: m.home_team_logo,
        awayLogo: m.away_team_logo,
        leagueLogo: m.league_logo,
        market: p.market_name,
        probability: p.probability,
        odds: p.odds ?? null,
        ev: oracle.edge,
        homeScore: m.home_score ?? 0,
        awayScore: m.away_score ?? 0,
        elapsed: m.elapsed ?? null,
        score: aiScore,
        light: lightKind,
        confidenceLabel: oracle.confidence.toUpperCase(),
        insights: [
          `Sinal ao vivo · ${m.elapsed ?? "?"}' · ${p.probability >= 75 ? "alta convicção" : "valor identificado"}`,
          p.odds ? `Odd corrente @${Number(p.odds).toFixed(2)} · gestão recomendada` : "Mercado dinâmico · janela curta",
          oracle.edge != null ? `Edge ${oracle.edge >= 0 ? "+" : ""}${(oracle.edge * 100).toFixed(1)}% vs mercado` : "Modelo identifica desvio relevante",
        ],
      };
      const { url: photoUrl } = await getOrCreateCardUrl(supabase, card);
      const caption = renderCaptionShort(
        {
          homeTeam: m.home_team,
          awayTeam: m.away_team,
          homeScore: m.home_score ?? 0,
          awayScore: m.away_score ?? 0,
          elapsed: m.elapsed ?? "?",
          competition: m.league,
          market: p.market_name,
          probability: p.probability,
          odds: p.odds ?? undefined,
        } as any,
        "live",
      );
      sent = await sendTelegramPhoto({
        photoUrl,
        caption,
        buttons: liveButtons,
      });
    } catch (err) {
      console.warn("[live] card render failed, falling back to text:", err);
      sent = await sendTelegram({
        text,
        buttons: liveButtons,
      });
    }
    await supabase.from("telegram_broadcasts").insert({
      kind: "live",
      dedup_key: dedupKey,
      message_id: sent.message_id,
      chat_id: sent.chat_id,
      payload: { prediction_id: p.id },
    });
    await supabase.from("telegram_signal_history").insert({
      prediction_id: p.id,
      match_id: m.id ?? null,
      channel_kind: "signals",
      chat_id: sent.chat_id,
      message_id: sent.message_id,
      oracle_consensus: oracle as unknown as Record<string, unknown>,
      payload: { kind: "live_alert", market: p.market_name, probability: p.probability },
    });
    results.push({ prediction_id: p.id, message_id: sent.message_id });
  }

  return new Response(JSON.stringify({ sent: results.length, results }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ============ RESULTS (every ~15 min) ============
async function handleResults(
  supabase: ReturnType<typeof createClient>,
  templates: Awaited<ReturnType<typeof loadTemplates>>,
) {
  const since = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

  const { data: results } = await supabase
    .from("prediction_results")
    .select(
      "id, prediction_id, market_name, was_accurate, predictions!inner(category, odds, is_filtered_out), matches!inner(home_team, away_team, home_team_logo, away_team_logo, home_score, away_score, league, league_logo)",
    )
    .in("predictions.category", ["premium", "elite_value", "recommended"])
    .or("is_filtered_out.is.null,is_filtered_out.eq.false", { foreignTable: "predictions" })
    .gte("calculated_at", since)
    .order("calculated_at", { ascending: false })
    .limit(10);

  if (!results || results.length === 0) {
    return new Response(JSON.stringify({ skipped: "no recent results" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const sentItems: any[] = [];
  for (const r of results as any[]) {
    const dedupKey = `result:${r.id}`;
    const { data: exists } = await supabase
      .from("telegram_broadcasts")
      .select("id")
      .eq("dedup_key", dedupKey)
      .maybeSingle();
    if (exists) continue;

    const m = r.matches;
    const pred = r.predictions;
    const text = renderResultCard({
      homeTeam: m.home_team,
      awayTeam: m.away_team,
      homeScore: m.home_score ?? 0,
      awayScore: m.away_score ?? 0,
      competition: m.league,
      market: r.market_name,
      odds: pred?.odds ?? undefined,
      wasAccurate: !!r.was_accurate,
    }, templates.result);
    const ctaUrl = buildUtmUrl(APP_URL, {
      utm_source: "telegram",
      utm_medium: "results",
      utm_campaign: `result_${r.id}`,
    });
    const vipUrl = buildUtmUrl(`${APP_URL}/plans`, {
      utm_source: "telegram",
      utm_medium: "results",
      utm_campaign: `result_vip_${r.id}`,
    });
    const resultButtons: TgButton[][] = [
      [{ text: "📊 Acompanhar ROI", url: ctaUrl }],
      [{ text: "💎 Entrar VIP", url: vipUrl }],
    ];
    let sent: { message_id: number; chat_id: string };
    try {
      const card: CardPayload = {
        kind: r.was_accurate ? "result_green" : "result_red",
        competition: m.league,
        homeTeam: m.home_team,
        awayTeam: m.away_team,
        homeLogo: m.home_team_logo,
        awayLogo: m.away_team_logo,
        leagueLogo: m.league_logo,
        market: r.market_name,
        probability: 100,
        odds: pred?.odds ?? null,
        homeScore: m.home_score ?? 0,
        awayScore: m.away_score ?? 0,
        score: r.was_accurate ? 100 : 0,
        light: r.was_accurate ? "green" : "red",
        confidenceLabel: r.was_accurate ? "GREEN" : "RED",
      };
      const { url: photoUrl } = await getOrCreateCardUrl(supabase, card);
      const caption = text.length > 1024 ? text.slice(0, 1020) + "…" : text;
      sent = await sendTelegramPhoto({
        photoUrl,
        caption,
        silent: true,
        buttons: resultButtons,
      });
    } catch (err) {
      console.warn("[result] card render failed, falling back to text:", err);
      sent = await sendTelegram({
        text,
        silent: true,
        buttons: resultButtons,
      });
    }
    await supabase.from("telegram_broadcasts").insert({
      kind: "result",
      dedup_key: dedupKey,
      message_id: sent.message_id,
      chat_id: sent.chat_id,
      payload: { result_id: r.id, was_accurate: r.was_accurate },
    });
    sentItems.push({ result_id: r.id });
  }

  return new Response(JSON.stringify({ sent: sentItems.length }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ============ Helpers shared by Wave A modes ============
async function getSubscriberCount(supabase: ReturnType<typeof createClient>): Promise<number> {
  try {
    const { count } = await supabase
      .from("user_roles")
      .select("user_id", { count: "exact", head: true })
      .in("role", ["premium", "elite"]);
    return count ?? 0;
  } catch {
    return 0;
  }
}

// Limiar mínimo de assinantes para mostrar a linha de prova social.
// Abaixo disso, omitimos pra evitar números fracos no canal.
const SOCIAL_PROOF_MIN = 25;
function socialProofLine(subs: number): string {
  if (subs < SOCIAL_PROOF_MIN) return "";
  return `👥 <b>${subs.toLocaleString("pt-BR")}</b> tipsters Elite acompanhando`;
}

// Dispara auto-analyze-matches (gera predições para upcoming) e espera até
// que apareça pelo menos `minElite` picks Elite no dia ou o timeout estoure.
async function ensureElitePicks(
  supabase: ReturnType<typeof createClient>,
  startISO: string,
  minElite = 1,
  timeoutMs = 25_000,
): Promise<number> {
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // dispara em paralelo, não bloqueia se demorar
  const trigger = fetch(`${SUPABASE_URL}/functions/v1/auto-analyze-matches`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SERVICE_KEY}`,
      apikey: SERVICE_KEY,
    },
    body: JSON.stringify({}),
  }).catch((e) => console.warn("[ensureElitePicks] trigger fail:", e));

  const deadline = Date.now() + timeoutMs;
  let last = 0;
  while (Date.now() < deadline) {
    const { count } = await supabase
      .from("predictions")
      .select("id", { count: "exact", head: true })
      .eq("category", "elite_value")
      .or("is_filtered_out.is.null,is_filtered_out.eq.false")
      .gte("created_at", startISO);
    last = count ?? 0;
    if (last >= minElite) break;
    await new Promise((r) => setTimeout(r, 3000));
  }
  // não aguarda trigger; pode continuar em background
  void trigger;
  return last;
}

function brTodayBounds() {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function unitsAndRoi(rows: Array<{ was_accurate: boolean; odds: number | null }>) {
  let units = 0;
  let stake = 0;
  let green = 0;
  let red = 0;
  for (const r of rows) {
    const o = Number(r.odds) || 1.85;
    stake += 1;
    if (r.was_accurate) {
      units += o - 1;
      green += 1;
    } else {
      units -= 1;
      red += 1;
    }
  }
  const roi = stake > 0 ? (units / stake) * 100 : 0;
  return { units, roi, green, red, total: rows.length };
}

// ============ MORNING BRIEF (07:30 BRT) ============
async function handleMorningBrief(supabase: ReturnType<typeof createClient>) {
  const today = new Date();
  const dedupKey = `morning:${today.toISOString().slice(0, 10)}`;
  const { data: existing } = await supabase
    .from("telegram_broadcasts")
    .select("id")
    .eq("dedup_key", dedupKey)
    .maybeSingle();
  if (existing) {
    return new Response(JSON.stringify({ skipped: "already sent" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { start, end } = brTodayBounds();
  const { count: matchCount } = await supabase
    .from("matches")
    .select("id", { count: "exact", head: true })
    .gte("match_date", start.toISOString())
    .lte("match_date", end.toISOString())
    .eq("status", "upcoming");

  const { data: leagues } = await supabase
    .from("matches")
    .select("league")
    .gte("match_date", start.toISOString())
    .lte("match_date", end.toISOString())
    .eq("status", "upcoming")
    .limit(50);

  const topLeagues = Array.from(new Set((leagues ?? []).map((l: any) => l.league))).slice(0, 4);
  let { count: eliteCount } = await supabase
    .from("predictions")
    .select("id", { count: "exact", head: true })
    .eq("category", "elite_value")
    .or("is_filtered_out.is.null,is_filtered_out.eq.false")
    .gte("created_at", start.toISOString());

  // Garante pelo menos 1 pick Elite no radar antes de publicar o brief.
  if ((eliteCount ?? 0) === 0) {
    console.log("[morning_brief] Nenhum pick Elite. Disparando auto-analyze-matches…");
    eliteCount = await ensureElitePicks(supabase, start.toISOString(), 1, 25_000);
  }

  const subs = await getSubscriberCount(supabase);
  const dateLabel = today.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", weekday: "long" });

  const lines = [
    "☀️ <b>BOM DIA, TIPSTERS</b>",
    `<i>${dateLabel}</i>`,
    "",
    `📅 <b>${matchCount ?? 0}</b> jogos no radar hoje`,
    `💎 <b>${eliteCount ?? 0}</b> picks Elite saindo às 09:00`,
    topLeagues.length ? `🏆 Destaques: ${topLeagues.join(" · ")}` : "",
    "",
    "⏰ Próxima janela: <b>09:00 BRT</b> — Pick of the Day",
    "",
    socialProofLine(subs),
  ].filter(Boolean).join("\n");

  const ctaUrl = buildUtmUrl(APP_URL, {
    utm_source: "telegram",
    utm_medium: "morning",
    utm_campaign: `morning_${today.toISOString().slice(0, 10)}`,
  });
  const vipUrl = buildUtmUrl(`${APP_URL}/plans`, {
    utm_source: "telegram",
    utm_medium: "morning",
    utm_campaign: `morning_vip_${today.toISOString().slice(0, 10)}`,
  });

  const sent = await sendTelegram({
    text: lines,
    buttons: [
      [{ text: "📊 Ver agenda completa", url: ctaUrl }],
      [{ text: "💎 Garantir vaga Elite", url: vipUrl }],
    ],
  });

  await supabase.from("telegram_broadcasts").insert({
    kind: "morning",
    dedup_key: dedupKey,
    message_id: sent.message_id,
    chat_id: sent.chat_id,
    payload: { matches: matchCount, elite: eliteCount },
  });

  return new Response(JSON.stringify({ sent: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ============ TEASER VIP (15:00 BRT) ============
async function handleTeaserVip(supabase: ReturnType<typeof createClient>) {
  const today = new Date();
  const dedupKey = `teaser:${today.toISOString().slice(0, 10)}`;
  const { data: existing } = await supabase
    .from("telegram_broadcasts")
    .select("id")
    .eq("dedup_key", dedupKey)
    .maybeSingle();
  if (existing) {
    return new Response(JSON.stringify({ skipped: "already sent" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { start, end } = brTodayBounds();
  let { data: picks } = await supabase
    .from("predictions")
    .select(
      "probability, odds, matches!inner(league, match_date, status)",
    )
    .eq("category", "elite_value")
    .or("is_filtered_out.is.null,is_filtered_out.eq.false")
    .gte("matches.match_date", new Date().toISOString())
    .lte("matches.match_date", end.toISOString())
    .eq("matches.status", "upcoming")
    .gte("probability", 0.75)
    .order("probability", { ascending: false })
    .limit(3);

  // Fallback: high-confidence picks of any category when no elite_value exists
  if (!picks || picks.length === 0) {
    const fb = await supabase
      .from("predictions")
      .select("probability, odds, matches!inner(league, match_date, status)")
      .or("is_filtered_out.is.null,is_filtered_out.eq.false")
      .gte("matches.match_date", new Date().toISOString())
      .lte("matches.match_date", end.toISOString())
      .eq("matches.status", "upcoming")
      .gte("probability", 0.70)
      .order("probability", { ascending: false })
      .limit(3);
    picks = fb.data ?? [];
  }

  if (!picks || picks.length === 0) {
    return new Response(JSON.stringify({ skipped: "no elite picks" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const subs = await getSubscriberCount(supabase);
  const lines = [
    "🔒 <b>RADAR ELITE · ACESSO BLOQUEADO</b>",
    "",
    "Picks identificados pela IA com edge confirmado:",
    "",
    ...(picks as any[]).map((p, i) => {
      const kickoff = new Date(p.matches.match_date).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const pct = p.probability <= 1 ? p.probability * 100 : p.probability;
      return `${i + 1}. 🔒 <b>${p.matches.league}</b> · ${kickoff} · Confiança <b>${Math.round(pct)}%</b>`;
    }),
    "",
    "💎 <b>Mercado e odd liberados apenas para Elite</b>",
    "⏳ Próximos jogos começam em poucas horas",
    "",
    socialProofLine(subs),
  ].filter(Boolean).join("\n");

  const vipUrl = buildUtmUrl(`${APP_URL}/plans`, {
    utm_source: "telegram",
    utm_medium: "teaser",
    utm_campaign: `teaser_${today.toISOString().slice(0, 10)}`,
  });

  const sent = await sendTelegram({
    text: lines,
    buttons: [
      [{ text: "🔓 Desbloquear agora", url: vipUrl }],
      [{ text: "📊 Ver app", url: buildUtmUrl(APP_URL, { utm_source: "telegram", utm_medium: "teaser", utm_campaign: "teaser_app" }) }],
    ],
  });

  await supabase.from("telegram_broadcasts").insert({
    kind: "teaser_vip",
    dedup_key: dedupKey,
    message_id: sent.message_id,
    chat_id: sent.chat_id,
    payload: { count: picks.length },
  });

  return new Response(JSON.stringify({ sent: true, count: picks.length }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ============ ROI RECAP (18:00 e 21:30 BRT) ============
async function handleRoiRecap(supabase: ReturnType<typeof createClient>) {
  const today = new Date();
  const slot = today.getHours() >= 21 ? "final" : "parcial";
  const dedupKey = `roi:${today.toISOString().slice(0, 10)}:${slot}`;
  const { data: existing } = await supabase
    .from("telegram_broadcasts")
    .select("id")
    .eq("dedup_key", dedupKey)
    .maybeSingle();
  if (existing) {
    return new Response(JSON.stringify({ skipped: "already sent" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { start } = brTodayBounds();
  const { data: results } = await supabase
    .from("prediction_results")
    .select("was_accurate, predictions!inner(odds, category, is_filtered_out)")
    .in("predictions.category", ["premium", "elite_value", "recommended"])
    .or("is_filtered_out.is.null,is_filtered_out.eq.false", { foreignTable: "predictions" })
    .gte("calculated_at", start.toISOString());

  const rows = (results ?? []).map((r: any) => ({
    was_accurate: !!r.was_accurate,
    odds: r.predictions?.odds ?? null,
  }));

  if (rows.length === 0) {
    return new Response(JSON.stringify({ skipped: "no results today" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const stats = unitsAndRoi(rows);
  const subs = await getSubscriberCount(supabase);
  const sign = stats.units >= 0 ? "+" : "";
  const emoji = stats.units >= 0 ? "📈" : "📉";

  const lines = [
    slot === "final" ? "✅ <b>FECHAMENTO DO DIA</b>" : "📊 <b>ROI PARCIAL DE HOJE</b>",
    "",
    `${emoji} <b>${sign}${stats.units.toFixed(2)}u</b> · ROI <b>${sign}${stats.roi.toFixed(1)}%</b>`,
    `✅ ${stats.green} GREEN  ·  ❌ ${stats.red} RED  ·  📊 ${stats.total} picks validados`,
    "",
    slot === "final"
      ? "🌙 Amanhã às <b>07:30</b> abrimos a próxima rodada"
      : "🔥 Picks ao vivo continuam saindo nas próximas horas",
    "",
    socialProofLine(subs),
  ].filter(Boolean).join("\n");

  const ctaUrl = buildUtmUrl(APP_URL, {
    utm_source: "telegram",
    utm_medium: "roi",
    utm_campaign: `roi_${slot}_${today.toISOString().slice(0, 10)}`,
  });
  const vipUrl = buildUtmUrl(`${APP_URL}/plans`, {
    utm_source: "telegram",
    utm_medium: "roi",
    utm_campaign: `roi_vip_${slot}`,
  });

  const sent = await sendTelegram({
    text: lines,
    buttons: [
      [{ text: "📈 Ver ROI completo", url: ctaUrl }],
      [{ text: "💎 Entrar Elite", url: vipUrl }],
    ],
    silent: true,
  });

  await supabase.from("telegram_broadcasts").insert({
    kind: "roi_recap",
    dedup_key: dedupKey,
    message_id: sent.message_id,
    chat_id: sent.chat_id,
    payload: { slot, ...stats },
  });

  return new Response(JSON.stringify({ sent: true, stats }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ============ MIX ANALYSIS (one-shot, 7 picks variados) ============
// Mapa de tipos de mercado → palavras-chave (em market_type e market_name)
// NOTA: cartões e handicap removidos por baixa acurácia/cobertura
const MARKET_TYPE_KEYWORDS: Record<string, string[]> = {
  gols:       ["gol", "goal", "over", "under", "mais de", "menos de"],
  escanteios: ["corner", "escanteio", "escant"],
  btts:       ["btts", "ambas", "both teams"],
  resultado:  ["1x2", "result", "match winner", "vencedor", "vitória", "vitoria", "empate", "draw"],
  dupla_chance: ["double chance", "dupla chance", "dupla", "1x ", "x2 ", "12 ", "1x (", "x2 (", "12 ("],
  // aliases legados
  dupla:      ["double chance", "dupla chance", "dupla"],
};

function marketTypeKey(pred: { market_type?: string | null; market_name?: string | null }): string {
  const hay = `${(pred.market_type ?? "")} ${(pred.market_name ?? "")}`.toLowerCase();
  for (const [key, kws] of Object.entries(MARKET_TYPE_KEYWORDS)) {
    if (kws.some((w) => hay.includes(w))) return key;
  }
  return "outros";
}

function pickMatchesMarketTypes(
  pred: { market_type?: string | null; market_name?: string | null },
  selected: string[],
): boolean {
  if (!selected || selected.length === 0) return true;
  const hay = `${(pred.market_type ?? "")} ${(pred.market_name ?? "")}`.toLowerCase();
  return selected.some((k) => {
    const kws = MARKET_TYPE_KEYWORDS[k.toLowerCase()] ?? [k.toLowerCase()];
    return kws.some((w) => hay.includes(w));
  });
}

function classifyRisk(pred: any): "seguros" | "moderados" | "agressivos" {
  const vt = String(pred.value_type ?? "").toLowerCase();
  if (vt.includes("seguro")) return "seguros";
  if (vt.includes("moderado")) return "moderados";
  if (vt.includes("agressivo")) return "agressivos";
  // fallback por probabilidade
  const p = Number(pred.probability ?? 0);
  if (p >= 0.75) return "seguros";
  if (p >= 0.62) return "moderados";
  return "agressivos";
}

type MixPreset = {
  id?: string;
  name?: string;
  league_ids?: string[];
  market_types?: string[];
  total_picks?: number;
  max_per_league?: number;
  min_probability?: number;
  min_odds?: number;
  max_odds?: number;
  time_window_hours?: number;
  risk_mix?: { seguros?: number; moderados?: number; agressivos?: number };
  target_channels?: string[];
};

async function handleMixAnalysis(
  supabase: ReturnType<typeof createClient>,
  opts: {
    preset_id?: string;
    preview_only?: boolean;
    leagues?: string[];
    league_ids?: string[];
    market_types?: string[];
    max_per_league?: number;
    total?: number;
    min_probability?: number;
    min_odds?: number;
    max_odds?: number;
    time_window_hours?: number;
    risk_mix?: { seguros?: number; moderados?: number; agressivos?: number };
    target_channels?: string[];
  } = {},
) {
  // 1) Resolver config: preset > opts > defaults
  let preset: MixPreset = {};
  if (opts.preset_id) {
    const { data } = await supabase
      .from("telegram_mix_presets")
      .select("*")
      .eq("id", opts.preset_id)
      .maybeSingle();
    if (data) preset = data as any;
  }

  const leagueIds: string[] = (opts.league_ids?.length ? opts.league_ids : preset.league_ids) ?? [];
  const marketTypes: string[] = (opts.market_types?.length ? opts.market_types : preset.market_types)
    ?? ["gols", "escanteios", "btts", "dupla_chance", "resultado"];
  const maxPerLeague = Number(opts.max_per_league ?? preset.max_per_league ?? 2);
  const total = Math.max(1, Math.min(15, Number(opts.total ?? preset.total_picks ?? 7)));
  const minProb = Number(opts.min_probability ?? preset.min_probability ?? 0.65);
  const minOdds = Number(opts.min_odds ?? preset.min_odds ?? 1.10);
  const maxOdds = Number(opts.max_odds ?? preset.max_odds ?? 5.00);
  const windowH = Number(opts.time_window_hours ?? preset.time_window_hours ?? 24);
  const riskMix = opts.risk_mix ?? preset.risk_mix ?? { seguros: 4, moderados: 2, agressivos: 1 };
  const targetChannels: string[] = (opts.target_channels?.length ? opts.target_channels : preset.target_channels)
    ?? [OFFICIAL_CHAT_ID];

  // 2) Anti-repetição: pegar match_id+market_name dos broadcasts das últimas 12h
  const since12h = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
  const repeatKeys = new Set<string>();
  try {
    const { data: recent } = await supabase
      .from("telegram_mix_broadcasts")
      .select("picks")
      .gte("sent_at", since12h);
    for (const r of (recent ?? []) as any[]) {
      for (const p of (r.picks ?? []) as any[]) {
        if (p.match_id && p.market_name) {
          repeatKeys.add(`${p.match_id}::${p.market_name}`);
        }
      }
    }
  } catch (_) {}

  // 3) Janela temporal
  const nowIso = new Date().toISOString();
  const endIso = new Date(Date.now() + windowH * 60 * 60 * 1000).toISOString();

  // 4) Query candidatos
  let query = supabase
    .from("predictions")
    .select(
      "id, market_name, market_type, probability, market_odds, odds, quality_score, confidence_level, value_type, risk_level, matches!inner(id, league, league_id, home_team, away_team, match_date, status)",
    )
    .or("is_filtered_out.is.null,is_filtered_out.eq.false")
    .gte("matches.match_date", nowIso)
    .lte("matches.match_date", endIso)
    .eq("matches.status", "upcoming")
    .gte("probability", minProb);

  if (leagueIds.length > 0) {
    query = query.in("matches.league_id", leagueIds);
  }

  const { data: rows } = await query
    .order("quality_score", { ascending: false, nullsFirst: false })
    .order("probability", { ascending: false })
    .limit(200);

  // 5) Selecionar com diversificação e risk_mix
  const seenMatches = new Set<string>();
  const seenLeagues = new Map<string, number>();
  const marketTypeCounts: Record<string, number> = {};
  const riskCounts = { seguros: 0, moderados: 0, agressivos: 0 };
  const riskTargets = {
    seguros: Number(riskMix.seguros ?? 0),
    moderados: Number(riskMix.moderados ?? 0),
    agressivos: Number(riskMix.agressivos ?? 0),
  };

  const candidates = (rows ?? []).filter((r: any) => {
    const odd = Number(r.market_odds ?? r.odds ?? 0);
    if (odd > 0 && (odd < minOdds || odd > maxOdds)) return false;
    if (!pickMatchesMarketTypes(r, marketTypes)) return false;
    const key = `${r.matches.id}::${r.market_name}`;
    if (repeatKeys.has(key)) return false;
    return true;
  });

  const picks: any[] = [];
  // Round-robin por market_type para diversificar
  const buckets: Record<string, any[]> = {};
  for (const c of candidates) {
    const k = marketTypeKey(c);
    (buckets[k] ??= []).push(c);
  }

  const orderedTypes = marketTypes.length > 0 ? marketTypes : Object.keys(buckets);
  let safety = 0;
  while (picks.length < total && safety++ < 200) {
    let added = false;
    for (const mt of orderedTypes) {
      if (picks.length >= total) break;
      const bucket = buckets[mt] ?? [];
      while (bucket.length > 0) {
        const r = bucket.shift();
        const mid = r.matches.id;
        const lg = r.matches.league ?? "—";
        if (seenMatches.has(mid)) continue;
        if ((seenLeagues.get(lg) ?? 0) >= maxPerLeague) continue;
        // respeitar risk_mix (apenas se algum alvo > 0)
        const totalTargets = riskTargets.seguros + riskTargets.moderados + riskTargets.agressivos;
        if (totalTargets > 0) {
          const rk = classifyRisk(r);
          if (riskCounts[rk] >= riskTargets[rk]) continue;
          riskCounts[rk]++;
        }
        picks.push(r);
        seenMatches.add(mid);
        seenLeagues.set(lg, (seenLeagues.get(lg) ?? 0) + 1);
        marketTypeCounts[mt] = (marketTypeCounts[mt] ?? 0) + 1;
        added = true;
        break;
      }
    }
    if (!added) break;
  }

  // Se faltou, completa ignorando risk_mix
  if (picks.length < total) {
    for (const r of candidates) {
      if (picks.length >= total) break;
      const mid = r.matches.id;
      const lg = r.matches.league ?? "—";
      if (seenMatches.has(mid)) continue;
      if ((seenLeagues.get(lg) ?? 0) >= maxPerLeague) continue;
      picks.push(r);
      seenMatches.add(mid);
      seenLeagues.set(lg, (seenLeagues.get(lg) ?? 0) + 1);
    }
  }

  const filters = {
    preset_id: preset.id ?? null,
    preset_name: preset.name ?? null,
    league_ids: leagueIds,
    market_types: marketTypes,
    max_per_league: maxPerLeague,
    total,
    min_probability: minProb,
    min_odds: minOdds,
    max_odds: maxOdds,
    time_window_hours: windowH,
    risk_mix: riskMix,
    target_channels: targetChannels,
  };

  if (picks.length === 0) {
    return new Response(JSON.stringify({ skipped: "no candidates", filters }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // 6) Estatísticas de performance recente para o footer
  let recapLine = "";
  try {
    const { data: last7 } = await supabase
      .from("telegram_mix_broadcasts")
      .select("result_status, roi_pct")
      .neq("result_status", "pending")
      .order("sent_at", { ascending: false })
      .limit(7);
    if (last7 && last7.length > 0) {
      const greens = last7.filter((x: any) => x.result_status === "green").length;
      const reds = last7.filter((x: any) => x.result_status === "red").length;
      const avgRoi = last7.reduce((acc: number, x: any) => acc + Number(x.roi_pct ?? 0), 0) / last7.length;
      recapLine = `📈 Últimos ${last7.length} mixes: ${greens}V ${reds}D · ROI ${avgRoi >= 0 ? "+" : ""}${avgRoi.toFixed(1)}%`;
    }
  } catch (_) {}

  // 7) Numeração do mix (dia)
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  let mixNumber = 1;
  try {
    const { count } = await supabase
      .from("telegram_mix_broadcasts")
      .select("id", { count: "exact", head: true })
      .gte("sent_at", todayStart.toISOString());
    if (typeof count === "number") mixNumber = count + 1;
  } catch (_) {}

  // 8) Calcular odds combinadas
  let combinedOdds = 1;
  let hasAllOdds = true;
  for (const p of picks) {
    const o = Number(p.market_odds ?? p.odds ?? 0);
    if (o > 1) combinedOdds *= o;
    else hasAllOdds = false;
  }

  // 9) Montar mensagem com branding
  const dateStr = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
  const subtitle = preset.name ? `· ${preset.name}` : "· Radar do Dia";
  const lines: string[] = [
    `🎯 <b>MIX TIPSTERMAX #${mixNumber}</b> <i>${subtitle}</i>`,
    `<i>${dateStr} · Seleção quantitativa IA</i>`,
    "━━━━━━━━━━━━━━━━━━",
  ];

  picks.forEach((p, i) => {
    const m = p.matches;
    const kickoff = new Date(m.match_date).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    });
    const probPct = Math.round((p.probability <= 1 ? p.probability * 100 : p.probability));
    const odd = Number(p.market_odds ?? p.odds ?? 0);
    const oddTxt = odd > 1 ? ` @ <b>${odd.toFixed(2)}</b>` : "";
    const probNorm = p.probability <= 1 ? p.probability : p.probability / 100;
    const evDec = calcExpectedValue(probNorm, odd > 1 ? odd : undefined);
    const pickScore = computeAiScore({
      probability: probNorm,
      ev: evDec,
      odds: odd > 1 ? odd : undefined,
      qualityScore: Number(p.quality_score ?? 0),
      category: p.category,
    });
    const pickLight = computeTrafficLight({
      probability: probNorm,
      ev: evDec,
      odds: odd > 1 ? odd : undefined,
    });
    lines.push(
      `<b>${i + 1}.</b> ${pickLight.emoji} <b>${escapeHtml(m.home_team)}</b> vs <b>${escapeHtml(m.away_team)}</b>`,
      `   🏆 ${escapeHtml(m.league)} · ⏰ ${kickoff}`,
      `   💡 <b>${escapeHtml(p.market_name)}</b>${oddTxt} · 🎯 ${probPct}%`,
      `   <code>${renderScoreBar(pickScore, 8)}</code> <b>${pickScore}/100</b>`,
      "",
    );
    (p as any)._aiScore = pickScore;
    (p as any)._evDec = evDec;
    (p as any)._probNorm = probNorm;
  });

  if (hasAllOdds && picks.length > 1) {
    lines.push(`🔥 Odd combinada: <b>${combinedOdds.toFixed(2)}</b>`);
  }

  // Aggregate AI Score + traffic light do MIX
  if (picks.length > 0) {
    const scores = picks.map((p: any) => Number(p._aiScore ?? 0));
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const probsNorm = picks.map((p: any) => Number(p._probNorm ?? 0));
    const combinedProb = probsNorm.reduce((a, b) => a * b, 1); // prob de todas baterem
    const avgEv = picks.reduce((a: number, p: any) => a + Number(p._evDec ?? 0), 0) / picks.length;
    const mixLight = computeTrafficLight({
      probability: combinedProb,
      ev: avgEv,
      confidence: combinedProb >= 0.5 ? "Alta" : combinedProb >= 0.3 ? "Média" : "Baixa",
    });
    lines.push(
      `<b>TIPSTERMAX AI SCORE™</b> · ${mixLight.emoji} <b>${mixLight.label}</b>`,
      `<code>${renderScoreBar(avgScore, 10)}</code> <b>${avgScore}/100</b> · 🧮 Prob. acerto total: <b>${Math.round(combinedProb * 100)}%</b>`,
    );
  }

  if (recapLine) lines.push(recapLine);
  lines.push(
    "━━━━━━━━━━━━━━━━━━",
    "📲 Análises completas + odds atualizadas no app",
    "💎 Desbloqueie picks Elite com edge confirmado",
  );

  const text = lines.join("\n");

  const appUrl = buildUtmUrl(APP_URL, {
    utm_source: "telegram",
    utm_medium: "mix",
    utm_campaign: preset.name ? `mix_${preset.name.toLowerCase().replace(/\s+/g, "_")}` : "mix_analysis",
  });
  const vipUrl = buildUtmUrl(`${APP_URL}/plans`, {
    utm_source: "telegram",
    utm_medium: "mix",
    utm_campaign: "mix_analysis_vip",
  });

  // 10) Preview only — não envia, só retorna
  const picksPayload = picks.map((p: any) => ({
    match_id: p.matches.id,
    prediction_id: p.id,
    home_team: p.matches.home_team,
    away_team: p.matches.away_team,
    league: p.matches.league,
    match_date: p.matches.match_date,
    market_name: p.market_name,
    market_type: p.market_type,
    probability: Number(p.probability),
    odds: Number(p.market_odds ?? p.odds ?? 0),
  }));

  if (opts.preview_only) {
    return new Response(JSON.stringify({
      preview: true,
      count: picks.length,
      mix_number: mixNumber,
      combined_odds: hasAllOdds ? combinedOdds : null,
      filters,
      picks: picksPayload,
      message: text,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  // 11) Envio para cada canal-alvo
  const sends: { chat_id: string; message_id: number | null; error?: string }[] = [];
  for (const chId of targetChannels) {
    try {
      const sent = await sendTelegram({
        chatId: chId,
        text,
        buttons: [
          [{ text: "📊 Abrir análises", url: appUrl }],
          [{ text: "💎 Virar Elite", url: vipUrl }],
        ],
      });
      sends.push({ chat_id: sent.chat_id, message_id: sent.message_id });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error(`[mix_analysis] envio falhou em ${chId}:`, msg);
      sends.push({ chat_id: chId, message_id: null, error: msg });
    }
  }

  // 12) Registrar broadcast (1 por canal)
  for (const s of sends.filter((x) => x.message_id)) {
    await supabase.from("telegram_mix_broadcasts").insert({
      preset_id: preset.id ?? null,
      preset_name: preset.name ?? null,
      picks: picksPayload,
      total_picks: picks.length,
      picks_pending: picks.length,
      chat_id: s.chat_id,
      telegram_message_id: s.message_id,
      combined_odds: hasAllOdds ? combinedOdds : null,
      result_status: "pending",
    });
  }

  // Histórico legado (telegram_broadcasts) — mantém compatibilidade
  if (sends.some((x) => x.message_id)) {
    const first = sends.find((x) => x.message_id)!;
    await supabase.from("telegram_broadcasts").insert({
      kind: "mix_analysis",
      dedup_key: `mix:${new Date().toISOString().slice(0, 16)}:${preset.id ?? "manual"}`,
      message_id: first.message_id,
      chat_id: first.chat_id,
      payload: { count: picks.length, preset_id: preset.id, filters },
    });
  }

  // 13) Atualizar last_run_at do preset
  if (preset.id) {
    await supabase
      .from("telegram_mix_presets")
      .update({ last_run_at: new Date().toISOString() })
      .eq("id", preset.id);
  }

  return new Response(JSON.stringify({
    sent: sends.filter((x) => x.message_id).length,
    failed: sends.filter((x) => !x.message_id).length,
    count: picks.length,
    mix_number: mixNumber,
    combined_odds: hasAllOdds ? combinedOdds : null,
    filters,
    sends,
    preview: text,
  }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}