import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/telegram";
const OFFICIAL_CHAT_ID = "-1003237997116";

type Action =
  | "getChatInfo"
  | "setTitle"
  | "setDescription"
  | "setPhoto"
  | "pinMessage"
  | "unpinAll"
  | "applyAll";

interface Body {
  action: Action;
  chat_id?: string | number;
  title?: string;
  description?: string;
  photo_url?: string;
  pin_text?: string;
  pin_disable_notification?: boolean;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function tg(
  method: string,
  payload: Record<string, unknown>,
  keys: { LOVABLE_API_KEY: string; TELEGRAM_API_KEY: string },
) {
  const res = await fetch(`${GATEWAY_URL}/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${keys.LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": keys.TELEGRAM_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    throw new Error(
      `Telegram ${method} failed [${res.status}]: ${JSON.stringify(data)}`,
    );
  }
  return data.result;
}

async function tgMultipart(
  method: string,
  form: FormData,
  keys: { LOVABLE_API_KEY: string; TELEGRAM_API_KEY: string },
) {
  const res = await fetch(`${GATEWAY_URL}/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${keys.LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": keys.TELEGRAM_API_KEY,
    },
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    throw new Error(
      `Telegram ${method} failed [${res.status}]: ${JSON.stringify(data)}`,
    );
  }
  return data.result;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const TELEGRAM_API_KEY = Deno.env.get("TELEGRAM_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    if (!LOVABLE_API_KEY || !TELEGRAM_API_KEY) {
      return json({ error: "Telegram gateway not configured" }, 500);
    }
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      return json({ error: "Supabase env not configured" }, 500);
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Missing Authorization" }, 401);

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData?.user) return json({ error: "Invalid session" }, 401);

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    if (!isAdmin) return json({ error: "Forbidden: admin only" }, 403);

    const body = (await req.json()) as Body;
    const chatId = body.chat_id ?? OFFICIAL_CHAT_ID;
    const keys = { LOVABLE_API_KEY, TELEGRAM_API_KEY };
    const results: Record<string, unknown> = {};

    const runTitle = async () => {
      if (!body.title) throw new Error("title is required");
      results.title = await tg(
        "setChatTitle",
        { chat_id: chatId, title: body.title.slice(0, 128) },
        keys,
      );
    };

    const runDescription = async () => {
      if (typeof body.description !== "string") {
        throw new Error("description is required");
      }
      results.description = await tg(
        "setChatDescription",
        { chat_id: chatId, description: body.description.slice(0, 255) },
        keys,
      );
    };

    const runPhoto = async () => {
      if (!body.photo_url) throw new Error("photo_url is required");
      const photoRes = await fetch(body.photo_url);
      if (!photoRes.ok) throw new Error(`Photo fetch failed: ${photoRes.status}`);
      const blob = await photoRes.blob();
      if (blob.size > 10 * 1024 * 1024) throw new Error("Photo exceeds 10MB");
      const form = new FormData();
      form.append("chat_id", String(chatId));
      form.append("photo", blob, "channel-photo.jpg");
      results.photo = await tgMultipart("setChatPhoto", form, keys);
    };

    const runPin = async () => {
      if (!body.pin_text) throw new Error("pin_text is required");
      const sent: any = await tg(
        "sendMessage",
        {
          chat_id: chatId,
          text: body.pin_text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        },
        keys,
      );
      await tg(
        "pinChatMessage",
        {
          chat_id: chatId,
          message_id: sent.message_id,
          disable_notification: body.pin_disable_notification ?? true,
        },
        keys,
      );
      results.pin = { message_id: sent.message_id };
    };

    switch (body.action) {
      case "getChatInfo":
        results.chat = await tg("getChat", { chat_id: chatId }, keys);
        break;
      case "setTitle":
        await runTitle();
        break;
      case "setDescription":
        await runDescription();
        break;
      case "setPhoto":
        await runPhoto();
        break;
      case "pinMessage":
        await runPin();
        break;
      case "unpinAll":
        results.unpin = await tg("unpinAllChatMessages", { chat_id: chatId }, keys);
        break;
      case "applyAll": {
        if (body.title) await runTitle();
        if (typeof body.description === "string") await runDescription();
        if (body.photo_url) await runPhoto();
        if (body.pin_text) await runPin();
        break;
      }
      default:
        return json({ error: `Unknown action: ${body.action}` }, 400);
    }

    return json({ ok: true, results });
  } catch (e: any) {
    console.error("[telegram-channel-setup]", e);
    return json({ error: e?.message ?? "Internal error" }, 500);
  }
});
