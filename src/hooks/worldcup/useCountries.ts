export type CountryMood = "rising" | "stable" | "volatile" | "elite";

export interface CountryTeam {
  code: string;
  name: string;
  flag: string;
  group: string;
  fifaRank: number;
  championProb: number; // 0..100
  momentum: number; // 0..100
  emotionalIndex: number; // 0..100
  injuryRisk: number; // 0..100
  tacticalStyle: string;
  keyPlayers: string[];
  mood: CountryMood;
  narrative: string;
}

export const COUNTRIES: CountryTeam[] = [
  { code: "BRA", name: "Brasil", flag: "🇧🇷", group: "A", fifaRank: 3, championProb: 17.4, momentum: 84, emotionalIndex: 72, injuryRisk: 18, tacticalStyle: "Posse alta · transição rápida", keyPlayers: ["Vinicius Jr.", "Rodrygo", "Neymar"], mood: "elite", narrative: "Geração equilibrada com profundidade ofensiva inédita." },
  { code: "ARG", name: "Argentina", flag: "🇦🇷", group: "B", fifaRank: 1, championProb: 13.1, momentum: 76, emotionalIndex: 81, injuryRisk: 22, tacticalStyle: "Compactação central · contra-ataque", keyPlayers: ["Messi", "Álvarez", "Mac Allister"], mood: "elite", narrative: "Defesa do título com identidade tática consolidada." },
  { code: "FRA", name: "França", flag: "🇫🇷", group: "C", fifaRank: 2, championProb: 14.8, momentum: 79, emotionalIndex: 68, injuryRisk: 25, tacticalStyle: "Bloco médio · verticalidade", keyPlayers: ["Mbappé", "Camavinga", "Tchouaméni"], mood: "elite", narrative: "Velocidade ofensiva é a maior arma do ciclo." },
  { code: "ESP", name: "Espanha", flag: "🇪🇸", group: "D", fifaRank: 4, championProb: 11.2, momentum: 71, emotionalIndex: 65, injuryRisk: 19, tacticalStyle: "Tiki-taka moderno · pressão alta", keyPlayers: ["Yamal", "Pedri", "Rodri"], mood: "rising", narrative: "Renovação geracional acelera maturidade tática." },
  { code: "ENG", name: "Inglaterra", flag: "🇬🇧", group: "E", fifaRank: 5, championProb: 9.8, momentum: 65, emotionalIndex: 58, injuryRisk: 21, tacticalStyle: "Posse paciente · ala-bumerangue", keyPlayers: ["Bellingham", "Saka", "Foden"], mood: "stable", narrative: "Talento de sobra; falta convicção em mata-mata." },
  { code: "GER", name: "Alemanha", flag: "🇩🇪", group: "F", fifaRank: 10, championProb: 7.6, momentum: 61, emotionalIndex: 53, injuryRisk: 24, tacticalStyle: "Pressão por gatilhos · 3 centrais", keyPlayers: ["Musiala", "Wirtz", "Havertz"], mood: "volatile", narrative: "Reconstrução tática mostra evolução, mas instável." },
  { code: "POR", name: "Portugal", flag: "🇵🇹", group: "G", fifaRank: 6, championProb: 6.2, momentum: 67, emotionalIndex: 60, injuryRisk: 20, tacticalStyle: "4-3-3 fluido · ala criativa", keyPlayers: ["Bruno Fernandes", "Rafael Leão", "Bernardo Silva"], mood: "stable", narrative: "Elenco profundo com criatividade no terço final." },
  { code: "NED", name: "Holanda", flag: "🇳🇱", group: "H", fifaRank: 7, championProb: 4.9, momentum: 58, emotionalIndex: 55, injuryRisk: 17, tacticalStyle: "3-4-3 posicional", keyPlayers: ["De Jong", "Gakpo", "Reijnders"], mood: "stable", narrative: "Identidade clara, falta finalização recorrente." },
  { code: "ITA", name: "Itália", flag: "🇮🇹", group: "I", fifaRank: 9, championProb: 4.1, momentum: 55, emotionalIndex: 62, injuryRisk: 16, tacticalStyle: "Catenaccio moderno · linha de 5", keyPlayers: ["Barella", "Chiesa", "Frattesi"], mood: "stable", narrative: "Equilíbrio defensivo de elite, gols escassos." },
  { code: "BEL", name: "Bélgica", flag: "🇧🇪", group: "J", fifaRank: 8, championProb: 3.6, momentum: 52, emotionalIndex: 50, injuryRisk: 23, tacticalStyle: "Direto · bolas longas", keyPlayers: ["De Bruyne", "Lukaku", "Doku"], mood: "volatile", narrative: "Geração dourada em transição geracional." },
  { code: "URU", name: "Uruguai", flag: "🇺🇾", group: "K", fifaRank: 11, championProb: 3.2, momentum: 64, emotionalIndex: 70, injuryRisk: 19, tacticalStyle: "Garra · pressão coletiva", keyPlayers: ["Valverde", "Nuñez", "Pellistri"], mood: "rising", narrative: "Renovação inteligente sob Bielsa eleva nível." },
  { code: "CRO", name: "Croácia", flag: "🇭🇷", group: "L", fifaRank: 12, championProb: 2.5, momentum: 49, emotionalIndex: 67, injuryRisk: 26, tacticalStyle: "Posse cadenciada · meio cerebral", keyPlayers: ["Modrić", "Kovačić", "Sosa"], mood: "stable", narrative: "Veteranismo técnico, vulnerabilidade física." },
];

export function useCountries() {
  return { teams: COUNTRIES };
}

export function useCountry(code?: string) {
  return COUNTRIES.find((t) => t.code.toLowerCase() === code?.toLowerCase());
}
