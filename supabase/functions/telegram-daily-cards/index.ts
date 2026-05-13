import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/telegram";
const AI_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const APP_URL = "https://aposta-max-insights.lovable.app";
const OFFICIAL_CHAT_ID = "-1003237997116";
const IMAGE_MODEL = "google/gemini-2.5-flash-image";
const TEXT_MODEL = "openai/gpt-5-mini";

type ThemeId =
  | "morning_brief"
  | "pick_teaser"
  | "stat_curiosity"
  | "live_edge"
  | "myth_vs_fact"
  | "roi_recap"
  | "vip_teaser";

type ThemeDef = {
  id: ThemeId;
  slot: number; // hour-of-day (BRT)
  label: string;
  emoji: string;
  hookHint: string;
  visualHint: string;
};

// 7 temas distribuídos das 8h às 22h (slot a cada ~2h)
const THEMES: ThemeDef[] = [
  {
    id: "morning_brief",
    slot: 8,
    label: "Morning Brief",
    emoji: "🌅",
    hookHint: "Resumo institucional e top jogos do dia, ar de 'abertura de sessão'",
    visualHint:
      "abstract sunrise over a stadium silhouette, dark navy sky #0E1117 fading to deep emerald, faint grid overlay, premium broadcast vibe",
  },
  {
    id: "pick_teaser",
    slot: 11,
    label: "Pick of the Day teaser",
    emoji: "💎",
    hookHint: "Provoca curiosidade sobre um pick de altíssimo edge, sem revelar o mercado exato",
    visualHint:
      "macro shot of a glowing emerald gem floating over a dark tactical board, subtle data lines and trajectories, cinematic depth",
  },
  {
    id: "stat_curiosity",
    slot: 14,
    label: "Curiosidade estatística",
    emoji: "📊",
    hookHint: "Stat insólita ou contraintuitiva sobre um confronto do dia",
    visualHint:
      "minimal infographic aesthetic: floating numerical glyphs, neon emerald accents on deep navy background, slight chromatic aberration",
  },
  {
    id: "live_edge",
    slot: 16,
    label: "Live Edge",
    emoji: "🔴",
    hookHint: "Sinaliza oportunidade de live betting que abriu agora ou em breve",
    visualHint:
      "high contrast scene of a stadium under floodlights at night, motion blur on a player silhouette, red live indicator pulse, premium ESPN-style",
  },
  {
    id: "myth_vs_fact",
    slot: 18,
    label: "Mito vs Verdade",
    emoji: "🧠",
    hookHint: "Desmonta um mito popular do mercado de apostas com dado real",
    visualHint:
      "split composition: left side dim with a fading question mark, right side bright with an emerald checkmark, editorial Bloomberg-style typography hint",
  },
  {
    id: "roi_recap",
    slot: 20,
    label: "ROI Recap",
    emoji: "📈",
    hookHint: "Resumo de performance dos últimos picks (acertos, ROI estimado)",
    visualHint:
      "abstract upward trend line glowing emerald against deep navy, candle chart silhouette, subtle particle trail, premium fintech aesthetic",
  },
  {
    id: "vip_teaser",
    slot: 22,
    label: "VIP Teaser",
    emoji: "👑",
    hookHint: "Convite para o canal Elite, mostrando exclusividade sem ser agressivo",
    visualHint:
      "luxury matte black scene with a single emerald geometric badge floating, subtle gold rim light, cinematic premium",
  },
];

function pickThemeBySlot(): ThemeDef {
  // Hora do Brasil (UTC-3)
  const nowUtc = new Date();
  const brHour = (nowUtc.getUTCHours() - 3 + 24) % 24;
  // Escolhe o tema com slot mais próximo (não maior que a hora atual)
  let chosen = THEMES[0];
  for (const t of THEMES) {
    if (t.slot <= brHour) chosen = t;
  }
  return chosen;
}

