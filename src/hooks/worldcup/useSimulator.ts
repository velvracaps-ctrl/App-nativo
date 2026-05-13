import { useState } from "react";

export interface ChampionProbability {
  code: string;
  name: string;
  flag: string;
  probability: number; // 0..100
}

export interface BracketTeam {
  code: string;
  name: string;
  flag: string;
}

export interface BracketMatch {
  id: string;
  round: "R16" | "QF" | "SF" | "F";
  home?: BracketTeam;
  away?: BracketTeam;
  homeScore?: number;
  awayScore?: number;
  winner?: "home" | "away";
}

const TEAMS: BracketTeam[] = [
  { code: "BRA", name: "Brasil", flag: "🇧🇷" },
  { code: "ARG", name: "Argentina", flag: "🇦🇷" },
  { code: "FRA", name: "França", flag: "🇫🇷" },
  { code: "ESP", name: "Espanha", flag: "🇪🇸" },
  { code: "ENG", name: "Inglaterra", flag: "🇬🇧" },
  { code: "GER", name: "Alemanha", flag: "🇩🇪" },
  { code: "POR", name: "Portugal", flag: "🇵🇹" },
  { code: "NED", name: "Holanda", flag: "🇳🇱" },
  { code: "ITA", name: "Itália", flag: "🇮🇹" },
  { code: "BEL", name: "Bélgica", flag: "🇧🇪" },
  { code: "URU", name: "Uruguai", flag: "🇺🇾" },
  { code: "CRO", name: "Croácia", flag: "🇭🇷" },
  { code: "MEX", name: "México", flag: "🇲🇽" },
  { code: "USA", name: "EUA", flag: "🇺🇸" },
  { code: "JPN", name: "Japão", flag: "🇯🇵" },
  { code: "MAR", name: "Marrocos", flag: "🇲🇦" },
];

const CHAMPION_PROBS: ChampionProbability[] = [
  { code: "BRA", name: "Brasil", flag: "🇧🇷", probability: 17.4 },
  { code: "FRA", name: "França", flag: "🇫🇷", probability: 14.8 },
  { code: "ARG", name: "Argentina", flag: "🇦🇷", probability: 13.1 },
  { code: "ESP", name: "Espanha", flag: "🇪🇸", probability: 11.2 },
  { code: "ENG", name: "Inglaterra", flag: "🇬🇧", probability: 9.8 },
  { code: "GER", name: "Alemanha", flag: "🇩🇪", probability: 7.6 },
  { code: "POR", name: "Portugal", flag: "🇵🇹", probability: 6.2 },
  { code: "NED", name: "Holanda", flag: "🇳🇱", probability: 4.9 },
];

function buildBracket(seed: number): BracketMatch[] {
  // deterministic-ish bracket from seed
  const shuffled = [...TEAMS].sort((a, b) => ((a.code.charCodeAt(0) * seed) % 17) - ((b.code.charCodeAt(0) * seed) % 17));
  const r16: BracketMatch[] = [];
  for (let i = 0; i < 8; i++) {
    const home = shuffled[i * 2];
    const away = shuffled[i * 2 + 1];
    const hs = Math.floor((Math.random() * 3));
    const as_ = Math.floor((Math.random() * 3));
    const winner = hs >= as_ ? "home" : "away";
    r16.push({ id: `r16-${i}`, round: "R16", home, away, homeScore: hs, awayScore: as_, winner });
  }
  const qf: BracketMatch[] = [];
  for (let i = 0; i < 4; i++) {
    const a = r16[i * 2];
    const b = r16[i * 2 + 1];
    qf.push({ id: `qf-${i}`, round: "QF", home: a.winner === "home" ? a.home : a.away, away: b.winner === "home" ? b.home : b.away });
  }
  const sf: BracketMatch[] = [
    { id: "sf-0", round: "SF" },
    { id: "sf-1", round: "SF" },
  ];
  const final: BracketMatch[] = [{ id: "f-0", round: "F" }];
  return [...r16, ...qf, ...sf, ...final];
}

export function useSimulator() {
  const [bracket, setBracket] = useState<BracketMatch[]>(() => buildBracket(7));
  const [simulating, setSimulating] = useState(false);

  const runSimulation = () => {
    setSimulating(true);
    setTimeout(() => {
      setBracket(buildBracket(Date.now() % 1000));
      setSimulating(false);
    }, 900);
  };

  return { bracket, championProbabilities: CHAMPION_PROBS, runSimulation, simulating };
}
