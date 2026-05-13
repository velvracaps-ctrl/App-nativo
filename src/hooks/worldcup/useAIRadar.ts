export type RadarSeverity = "info" | "watch" | "high" | "critical";

export interface RadarAlert {
  id: string;
  iconKey: string;
  title: string;
  body: string;
  delta?: string;
  severity: RadarSeverity;
  category: "tactical" | "statistical" | "emotional" | "behavioral" | "lineup";
  ts: string;
  matchCode?: string;
}

export const RADAR_ALERTS: RadarAlert[] = [
  { id: "r1", iconKey: "probability", title: "Probabilidade de gol +31%", body: "França nos próximos 10 min — pressão sustentada no terço final.", delta: "+31%", severity: "high", category: "statistical", ts: "agora", matchCode: "FRA·ARG" },
  { id: "r2", iconKey: "tactical", title: "Brasil vulnerável na esquerda", body: "3 cruzamentos perigosos consecutivos pela ala direita alemã.", severity: "watch", category: "tactical", ts: "1m", matchCode: "BRA·GER" },
  { id: "r3", iconKey: "pressure", title: "Instabilidade emocional detectada", body: "Argentina: 2 cartões + reclamações em sequência.", severity: "high", category: "emotional", ts: "2m", matchCode: "FRA·ARG" },
  { id: "r4", iconKey: "energy", title: "Queda de intensidade alemã", body: "Sprints/min caíram 18% nos últimos 6 min.", delta: "-18%", severity: "watch", category: "behavioral", ts: "3m", matchCode: "BRA·GER" },
  { id: "r5", iconKey: "alert", title: "Substituição iminente", body: "Modelo prevê troca tática espanhola até o min 30.", severity: "info", category: "lineup", ts: "4m", matchCode: "ESP·ENG" },
  { id: "r6", iconKey: "momentum", title: "Inversão de momentum", body: "Inglaterra recupera posse e pressiona zona média.", delta: "+12%", severity: "watch", category: "tactical", ts: "5m", matchCode: "ESP·ENG" },
  { id: "r7", iconKey: "narrative", title: "Padrão histórico ativado", body: "Em 71% dos jogos similares, gol nos próximos 8 min.", delta: "71%", severity: "critical", category: "statistical", ts: "6m", matchCode: "FRA·ARG" },
  { id: "r8", iconKey: "chaos", title: "Caos defensivo crescente", body: "Erros não-forçados argentinos triplicaram no 2º tempo.", severity: "high", category: "behavioral", ts: "8m", matchCode: "FRA·ARG" },
];

export function useAIRadar() {
  return { alerts: RADAR_ALERTS };
}
