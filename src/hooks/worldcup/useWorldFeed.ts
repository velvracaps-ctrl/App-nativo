export type FeedKind = "insight" | "tactical" | "stat" | "highlight" | "trend" | "ai_pick";

export interface FeedItem {
  id: string;
  kind: FeedKind;
  title: string;
  body: string;
  meta: string;
  accent: "primary" | "amber" | "rose" | "sky" | "violet";
  iconKey: string;
}

const ITEMS: FeedItem[] = [
  { id: "f1", kind: "ai_pick", iconKey: "aicore", title: "Pick IA do dia", body: "França vence Argentina por margem mínima — 64% de confiança baseado em 12 fatores.", meta: "TipsterMax Intelligence · há 2 min", accent: "primary" },
  { id: "f2", kind: "tactical", iconKey: "tactical", title: "Leitura tática: Brasil 4-2-3-1", body: "Triângulo central comprime saída de bola alemã. Eficácia projetada: 78%.", meta: "Análise tática · há 5 min", accent: "sky" },
  { id: "f3", kind: "stat", iconKey: "probability", title: "Estatística viral", body: "Jogos com xG superior a 2.0 no 1º tempo terminam em over 2.5 em 81% dos casos.", meta: "Tendência global · há 12 min", accent: "amber" },
  { id: "f4", kind: "highlight", iconKey: "highlights", title: "Momento decisivo", body: "Mbappé acelera 32km/h em arrancada que mudou o jogo no min 64.", meta: "Replay · há 15 min", accent: "rose" },
  { id: "f5", kind: "trend", iconKey: "global", title: "Tendência mundial", body: "Brasil bicampeão sobe 4 posições nos modelos preditivos em 24h.", meta: "Trend feed · há 22 min", accent: "violet" },
  { id: "f6", kind: "insight", iconKey: "momentum", title: "Insight de momentum", body: "Quando o momentum supera 70 por 3 min, gol ocorre em 47% dos cenários históricos.", meta: "Insight IA · há 35 min", accent: "primary" },
  { id: "f7", kind: "ai_pick", iconKey: "aicore", title: "Underdog em alta", body: "Marrocos tem caminho favorável até as quartas — probabilidade dobrou em 2 dias.", meta: "TipsterMax Intelligence · há 1h", accent: "amber" },
  { id: "f8", kind: "tactical", iconKey: "tactical", title: "Padrão defensivo italiano", body: "Linha de 5 reduz xG adversário em 41% em jogos de mata-mata.", meta: "Análise tática · há 1h", accent: "sky" },
];

export function useWorldFeed() {
  return { items: ITEMS };
}
