// Telegram Webhook — TipsterMax Intelligence Bot
// Handles /start onboarding, inline menu, and /link command (account binding).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/telegram";
const APP_URL = "https://aposta-max-insights.lovable.app";

async function deriveSecret(apiKey: string): Promise<string> {
  const data = new TextEncoder().encode(`telegram-webhook:${apiKey}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function safeEqual(a: string | null, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function tg(method: string, body: Record<string, unknown>) {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
  const TELEGRAM_API_KEY = Deno.env.get("TELEGRAM_API_KEY")!;
  const res = await fetch(`${GATEWAY_URL}/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": TELEGRAM_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) console.error(`tg ${method} failed`, res.status, data);
  return data;
}

// ===== Institutional copy (PT-BR) =====

function welcomeMessage(firstName: string): string {
  const name = firstName ? `, <b>${firstName}</b>` : "";
  return [
    `🧭 <b>Bem-vindo${name} ao TipsterMax Intelligence</b>`,
    ``,
    `Você acaba de entrar na rede de inteligência esportiva mais sofisticada da América Latina.`,
    ``,
    `Aqui você recebe sinais validados por <b>5 agentes de IA</b> trabalhando em consenso:`,
    `• <b>Scout</b> — análise de campo e contexto`,
    `• <b>Quant</b> — modelos estatísticos (Poisson, xG, ELO)`,
    `• <b>Maestro</b> — leitura tática e ritmo de jogo`,
    `• <b>Sentinel</b> — risco, volatilidade e value`,
    `• <b>Pulse</b> — pulso do mercado em tempo real`,
    ``,
    `Cada sinal carrega <b>EV</b>, <b>confiança</b> e <b>consenso</b> calculados pelo nosso Oracle.`,
    ``,
    `Escolha abaixo como deseja começar 👇`,
  ].join("\n");
}

const MAIN_MENU = {
  inline_keyboard: [
    [
      { text: "🎯 Sinal do Dia", callback_data: "menu:daily" },
      { text: "⚡ Ao Vivo", callback_data: "menu:live" },
    ],
    [
      { text: "📊 Performance", callback_data: "menu:performance" },
      { text: "💎 Elite Value", callback_data: "menu:elite" },
    ],
    [
      { text: "🔗 Vincular Conta", callback_data: "menu:link" },
      { text: "⚙️ Preferências", callback_data: "menu:prefs" },
    ],
    [
      { text: "🌐 Abrir o App", url: `${APP_URL}/?utm_source=telegram&utm_medium=bot&utm_campaign=onboarding` },
    ],
  ],
};

const PREFS_MENU = {
  inline_keyboard: [
    [
      { text: "⚽ Futebol", callback_data: "pref:sport:football" },
      { text: "🏀 Basquete", callback_data: "pref:sport:basketball" },
    ],
    [
      { text: "📈 Alto Valor", callback_data: "pref:filter:high_value" },
      { text: "🔒 Baixo Risco", callback_data: "pref:filter:low_risk" },
    ],
    [{ text: "← Voltar", callback_data: "menu:home" }],
  ],
};

function tierBadge(tier: string): string {
  if (tier === "elite") return "💎 Elite";
  if (tier === "premium") return "⭐ Premium";
  return "🆓 Free";
}

// ===== DB helpers =====

async function upsertTelegramUser(
  supabase: ReturnType<typeof createClient>,
  tgUser: any,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("telegram_users")
    .upsert(
      {
        telegram_id: tgUser.id,
        username: tgUser.username ?? null,
        first_name: tgUser.first_name ?? null,
        language: (tgUser.language_code ?? "pt").slice(0, 2),
        last_active_at: new Date().toISOString(),
      },
      { onConflict: "telegram_id" },
    )
    .select("id")
    .maybeSingle();
  if (error) console.error("upsert telegram_users", error);
  return data?.id ?? null;
}

async function logEvent(
  supabase: ReturnType<typeof createClient>,
  telegramUserId: string | null,
  event: string,
  metadata: Record<string, unknown> = {},
) {
  await supabase.from("telegram_conversion_events").insert({
    telegram_user_id: telegramUserId,
    event,
    metadata,
  });
}

async function getUserTier(
  supabase: ReturnType<typeof createClient>,
  telegramId: number,
): Promise<"free" | "premium" | "elite"> {
  const { data: tgu } = await supabase
    .from("telegram_users")
    .select("app_user_id")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  if (!tgu?.app_user_id) return "free";
  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", tgu.app_user_id);
  const r = (roles ?? []).map((x: any) => x.role);
  if (r.includes("elite") || r.includes("admin")) return "elite";
  if (r.includes("premium")) return "premium";
  return "free";
}

async function syncTier(
  supabase: ReturnType<typeof createClient>,
  telegramId: number,
  tier: "free" | "premium" | "elite",
) {
  await supabase
    .from("telegram_users")
    .update({ tier })
    .eq("telegram_id", telegramId);
}

// ===== Command handlers =====

async function handleStart(
  supabase: ReturnType<typeof createClient>,
  msg: any,
) {
  const chatId = msg.chat.id;
  const tgUser = msg.from;
  const id = await upsertTelegramUser(supabase, tgUser);
  await logEvent(supabase, id, "bot_start", { chat_id: chatId });
  await tg("sendMessage", {
    chat_id: chatId,
    text: welcomeMessage(tgUser.first_name ?? ""),
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: MAIN_MENU,
  });
}

async function handleHelp(chatId: number) {
  const text = [
    `📖 <b>Comandos disponíveis</b>`,
    ``,
    `/start — Menu principal`,
    `/link <code>SEU_EMAIL</code> — Vincular conta TipsterMax`,
    `/status — Ver seu nível (Free / Premium / Elite)`,
    `/prefs — Ajustar preferências de sinais`,
    `/help — Esta mensagem`,
    ``,
    `Dúvidas? <a href="${APP_URL}/suporte">Fale com a equipe</a>.`,
  ].join("\n");
  await tg("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  });
}

async function handleLink(
  supabase: ReturnType<typeof createClient>,
  msg: any,
  args: string,
) {
  const chatId = msg.chat.id;
  const telegramId = msg.from.id;
  const email = args.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    await tg("sendMessage", {
      chat_id: chatId,
      text:
        `🔗 <b>Vincular conta</b>\n\nEnvie:\n<code>/link seu-email@exemplo.com</code>\n\nUse o mesmo e-mail cadastrado no app.`,
      parse_mode: "HTML",
    });
    return;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name")
    .ilike("email", email)
    .maybeSingle();

  if (!profile) {
    await tg("sendMessage", {
      chat_id: chatId,
      text:
        `❌ Não encontramos uma conta com este e-mail.\n\nCrie sua conta gratuita em ${APP_URL} e tente novamente.`,
      parse_mode: "HTML",
    });
    return;
  }

  await supabase
    .from("telegram_users")
    .update({ app_user_id: profile.id })
    .eq("telegram_id", telegramId);

  const tier = await getUserTier(supabase, telegramId);
  await syncTier(supabase, telegramId, tier);

  const { data: tu } = await supabase
    .from("telegram_users")
    .select("id")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  await logEvent(supabase, tu?.id ?? null, "account_linked", {
    app_user_id: profile.id,
    tier,
  });
  await tg("sendMessage", {
    chat_id: chatId,
    text: [
      `✅ <b>Conta vinculada!</b>`,
      ``,
      `Olá, ${profile.full_name || "tipster"} 👋`,
      `Plano atual: <b>${tierBadge(tier)}</b>`,
      ``,
      tier === "free"
        ? `Você receberá amostra dos sinais com 10 min de atraso.\nFaça upgrade para <b>Premium</b> e receba em tempo real.`
        : tier === "premium"
        ? `Você receberá todos os sinais em tempo real. Bem-vindo ao núcleo Premium.`
        : `Acesso <b>Elite</b> liberado. Você terá sinais exclusivos, Value Bets antecipados e canal VIP.`,
    ].join("\n"),
    parse_mode: "HTML",
    reply_markup: MAIN_MENU,
  });
}

async function handleStatus(
  supabase: ReturnType<typeof createClient>,
  msg: any,
) {
  const chatId = msg.chat.id;
  const tier = await getUserTier(supabase, msg.from.id);
  await tg("sendMessage", {
    chat_id: chatId,
    text: `📡 Seu plano: <b>${tierBadge(tier)}</b>`,
    parse_mode: "HTML",
    reply_markup: MAIN_MENU,
  });
}

async function handlePrefs(chatId: number) {
  await tg("sendMessage", {
    chat_id: chatId,
    text:
      `⚙️ <b>Preferências</b>\n\nEscolha os esportes e filtros de sinais que mais combinam com você.`,
    parse_mode: "HTML",
    reply_markup: PREFS_MENU,
  });
}

async function handleCallback(
  supabase: ReturnType<typeof createClient>,
  cb: any,
) {
  const chatId = cb.message.chat.id;
  const telegramId = cb.from.id;
  const data: string = cb.data ?? "";
  await tg("answerCallbackQuery", { callback_query_id: cb.id });
  const { data: tu } = await supabase
    .from("telegram_users")
    .select("id")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  await logEvent(supabase, tu?.id ?? null, "callback", { data });

  if (data === "menu:home") {
    await tg("sendMessage", {
      chat_id: chatId,
      text: welcomeMessage(cb.from.first_name ?? ""),
      parse_mode: "HTML",
      disable_web_page_preview: true,
      reply_markup: MAIN_MENU,
    });
    return;
  }

  if (data === "menu:link") {
    await tg("sendMessage", {
      chat_id: chatId,
      text:
        `🔗 Para vincular sua conta envie:\n<code>/link seu-email@exemplo.com</code>`,
      parse_mode: "HTML",
    });
    return;
  }

  if (data === "menu:prefs") {
    await handlePrefs(chatId);
    return;
  }

  if (data === "menu:performance") {
    await tg("sendMessage", {
      chat_id: chatId,
      text:
        `📊 <b>Performance Oracle</b>\n\nÚltimos 30 dias: acurácia, ROI e CLV acompanhados em tempo real.\n\nAcesse o painel completo no app 👇`,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [[{
          text: "Ver Performance",
          url: `${APP_URL}/performance?utm_source=telegram&utm_medium=bot&utm_campaign=perf`,
        }]],
      },
    });
    return;
  }

  if (data === "menu:daily" || data === "menu:live" || data === "menu:elite") {
    const tier = await getUserTier(supabase, telegramId);
    if (data === "menu:elite" && tier !== "elite") {
      await tg("sendMessage", {
        chat_id: chatId,
        text:
          `💎 <b>Elite Value</b>\n\nSinais com EV ≥ 10% e confiança ≥ 85%, validados pelo Oracle.\n\nDisponível para assinantes Elite.`,
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [[{
            text: "Conhecer o Elite",
            url:
              `${APP_URL}/planos?utm_source=telegram&utm_medium=bot&utm_campaign=elite_lock`,
          }]],
        },
      });
      return;
    }
    const labels: Record<string, string> = {
      "menu:daily": "🎯 Sinal do Dia",
      "menu:live": "⚡ Sinais Ao Vivo",
      "menu:elite": "💎 Elite Value",
    };
    await tg("sendMessage", {
      chat_id: chatId,
      text: [
        `<b>${labels[data]}</b>`,
        ``,
        `Os próximos sinais serão entregues automaticamente neste chat conforme o Oracle validar.`,
        ``,
        tier === "free"
          ? `<i>Você está no plano Free: entrega com atraso de 10 min.</i>`
          : `<i>Entrega em tempo real ativa.</i>`,
      ].join("\n"),
      parse_mode: "HTML",
      reply_markup: MAIN_MENU,
    });
    return;
  }

  if (data.startsWith("pref:")) {
    const [, kind, value] = data.split(":");
    const { data: tuser } = await supabase
      .from("telegram_users")
      .select("id")
      .eq("telegram_id", telegramId)
      .maybeSingle();
    if (tuser?.id) {
      const patch: Record<string, unknown> = { telegram_user_id: tuser.id };
      if (kind === "sport") patch.leagues = [value];
      if (kind === "filter") {
        if (value === "high_value") patch.elite_only = true;
        if (value === "low_risk") patch.min_confidence = 80;
      }
      await supabase
        .from("telegram_preferences")
        .upsert(patch, { onConflict: "telegram_user_id" });
    }
    await tg("sendMessage", {
      chat_id: chatId,
      text: `✅ Preferência salva: <b>${value}</b>`,
      parse_mode: "HTML",
      reply_markup: MAIN_MENU,
    });
  }
}

