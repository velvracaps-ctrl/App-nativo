/**
 * Resolve o destino de navegação a partir do payload de uma push notification.
 * Aceita formatos:
 *   { url: "/match/123" }
 *   { route: "/messages" }
 *   { type: "match", matchId: "123" }
 *   { type: "message", userId: "uuid" }
 *   { type: "prediction", matchId: "123" }
 *   { type: "battle", battleId: "uuid" }
 *   { type: "promo" } → /plans
 *   { type: "news", newsId: "slug" } → /news/slug
 */
export const resolvePushRoute = (data: Record<string, any> | undefined | null): string | null => {
  if (!data) return null;

  // 1) URL/route explícita tem prioridade
  const explicit = data.url || data.route || data.deepLink;
  if (typeof explicit === "string" && explicit.startsWith("/")) {
    return explicit;
  }

  const type = String(data.type || data.kind || "").toLowerCase();

  switch (type) {
    case "match":
    case "live":
    case "prediction":
      if (data.matchId || data.match_id)
        return `/match/${data.matchId ?? data.match_id}`;
      return "/";
    case "message":
    case "dm":
    case "chat":
      // Mensagens é uma lista única; futuro: /messages?with=:userId
      return data.userId ? `/messages?with=${data.userId}` : "/messages";
    case "follow":
    case "user":
      return data.userId ? `/user/${data.userId}` : "/community";
    case "battle":
      return data.battleId ? `/community?battle=${data.battleId}` : "/community";
    case "news":
      return data.newsId ? `/news/${data.newsId}` : "/news";
    case "promo":
    case "subscription":
    case "upgrade":
      return "/plans";
    case "result":
    case "wallet":
      return "/dashboard";
    case "achievement":
    case "badge":
      return "/profile";
    default:
      return null;
  }
};