function todayBR(): string {
  const nowUtc = new Date();
  const br = new Date(nowUtc.getTime() - 3 * 60 * 60 * 1000);
  return br.toISOString().slice(0, 10);
}

async function fetchContext(supabase: ReturnType<typeof createClient>, theme: ThemeId) {
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date();
  dayEnd.setHours(23, 59, 59, 999);

  // Picks recomendados de hoje (top 5)
  const { data: picks } = await supabase
    .from("predictions")
    .select(
      "market_name, probability, odds, category, matches!inner(home_team, away_team, league, match_date, status)",
    )
    .in("category", ["premium", "elite_value", "recommended"])
    .or("is_filtered_out.is.null,is_filtered_out.eq.false")
    .gte("matches.match_date", dayStart.toISOString())
    .lte("matches.match_date", dayEnd.toISOString())
    .order("probability", { ascending: false })
    .limit(5);

  // Acurácia recente (24h) para roi_recap
  let accuracy: { total: number; correct: number; pct: number } | null = null;
  if (theme === "roi_recap") {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: results } = await supabase
      .from("prediction_results")
      .select("was_accurate")
      .gte("calculated_at", since);
    if (results && results.length) {
      const total = results.length;
      const correct = results.filter((r: any) => r.was_accurate).length;
      accuracy = { total, correct, pct: Math.round((correct / total) * 100) };
    }
  }

  return {
    picks: (picks ?? []).map((p: any) => ({
      home: p.matches?.home_team,
      away: p.matches?.away_team,
      league: p.matches?.league,
      market: p.market_name,
      probability: p.probability,
      odds: p.odds,
      category: p.category,
    })),
    accuracy,
  };
}

async function callTextAI(systemPrompt: string, userPrompt: string): Promise<{ caption: string; image_prompt: string }> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
  const res = await fetch(AI_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: TEXT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "build_card",
            description: "Generate the Telegram caption + the image generation prompt for a TipsterMax branded card.",
            parameters: {
              type: "object",
              properties: {
                caption: {
                  type: "string",
                  description:
                    "Telegram HTML caption in pt-BR, max 900 chars. Use <b>, <i>, line breaks, emojis. Hook in first line. End with subtle TipsterMax brand line.",
                },
                image_prompt: {
                  type: "string",
                  description:
                    "English visual prompt for Gemini Nano Banana. Premium dark sports broadcast aesthetic, no text in image (or at most a subtle 'TipsterMax' wordmark in the corner). 1080x1080 vibe.",
                },
              },
              required: ["caption", "image_prompt"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "build_card" } },
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`text AI [${res.status}]: ${t.slice(0, 300)}`);
  }
  const data = await res.json();
  const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
  if (!args) throw new Error("text AI: missing tool_calls arguments");
  const parsed = JSON.parse(args);
  return { caption: String(parsed.caption ?? ""), image_prompt: String(parsed.image_prompt ?? "") };
}