// ===== Entry =====

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const TELEGRAM_API_KEY = Deno.env.get("TELEGRAM_API_KEY");
  if (!TELEGRAM_API_KEY) {
    return new Response("Misconfigured", { status: 500 });
  }

  // Required: validate Telegram secret header on every request
  const expected = await deriveSecret(TELEGRAM_API_KEY);
  const provided = req.headers.get("X-Telegram-Bot-Api-Secret-Token");
  if (!provided || !safeEqual(provided, expected)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

  let update: any;
  try {
    update = await req.json();
  } catch {
    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    if (update.callback_query) {
      await handleCallback(supabase, update.callback_query);
    } else if (update.message?.text) {
      const msg = update.message;
      const text: string = msg.text.trim();
      await upsertTelegramUser(supabase, msg.from);

      if (text.startsWith("/start")) {
        await handleStart(supabase, msg);
      } else if (text.startsWith("/help")) {
        await handleHelp(msg.chat.id);
      } else if (text.startsWith("/link")) {
        await handleLink(supabase, msg, text.replace(/^\/link(@\S+)?\s*/, ""));
      } else if (text.startsWith("/status")) {
        await handleStatus(supabase, msg);
      } else if (text.startsWith("/prefs")) {
        await handlePrefs(msg.chat.id);
      } else {
        await tg("sendMessage", {
          chat_id: msg.chat.id,
          text:
            `Não entendi 🤔\nUse /start para o menu ou /help para ver os comandos.`,
        });
      }
    }
  } catch (err) {
    console.error("telegram-webhook error", err);
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
