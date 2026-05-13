import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  renderSignalCard,
  buildOracle,
  computeAiScore,
  computeTrafficLight,
} from "../_shared/telegram-template.ts";
import { getOrCreateCardUrl, type CardPayload } from "../_shared/card-renderer.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/telegram";
const OFFICIAL_CHAT_ID = "-1003237997116";

interface BroadcastBody {
  text: string;
  chat_id?: string | number;
  parse_mode?: "HTML" | "MarkdownV2";
  disable_web_page_preview?: boolean;
  disable_notification?: boolean;
  buttons?: Array<{ text: string; url: string }>;
  button_rows?: Array<Array<{ text: string; url: string }>>;
  // Premium template path (overrides text if provided)
  template?: {
    kind: "signal";
    competition: string;
    homeTeam: string;
    awayTeam: string;
    market: string;
    probability: number;
    odds?: number;
    timing?: "Pre-live" | "Live" | "Early" | "Late";
    kickoffLabel?: string;
    category?: string;
  };
  // Render Wave-2 premium card image (sendPhoto) instead of sendMessage
  card?: {
    kind?: "daily" | "elite" | "live" | "result_green" | "result_red";
    competition: string;
    homeTeam: string;
    awayTeam: string;
    homeLogo?: string | null;
    awayLogo?: string | null;
    market: string;
    probability: number;
    odds?: number | null;
    category?: string;
    kickoffLabel?: string;
    homeScore?: number | null;
    awayScore?: number | null;
    elapsed?: number | string | null;
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const TELEGRAM_API_KEY = Deno.env.get("TELEGRAM_API_KEY");
    const DEFAULT_CHAT_ID = OFFICIAL_CHAT_ID;
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");

    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");
    if (!TELEGRAM_API_KEY) throw new Error("TELEGRAM_API_KEY not configured");
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      throw new Error("Supabase env not configured");
    }

    // Authenticate the caller and require admin role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing Authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Invalid session" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden: admin only" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as BroadcastBody;
    let text = (body.text ?? "").trim();
    if (body.template?.kind === "signal") {
      const t = body.template;
      const oracle = buildOracle({
        probability: t.probability,
        odds: t.odds,
        category: t.category,
      });
      text = renderSignalCard({
        competition: t.competition,
        homeTeam: t.homeTeam,
        awayTeam: t.awayTeam,
        market: t.market,
        probability: t.probability,
        odds: t.odds,
        oracle,
        timing: t.timing,
        kickoffLabel: t.kickoffLabel,
        category: t.category,
      });
    }

    // CARD MODE — sendPhoto with rendered intelligence card
    if (body.card) {
      const c = body.card;
      const oracle = buildOracle({
        probability: c.probability,
        odds: c.odds ?? undefined,
        category: c.category,
      });
      const score = computeAiScore({
        probability: c.probability,
        odds: c.odds ?? undefined,
        category: c.category,
      });
      const tl = computeTrafficLight({
        probability: c.probability,
        odds: c.odds ?? undefined,
        confidence: oracle.confidence,
      });
      const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      const svc = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY ?? SUPABASE_ANON_KEY);
      const payloadCard: CardPayload = {
        kind: c.kind ?? (c.category === "elite_value" ? "elite" : "daily"),
        competition: c.competition,
        homeTeam: c.homeTeam,
        awayTeam: c.awayTeam,
        homeLogo: c.homeLogo ?? null,
        awayLogo: c.awayLogo ?? null,
        market: c.market,
        probability: c.probability,
        odds: c.odds ?? null,
        ev: oracle.edge,
        kickoffLabel: c.kickoffLabel,
        homeScore: c.homeScore ?? null,
        awayScore: c.awayScore ?? null,
        elapsed: c.elapsed ?? null,
        score,
        light: tl.emoji === "🟢" ? "green" : tl.emoji === "🔴" ? "red" : "yellow",
        confidenceLabel: oracle.confidence.toUpperCase(),
      };
      const { url: photoUrl } = await getOrCreateCardUrl(svc, payloadCard);
      const captionText = text || `🧪 <b>Teste card premium</b>\n${c.homeTeam} vs ${c.awayTeam}`;
      const photoPayload: Record<string, unknown> = {
        chat_id: body.chat_id ?? DEFAULT_CHAT_ID,
        photo: photoUrl,
        caption: captionText.slice(0, 1024),
        parse_mode: body.parse_mode ?? "HTML",
        disable_notification: body.disable_notification ?? false,
      };
      if (body.button_rows?.length) {
        photoPayload.reply_markup = {
          inline_keyboard: body.button_rows.map((row) =>
            row.map((b) => ({ text: b.text, url: b.url })),
          ),
        };
      } else if (body.buttons?.length) {
        photoPayload.reply_markup = {
          inline_keyboard: [body.buttons.map((b) => ({ text: b.text, url: b.url }))],
        };
      }
      const tgRes = await fetch(`${GATEWAY_URL}/sendPhoto`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "X-Connection-Api-Key": TELEGRAM_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(photoPayload),
      });
      const tgData = await tgRes.json();
      if (!tgRes.ok || !tgData.ok) {
        console.error("[telegram-broadcast/card] error:", tgData);
        return new Response(
          JSON.stringify({ error: "telegram_api_failed", status: tgRes.status, details: tgData }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify({ success: true, mode: "card", message_id: tgData.result?.message_id, photo_url: photoUrl }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (!text) {
      return new Response(JSON.stringify({ error: "text is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (text.length > 4096) {
      return new Response(
        JSON.stringify({ error: "text exceeds 4096 chars (Telegram limit)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const chatId = body.chat_id ?? DEFAULT_CHAT_ID;
    if (!chatId) {
      return new Response(
        JSON.stringify({ error: "chat_id missing and TELEGRAM_CHAT_ID not set" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const payload: Record<string, unknown> = {
      chat_id: chatId,
      text,
      parse_mode: body.parse_mode ?? "HTML",
      disable_web_page_preview: body.disable_web_page_preview ?? false,
      disable_notification: body.disable_notification ?? false,
    };

    if (body.button_rows && body.button_rows.length > 0) {
      payload.reply_markup = {
        inline_keyboard: body.button_rows.map((row) =>
          row.map((b) => ({ text: b.text, url: b.url })),
        ),
      };
    } else if (body.buttons && body.buttons.length > 0) {
      payload.reply_markup = {
        inline_keyboard: [body.buttons.map((b) => ({ text: b.text, url: b.url }))],
      };
    }

    const tgRes = await fetch(`${GATEWAY_URL}/sendMessage`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": TELEGRAM_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const tgData = await tgRes.json();
    if (!tgRes.ok || !tgData.ok) {
      console.error("Telegram error:", tgData);
      return new Response(
        JSON.stringify({
          error: "telegram_api_failed",
          status: tgRes.status,
          details: tgData,
        }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message_id: tgData.result?.message_id,
        chat: tgData.result?.chat,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown error";
    console.error("telegram-broadcast error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});