async function callImageAI(prompt: string): Promise<Uint8Array> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
  const res = await fetch(AI_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: IMAGE_MODEL,
      messages: [{ role: "user", content: prompt }],
      modalities: ["image", "text"],
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`image AI [${res.status}]: ${t.slice(0, 300)}`);
  }
  const data = await res.json();
  const url: string | undefined = data?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!url) throw new Error("image AI: no image returned");
  // Pode vir como data:image/png;base64,... ou URL http
  if (url.startsWith("data:")) {
    const b64 = url.split(",", 2)[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  const r = await fetch(url);
  return new Uint8Array(await r.arrayBuffer());
}

async function uploadImage(
  supabase: ReturnType<typeof createClient>,
  bytes: Uint8Array,
  date: string,
  theme: ThemeId,
): Promise<string> {
  const path = `daily/${date}-${theme}.png`;
  const bucket = supabase.storage.from("telegram-cards");
  const { error } = await bucket.upload(path, bytes, {
    contentType: "image/png",
    upsert: true,
    cacheControl: "86400",
  });
  if (error) throw error;
  const { data: pub } = bucket.getPublicUrl(path);
  return pub.publicUrl;
}

async function sendTelegramPhotoWithRetry(opts: {
  photoUrl: string;
  caption: string;
  buttons?: { text: string; url: string }[][];
  chatId?: string;
}) {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
  const TELEGRAM_API_KEY = Deno.env.get("TELEGRAM_API_KEY")!;
  const chatId = opts.chatId ?? OFFICIAL_CHAT_ID;
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    photo: opts.photoUrl,
    caption: opts.caption.slice(0, 1024),
    parse_mode: "HTML",
  };
  if (opts.buttons) {
    payload.reply_markup = {
      inline_keyboard: opts.buttons.map((row) => row.map((b) => ({ text: b.text, url: b.url }))),
    };
  }

  let lastErr = "unknown";
  let lastStatus: number | undefined;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(`${GATEWAY_URL}/sendPhoto`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "X-Connection-Api-Key": TELEGRAM_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data as any)?.ok) {
        return {
          message_id: (data as any).result.message_id as number,
          chat_id: String((data as any).result.chat.id),
        };
      }
      lastStatus = res.status;
      lastErr = `[${res.status}] ${JSON.stringify(data).slice(0, 240)}`;
      const retryAfter = Number((data as any)?.parameters?.retry_after) || undefined;
      const retriable = res.status === 429 || res.status >= 500;
      if (!retriable || attempt === 4) break;
      const backoff = retryAfter ? retryAfter * 1000 : 500 * Math.pow(2, attempt - 1);
      await new Promise((r) => setTimeout(r, backoff));
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
      if (attempt === 4) break;
      await new Promise((r) => setTimeout(r, 500 * Math.pow(2, attempt - 1)));
    }
  }
  throw new Error(`telegram sendPhoto failed: ${lastErr} (last=${lastStatus ?? "n/a"})`);
}

function buildSystemPrompt(theme: ThemeDef) {
  return [
    "Você é o copywriter chefe da TipsterMax, marca premium de inteligência esportiva (NÃO é casa de apostas).",
    "Tom: confiante, sofisticado, próximo, em pt-BR. Estilo 'American Premium' (ESPN/Bloomberg).",
    "NUNCA prometa lucro, nunca incentive aposta com dinheiro real, nunca use linguagem agressiva.",
    "Sempre encerre com uma micro-assinatura discreta tipo: '— TipsterMax · Inteligência > Palpite'.",
    `Tema atual: ${theme.label} ${theme.emoji}. Intenção: ${theme.hookHint}.`,
  ].join("\n");
}

