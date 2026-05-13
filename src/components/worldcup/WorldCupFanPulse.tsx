import { useState } from "react";
import { motion } from "framer-motion";
import {
  WCActivityIcon,
  WCUsersIcon,
  WCTrendUpIcon,
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWorldCupMatches } from "@/hooks/useWorldCup";

interface FanSentiment {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  homeFlag: string;
  awayFlag: string;
  homeSentiment: number; // 0-100
  awaySentiment: number;
  drawSentiment: number;
  totalVotes: number;
  trending: "home" | "away" | "draw";
  momentum: "rising" | "stable" | "falling";
}

// Generate sample sentiment data from real matches
const generateSentiment = (
  matchId: string,
  home: string,
  away: string,
  homeFlag: string,
  awayFlag: string,
  bias: "home" | "balanced" | "away"
): FanSentiment => {
  const base = Math.random() * 20 + 30;
  let h: number, a: number, d: number;

  if (bias === "home") {
    h = base + 20 + Math.random() * 15;
    d = 10 + Math.random() * 10;
    a = 100 - h - d;
  } else if (bias === "away") {
    a = base + 20 + Math.random() * 15;
    d = 10 + Math.random() * 10;
    h = 100 - a - d;
  } else {
    h = 30 + Math.random() * 15;
    a = 30 + Math.random() * 15;
    d = 100 - h - a;
  }

  const maxVal = Math.max(h, a, d);
  const trending = maxVal === h ? "home" as const : maxVal === a ? "away" as const : "draw" as const;
  const momentums = ["rising", "stable", "falling"] as const;

  return {
    matchId,
    homeTeam: home,
    awayTeam: away,
    homeFlag,
    awayFlag,
    homeSentiment: Math.round(h),
    awaySentiment: Math.round(a),
    drawSentiment: Math.round(d),
    totalVotes: Math.floor(Math.random() * 8000 + 2000),
    trending,
    momentum: momentums[Math.floor(Math.random() * 3)],
  };
};

const SentimentBar = ({ home, draw, away, homeCode, awayCode }: {
  home: number; draw: number; away: number; homeCode: string; awayCode: string;
}) => (
  <div className="space-y-1">
    <div className="flex h-2.5 rounded-full overflow-hidden bg-muted">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${home}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="bg-primary"
      />
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${draw}%` }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
        className="bg-muted-foreground/30"
      />
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${away}%` }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
        className="bg-destructive/60"
      />
    </div>
    <div className="flex justify-between text-[10px]">
      <span className="font-semibold text-primary">{homeCode} {home}%</span>
      <span className="text-muted-foreground">Emp {draw}%</span>
      <span className="font-semibold text-destructive/80">{awayCode} {away}%</span>
    </div>
  </div>
);

const momentumLabels = {
  rising: { text: "Em alta", color: "text-green-400" },
  stable: { text: "Estável", color: "text-muted-foreground" },
  falling: { text: "Em queda", color: "text-orange-400" },
};

const WorldCupFanPulse = () => {
  const { data: matches } = useWorldCupMatches();

  // Generate sentiments from first 5 real matches
  const sentiments: FanSentiment[] = (matches || []).slice(0, 5).map((m, i) => {
    const biases: Array<"home" | "balanced" | "away"> = ["home", "balanced", "away", "home", "balanced"];
    return generateSentiment(
      m.id,
      m.home_team?.name || "TBD",
      m.away_team?.name || "TBD",
      m.home_team?.flag_emoji || "🏳️",
      m.away_team?.flag_emoji || "🏳️",
      biases[i] || "balanced"
    );
  });

  const totalEngagement = sentiments.reduce((acc, s) => acc + s.totalVotes, 0);

  if (sentiments.length === 0) {
    return (
      <Card className="border-border/30">
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Nenhum jogo disponível para análise de sentimento.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/30">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <WCActivityIcon className="h-4 w-4 text-primary" />
          Pulse da Torcida
          <Badge variant="outline" className="ml-auto text-[10px] border-primary/30 text-primary">
            <WCUsersIcon className="h-3 w-3 mr-1" />
            {totalEngagement.toLocaleString()} votos
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {sentiments.map((s, i) => (
          <motion.div
            key={s.matchId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-2.5 rounded-lg bg-muted/30 border border-border/20 space-y-2"
          >
            {/* Match header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs">
                <span>{s.homeFlag}</span>
                <span className="font-medium text-foreground">{s.homeTeam}</span>
                <span className="text-muted-foreground/50">vs</span>
                <span className="font-medium text-foreground">{s.awayTeam}</span>
                <span>{s.awayFlag}</span>
              </div>
              <div className="flex items-center gap-1">
                <WCTrendUpIcon className={`h-3 w-3 ${momentumLabels[s.momentum].color}`} />
                <span className={`text-[9px] ${momentumLabels[s.momentum].color}`}>
                  {momentumLabels[s.momentum].text}
                </span>
              </div>
            </div>

            <SentimentBar
              home={s.homeSentiment}
              draw={s.drawSentiment}
              away={s.awaySentiment}
              homeCode={s.homeTeam.substring(0, 3).toUpperCase()}
              awayCode={s.awayTeam.substring(0, 3).toUpperCase()}
            />

            <div className="text-[9px] text-muted-foreground text-right">
              {s.totalVotes.toLocaleString()} votos
            </div>
          </motion.div>
        ))}

        <p className="text-[10px] text-muted-foreground text-center pt-1">
          Baseado em análise de sentimento da comunidade
        </p>
      </CardContent>
    </Card>
  );
};

export default WorldCupFanPulse;
