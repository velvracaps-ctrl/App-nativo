/**
 * Determina se uma predição já foi RESOLVIDA durante o jogo (acertou ou errou de forma definitiva)
 * para que possa ser ocultada da lista de "predições ativas".
 *
 * Regra de UX pedida pelo usuário: "o que for acertando vai saindo".
 * Também removemos predições que já não podem mais ser revertidas (ex.: Over 1.5 quando já tem 2 gols).
 */

export interface ResolvableMatchState {
  status: string; // 'live' | 'upcoming' | 'finished' | etc
  homeScore?: number;
  awayScore?: number;
  elapsed?: number | null;
  totalCards?: number;
  totalCorners?: number;
  homeTeamName?: string;
  awayTeamName?: string;
}

export type PredictionLiveStatus = "active" | "resolved" | "observing";

export interface PredictionEvaluation {
  status: PredictionLiveStatus;
  /** Motivo (para tooltip/log). Ex: "Dados de cartões indisponíveis" */
  reason?: string;
}

/** Helpers locais */
function hasLiveScore(state: ResolvableMatchState): boolean {
  // Em jogo ao vivo, placar deveria estar definido (mesmo que 0). Se vier undefined, é falta de dado.
  return state.homeScore !== undefined && state.awayScore !== undefined;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function marketMentionsTeam(market: string, teamName?: string): boolean {
  if (!teamName) return false;
  const normalizedTeam = normalizeText(teamName);
  if (!normalizedTeam) return false;

  return new RegExp(`\\b${escapeRegExp(normalizedTeam)}\\b`).test(market);
}

/**
 * Retorna true quando a predição JÁ FOI DECIDIDA (não importa se acertou ou errou)
 * e portanto não deve mais aparecer como "predição ativa" no card.
 *
 * @deprecated Prefira `evaluatePrediction` que distingue "resolvida" de "em observação".
 */
export function isPredictionResolved(
  marketName: string,
  state: ResolvableMatchState,
): boolean {
  return evaluatePrediction(marketName, state).status === "resolved";
}

/**
 * Avalia uma predição para um jogo em andamento e retorna:
 * - `resolved`: já foi decidida (esconder da lista ativa)
 * - `observing`: faltam dados para decidir (mostrar com badge "Em observação")
 * - `active`: continua valendo normalmente
 */
export function evaluatePrediction(
  marketName: string,
  state: ResolvableMatchState,
): PredictionEvaluation {
  if (!marketName) return { status: "active" };
  if (state.status === "upcoming") return { status: "active" };

  const isFinished = state.status === "finished" || state.status === "FT";
  const m = marketName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const scoreAvailable = hasLiveScore(state);
  const home = state.homeScore ?? 0;
  const away = state.awayScore ?? 0;
  const totalGoals = home + away;
  const bothScored = home > 0 && away > 0;

   const isHomeTeamMarket = marketMentionsTeam(m, state.homeTeamName);
   const isAwayTeamMarket = marketMentionsTeam(m, state.awayTeamName);
   const isTeamSpecificGoalsMarket = isHomeTeamMarket || isAwayTeamMarket;
   const teamGoals = isHomeTeamMarket ? home : isAwayTeamMarket ? away : undefined;

  // ---- CARTÕES Over (checa primeiro pois "mais de X cart" também casa com regex de gols) ----
  const cardsOver = m.match(/(?:over|mais de)\s*(\d+(?:\.\d+)?)\s*cart/);
  if (cardsOver) {
    const line = parseFloat(cardsOver[1]);
    if (state.totalCards === undefined) {
      return isFinished
        ? { status: "resolved" }
        : { status: "observing", reason: "Total de cartões indisponível" };
    }
    if (state.totalCards > line) return { status: "resolved" };
    if (isFinished) return { status: "resolved" };
    return { status: "active" };
  }

  // ---- ESCANTEIOS Over ----
  const cornersOver = m.match(/(?:over|mais de)\s*(\d+(?:\.\d+)?)\s*(?:escant|corner)/);
  if (cornersOver) {
    const line = parseFloat(cornersOver[1]);
    if (state.totalCorners === undefined) {
      return isFinished
        ? { status: "resolved" }
        : { status: "observing", reason: "Total de escanteios indisponível" };
    }
    if (state.totalCorners > line) return { status: "resolved" };
    if (isFinished) return { status: "resolved" };
    return { status: "active" };
  }

  // ---- GOLS DE TIME ESPECÍFICO ----
  if (isTeamSpecificGoalsMarket) {
    if (!scoreAvailable || teamGoals === undefined) {
      return isFinished
        ? { status: "resolved" }
        : { status: "observing", reason: "Placar ao vivo indisponível" };
    }

    if (m.includes("marca") || m.includes("marcar")) {
      if (teamGoals > 0) return { status: "resolved" };
      if (isFinished) return { status: "resolved" };
      return { status: "active" };
    }

    const teamOverMatch = m.match(/(?:over|mais de)\s*(\d+(?:\.\d+)?)(?:\s*gols?)?/);
    if (teamOverMatch) {
      const line = parseFloat(teamOverMatch[1]);
      if (teamGoals > line) return { status: "resolved" };
      if (isFinished) return { status: "resolved" };
      return { status: "active" };
    }

    const teamUnderMatch = m.match(/(?:under|menos de)\s*(\d+(?:\.\d+)?)(?:\s*gols?)?/);
    if (teamUnderMatch) {
      const line = parseFloat(teamUnderMatch[1]);
      if (teamGoals > line) return { status: "resolved" };
      if (isFinished) return { status: "resolved" };
      return { status: "active" };
    }
  }

  // ---- GOLS Over/Under ----
  const overMatch = m.match(/(?:over|mais de)\s*(\d+(?:\.\d+)?)/);
  if (overMatch) {
    const line = parseFloat(overMatch[1]);
    if (!scoreAvailable) {
      return isFinished
        ? { status: "resolved" }
        : { status: "observing", reason: "Placar ao vivo indisponível" };
    }
    if (totalGoals > line) return { status: "resolved" };
    return { status: "active" };
  }

  const underMatch = m.match(/(?:under|menos de)\s*(\d+(?:\.\d+)?)/);
  if (underMatch) {
    const line = parseFloat(underMatch[1]);
    if (!scoreAvailable) {
      return isFinished
        ? { status: "resolved" }
        : { status: "observing", reason: "Placar ao vivo indisponível" };
    }
    if (totalGoals > line) return { status: "resolved" };
    if (isFinished) return { status: "resolved" };
    return { status: "active" };
  }

  // ---- AMBAS MARCAM ----
  if (m.includes("ambas marcam") || m.includes("btts")) {
    if (!scoreAvailable) {
      return isFinished
        ? { status: "resolved" }
        : { status: "observing", reason: "Placar ao vivo indisponível" };
    }
    const isNo = /\b(nao|no)\b/.test(m) || m.includes("- nao") || m.includes("- no");
    const isYes = !isNo;
    if (isYes && bothScored) return { status: "resolved" };
    if (isNo && bothScored) return { status: "resolved" };
    if (isFinished) return { status: "resolved" };
    return { status: "active" };
  }

  // ---- TIME MARCA ----
  if (m.includes("casa marca") || m.includes("home marca")) {
    if (!scoreAvailable) {
      return isFinished
        ? { status: "resolved" }
        : { status: "observing", reason: "Placar ao vivo indisponível" };
    }
    if (home > 0) return { status: "resolved" };
    if (isFinished) return { status: "resolved" };
    return { status: "active" };
  }
  if (
    m.includes("fora marca") ||
    m.includes("away marca") ||
    m.includes("visitante marca")
  ) {
    if (!scoreAvailable) {
      return isFinished
        ? { status: "resolved" }
        : { status: "observing", reason: "Placar ao vivo indisponível" };
    }
    if (away > 0) return { status: "resolved" };
    if (isFinished) return { status: "resolved" };
    return { status: "active" };
  }

  // ---- RESULTADO FINAL / DUPLA CHANCE ----
  if (isFinished) return { status: "resolved" };
  return { status: "active" };
}

/**
 * Anota cada predição com seu liveStatus ('active' | 'resolved' | 'observing')
 * e remove apenas as `resolved`. As `observing` permanecem visíveis (com badge).
 * Mantém ao menos 1 predição se TODAS estiverem resolvidas.
 */
export function filterActivePredictions<T extends { market: string }>(
  predictions: T[],
  state: ResolvableMatchState,
): Array<T & { liveStatus: PredictionLiveStatus; liveReason?: string }> {
  const annotated = predictions.map((p) => {
    const ev = evaluatePrediction(p.market, state);
    return { ...p, liveStatus: ev.status, liveReason: ev.reason };
  });
  const active = annotated.filter((p) => p.liveStatus !== "resolved");
  if (active.length === 0 && predictions.length > 0) {
    // Card vazio é pior do que mostrar a predição já batida — preserva a última.
    return annotated.slice(0, 1);
  }
  return active;
}