function buildUserPrompt(theme: ThemeDef, ctx: Awaited<ReturnType<typeof fetchContext>>) {
  const picksTxt = ctx.picks.length
    ? ctx.picks
        .map(
          (p, i) =>
            `${i + 1}. ${p.home} vs ${p.away} (${p.league}) — ${p.market} · prob ${p.probability}% · odd ${
              p.odds ?? "—"
            } · cat ${p.category}`,
        )
        .join("\n")
    : "Sem picks recomendados disponíveis no momento.";
  const accTxt = ctx.accuracy
    ? `Acurácia 24h: ${ctx.accuracy.correct}/${ctx.accuracy.total} (${ctx.accuracy.pct}%).`
    : "Sem dados de acurácia recentes.";

  return [
    `Crie 1 post de Telegram do tipo "${theme.label}" para hoje.`,
    "Regras de caption:",
    "- pt-BR, no máximo 900 caracteres no total (limite hard do Telegram caption).",
    "- Comece com um HOOK forte (1 linha em <b>).",
    "- Use HTML básico do Telegram: <b>, <i>, quebras de linha. Sem listas markdown.",
    "- 2 a 4 emojis no total, com bom gosto.",
    "- Termine com a micro-assinatura TipsterMax.",
    "Regras do image_prompt (Gemini Nano Banana):",
    "- Inglês, ~80–120 palavras.",
    `- Estética base: ${theme.visualHint}.`,
    "- Paleta TipsterMax: deep navy #0E1117, emerald #10B981 accents, leve grain cinematográfico.",
    "- Quadrado 1080x1080. SEM texto na imagem (o texto vai na caption).",
    "- Evite logos de times reais, evite rostos de jogadores reais.",
    "",
    "Contexto disponível:",
    picksTxt,
    accTxt,
  ].join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

  let body: any = {};
  try {
    if (req.method === "POST") body = await req.json().catch(() => ({}));
  } catch (_) {}

  // theme override (manual) ou detecta pelo slot atual
  const requestedTheme = body?.theme as ThemeId | undefined;
  const force = !!body?.force;
  const theme: ThemeDef =
    (requestedTheme && THEMES.find((t) => t.id === requestedTheme)) || pickThemeBySlot();

  const date = todayBR();
  console.log(`[telegram-daily-cards] start theme=${theme.id} date=${date} force=${force}`);

  // Dedup: só envia 1 vez por (date, theme), salvo se force=true
  if (!force) {
    const { data: existing } = await supabase
      .from("telegram_daily_cards")
      .select("id, status")
      .eq("card_date", date)
      .eq("theme", theme.id)
      .maybeSingle();
    if (existing && (existing as any).status === "sent") {
      return new Response(
        JSON.stringify({ skipped: "already sent today", theme: theme.id, date }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
  }

  // cria/atualiza linha pending
  const { data: row } = await supabase
    .from("telegram_daily_cards")
    .upsert(
      { card_date: date, theme: theme.id, slot_hour: theme.slot, status: "pending" },
      { onConflict: "card_date,theme" },
    )
    .select("id")
    .single();
  const rowId = (row as any)?.id;

  try {
    const ctx = await fetchContext(supabase, theme.id);
    const system = buildSystemPrompt(theme);
    const user = buildUserPrompt(theme, ctx);
    const { caption, image_prompt } = await callTextAI(system, user);
    const finalCaption = caption.trim();
    const finalImagePrompt = image_prompt.trim();

    const imgBytes = await callImageAI(finalImagePrompt);
    const imageUrl = await uploadImage(supabase, imgBytes, date, theme.id);

    const ctaUrl = `${APP_URL}?utm_source=telegram&utm_medium=daily_card&utm_campaign=${theme.id}_${date}`;
    const vipUrl = `${APP_URL}/plans?utm_source=telegram&utm_medium=daily_card&utm_campaign=${theme.id}_${date}_vip`;
    const buttons = [
      [{ text: "⚡ Abrir TipsterMax", url: ctaUrl }],
      [{ text: "💎 Conhecer Elite", url: vipUrl }],
    ];

    const sent = await sendTelegramPhotoWithRetry({
      photoUrl: imageUrl,
      caption: finalCaption,
      buttons,
    });

    if (rowId) {
      await supabase
        .from("telegram_daily_cards")
        .update({
          image_prompt: finalImagePrompt,
          image_url: imageUrl,
          caption: finalCaption,
          status: "sent",
          telegram_message_id: sent.message_id,
          telegram_chat_id: sent.chat_id,
          sent_at: new Date().toISOString(),
        })
        .eq("id", rowId);
    }

    return new Response(
      JSON.stringify({ sent: true, theme: theme.id, date, image_url: imageUrl, message_id: sent.message_id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown";
    console.error(`[telegram-daily-cards] FAIL theme=${theme.id}`, msg);
    if (rowId) {
      await supabase
        .from("telegram_daily_cards")
        .update({ status: "error", error_message: msg.slice(0, 1000) })
        .eq("id", rowId);
    }
    return new Response(JSON.stringify({ error: msg, theme: theme.id, date }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});