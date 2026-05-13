/**
 * Normalização central de status de partidas.
 *
 * O banco usa valores canônicos em minúsculas: `upcoming` | `live` | `finished` | `postponed` | `cancelled`.
 * Sincronizações externas (API-Football) chegam com códigos como `NS`, `1H`, `2H`, `HT`, `ET`, `BT`,
 * `P`, `FT`, `AET`, `PEN`, `PST`, `CANC`, etc. Um trigger no banco normaliza tudo na escrita, e este
 * módulo expõe as listas usadas em filtros do cliente para garantir que jamais "percamos" um jogo
 * por causa de variação de casing ou código.
 */

export const CANONICAL_LIVE = "live" as const;
export const CANONICAL_UPCOMING = "upcoming" as const;
export const CANONICAL_FINISHED = "finished" as const;
export const CANONICAL_POSTPONED = "postponed" as const;
export const CANONICAL_CANCELLED = "cancelled" as const;

/** Códigos crus da API-Football mapeados para cada estado canônico. */
const API_LIVE = ["LIVE", "1H", "2H", "HT", "ET", "BT", "P", "INT"] as const;
const API_UPCOMING = ["NS", "TBD"] as const;
const API_FINISHED = ["FT", "AET", "PEN", "AWD", "WO"] as const;
const API_POSTPONED = ["PST", "SUSP"] as const;
const API_CANCELLED = ["CANC", "ABD"] as const;

/** Lista completa para usar em `.in("status", LIVE_STATUSES)` — cobre canônico + códigos crus. */
export const LIVE_STATUSES: string[] = [CANONICAL_LIVE, ...API_LIVE];
export const UPCOMING_STATUSES: string[] = [CANONICAL_UPCOMING, "scheduled", ...API_UPCOMING];
export const FINISHED_STATUSES: string[] = [CANONICAL_FINISHED, ...API_FINISHED];
export const POSTPONED_STATUSES: string[] = [CANONICAL_POSTPONED, ...API_POSTPONED];
export const CANCELLED_STATUSES: string[] = [CANONICAL_CANCELLED, ...API_CANCELLED];

/** Status considerados "ainda vão acontecer ou estão acontecendo" — útil para queries do Elite. */
export const ACTIVE_STATUSES: string[] = [...UPCOMING_STATUSES, ...LIVE_STATUSES];

/** Converte qualquer string de status (canônico ou API) para um valor canônico em minúsculas. */
export function normalizeStatus(raw: string | null | undefined): string {
  if (!raw) return CANONICAL_UPCOMING;
  const v = String(raw).trim();
  if (!v) return CANONICAL_UPCOMING;
  const upper = v.toUpperCase();
  if ((API_LIVE as readonly string[]).includes(upper) || upper === "LIVE") return CANONICAL_LIVE;
  if ((API_UPCOMING as readonly string[]).includes(upper)) return CANONICAL_UPCOMING;
  if ((API_FINISHED as readonly string[]).includes(upper)) return CANONICAL_FINISHED;
  if ((API_POSTPONED as readonly string[]).includes(upper)) return CANONICAL_POSTPONED;
  if ((API_CANCELLED as readonly string[]).includes(upper)) return CANONICAL_CANCELLED;
  const lower = v.toLowerCase();
  if (lower === CANONICAL_LIVE) return CANONICAL_LIVE;
  if (lower === CANONICAL_UPCOMING || lower === "scheduled") return CANONICAL_UPCOMING;
  if (lower === CANONICAL_FINISHED || lower === "ended" || lower === "ft") return CANONICAL_FINISHED;
  if (lower === CANONICAL_POSTPONED) return CANONICAL_POSTPONED;
  if (lower === CANONICAL_CANCELLED || lower === "canceled") return CANONICAL_CANCELLED;
  return lower;
}

export const isLive = (s: string | null | undefined) => normalizeStatus(s) === CANONICAL_LIVE;
export const isUpcoming = (s: string | null | undefined) => normalizeStatus(s) === CANONICAL_UPCOMING;
export const isFinished = (s: string | null | undefined) => normalizeStatus(s) === CANONICAL_FINISHED;