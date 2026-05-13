/**
 * send-push-notification — Envia push notifications via FCM (Android/Web)
 * e APNs (iOS, futuramente via FCM HTTP v1 também).
 *
 * Aceita 3 formas de targeting:
 *  1. user_ids: UUID[] — busca tokens ativos no banco
 *  2. tokens:   string[] — envia direto para tokens específicos
 *  3. audience: 'all' | 'premium' | 'elite' — broadcast (admin only)
 *
 * Body:
 * {
 *   title: string,
 *   body: string,
 *   data?: Record<string, string>,
 *   user_ids?: string[],
 *   tokens?: string[],
 *   audience?: 'all' | 'premium' | 'elite',
 *   url?: string  // deeplink ao tocar
 * }
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  user_ids?: string[];
  tokens?: string[];
  audience?: "all" | "premium" | "elite" | "free";
  url?: string;
}

interface TokenRow {
  user_id: string | null;
  token: string;
  platform: "ios" | "android" | "web";
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const FCM_SERVER_KEY = Deno.env.get("FCM_SERVER_KEY") ?? "";

const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

/** Envia 1 notificação via FCM Legacy HTTP API (suporta tokens FCM e iOS via FCM). */
async function sendViaFCM(
  token: string,
  payload: PushPayload
): Promise<{ ok: boolean; response?: unknown; error?: string; invalid?: boolean }> {
  if (!FCM_SERVER_KEY) {
    return { ok: false, error: "FCM_SERVER_KEY não configurado" };
  }

  const fcmBody = {
    to: token,
    notification: {
      title: payload.title,
      body: payload.body,
      sound: "default",
      badge: 1,
      click_action: payload.url ?? "FLUTTER_NOTIFICATION_CLICK",
    },
    data: {
      ...(payload.data ?? {}),
      ...(payload.url ? { url: payload.url } : {}),
    },
    priority: "high",
  };

  try {
    const res = await fetch("https://fcm.googleapis.com/fcm/send", {
      method: "POST",
      headers: {
        Authorization: `key=${FCM_SERVER_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(fcmBody),
    });
    const json = await res.json();
    const isInvalid =
      json?.results?.[0]?.error === "NotRegistered" ||
      json?.results?.[0]?.error === "InvalidRegistration";
    return { ok: res.ok && json.success === 1, response: json, invalid: isInvalid };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

async function resolveAudienceUserIds(
  audience: NonNullable<PushPayload["audience"]>
): Promise<string[]> {
  if (audience === "all") {
    const { data } = await admin.from("profiles").select("id");
    return (data ?? []).map((r: { id: string }) => r.id);
  }
  if (audience === "free") {
    // Usuários sem premium/elite
    const { data: roles } = await admin
      .from("user_roles")
      .select("user_id")
      .in("role", ["premium", "elite"]);
    const excluded = new Set((roles ?? []).map((r: { user_id: string }) => r.user_id));
    const { data: all } = await admin.from("profiles").select("id");
    return (all ?? [])
      .map((r: { id: string }) => r.id)
      .filter((id: string) => !excluded.has(id));
  }
  // premium ou elite
  const { data } = await admin
    .from("user_roles")
    .select("user_id")
    .eq("role", audience);
  return (data ?? []).map((r: { user_id: string }) => r.user_id);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: PushPayload = await req.json();

    // Validação básica
    if (!payload.title?.trim() || !payload.body?.trim()) {
      return new Response(
        JSON.stringify({ error: "title e body são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // All targeting paths (audience, user_ids, raw tokens) require an
    // authenticated admin OR the service role key (internal cron callers).
    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Autenticação obrigatória" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const token = authHeader.slice("Bearer ".length).trim();
    const isInternal = token === SERVICE_ROLE;
    if (!isInternal) {
      const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: userRes } = await userClient.auth.getUser();
      if (!userRes?.user) {
        return new Response(JSON.stringify({ error: "Sessão inválida" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: isAdmin } = await admin.rpc("has_role", {
        _user_id: userRes.user.id,
        _role: "admin",
      });
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Acesso negado" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Resolver tokens alvo
    let targetTokens: TokenRow[] = [];

    if (payload.tokens?.length) {
      targetTokens = payload.tokens.map((t) => ({
        user_id: null,
        token: t,
        platform: "android" as const,
      }));
    } else {
      let userIds: string[] = payload.user_ids ?? [];
      if (payload.audience) {
        userIds = [...userIds, ...(await resolveAudienceUserIds(payload.audience))];
      }
      userIds = Array.from(new Set(userIds));

      if (userIds.length === 0) {
        return new Response(
          JSON.stringify({ error: "Nenhum destinatário resolvido" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data, error } = await admin.rpc("get_active_push_tokens", {
        p_user_ids: userIds,
      });
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      targetTokens = (data ?? []) as TokenRow[];
    }

    if (targetTokens.length === 0) {
      return new Response(
        JSON.stringify({
          ok: true,
          sent: 0,
          message: "Nenhum dispositivo registrado encontrado",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Disparo em paralelo (limitado)
    const results = await Promise.all(
      targetTokens.map(async (row) => {
        const r = await sendViaFCM(row.token, payload);
        // Marca token inválido como inativo
        if (r.invalid) {
          await admin
            .from("push_tokens")
            .update({ is_active: false })
            .eq("token", row.token);
        } else if (r.ok) {
          await admin
            .from("push_tokens")
            .update({ last_used_at: new Date().toISOString() })
            .eq("token", row.token);
        }
        // Log
        await admin.from("push_notification_log").insert({
          user_id: row.user_id,
          token: row.token,
          platform: row.platform,
          title: payload.title,
          body: payload.body,
          data: payload.data ?? {},
          status: r.invalid ? "invalid_token" : r.ok ? "sent" : "failed",
          provider_response: r.response ?? null,
          error: r.error ?? null,
          sent_at: r.ok ? new Date().toISOString() : null,
        });
        return r;
      })
    );

    const sent = results.filter((r) => r.ok).length;
    const failed = results.length - sent;

    return new Response(
      JSON.stringify({ ok: true, sent, failed, total: results.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
