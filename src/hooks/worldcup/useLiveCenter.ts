import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

export type LiveAlertType = "offensive" | "defensive" | "emotional" | "tactical" | "fatigue";

export interface LiveAlert {
  id: string;
  minute: number;
  type: LiveAlertType;
  title: string;
  detail: string;
}

export interface LiveMatch {
  id: string;
  home: { code: string; name: string; flag: string; score: number };
  away: { code: string; name: string; flag: string; score: number };
  minute: number;
  status: "1H" | "HT" | "2H" | "FT" | "DEMO";
  momentum: number; // 0..100; 50 neutral
  pressure: number[]; // 18 buckets of ~5min
  alerts: LiveAlert[];
  xg: { home: number; away: number };
  shots: { home: number; away: number };
  possession: { home: number; away: number };
}

// ──────────────────────────────────────────────────────────────────────────────
// Demo fallback — used until WC kickoff (June 11, 2026).
// Clearly badged in UI as DEMO.
// ──────────────────────────────────────────────────────────────────────────────
const DEMO_MATCHES: LiveMatch[] = [
  {
    id: "demo-fra-arg",
    home: { code: "FRA", name: "França", flag: "🇫🇷", score: 1 },
    away: { code: "ARG", name: "Argentina", flag: "🇦🇷", score: 1 },
    minute: 67, status: "DEMO", momentum: 64,
    pressure: [42, 51, 48, 55, 60, 58, 62, 65, 70, 67, 72, 74, 71, 69, 76, 80, 78, 75],
    xg: { home: 1.84, away: 1.41 }, shots: { home: 11, away: 8 }, possession: { home: 56, away: 44 },
    alerts: [
      { id: "a1", minute: 64, type: "offensive", title: "França eleva pressão ofensiva", detail: "3 finalizações nos últimos 4 min" },
      { id: "a2", minute: 58, type: "fatigue", title: "Argentina apresenta fadiga", detail: "queda de 18% em sprints" },
      { id: "a3", minute: 51, type: "tactical", title: "Mudança tática detectada", detail: "Argentina recua linha defensiva" },
    ],
  },
  {
    id: "demo-bra-ger",
    home: { code: "BRA", name: "Brasil", flag: "🇧🇷", score: 2 },
    away: { code: "GER", name: "Alemanha", flag: "🇩🇪", score: 0 },
    minute: 38, status: "DEMO", momentum: 73,
    pressure: [55, 62, 65, 70, 68, 74, 78, 80, 75, 72, 78, 82, 79, 77, 81, 0, 0, 0],
    xg: { home: 1.62, away: 0.42 }, shots: { home: 9, away: 3 }, possession: { home: 62, away: 38 },
    alerts: [
      { id: "b1", minute: 35, type: "offensive", title: "Brasil domina lado direito", detail: "73% de presença ofensiva" },
      { id: "b2", minute: 29, type: "emotional", title: "Instabilidade emocional alemã", detail: "2 cartões em 6 min" },
    ],
  },
];

// ──────────────────────────────────────────────────────────────────────────────
// Real data
// ──────────────────────────────────────────────────────────────────────────────
interface DBMatch {
  id: string;
  status: string;
  home_score: number | null;
  away_score: number | null;
  match_date: string;
  home_team: { code: string; name: string; flag_emoji: string } | null;
  away_team: { code: string; name: string; flag_emoji: string } | null;
}

interface MomentumRow {
  id: string;
  match_id: string;
  minute: number | null;
  momentum_home: number | null;
  momentum_away: number | null;
  pressure_index: number | null;
  energy_level: number | null;
  narrative: string | null;
  payload: Record<string, any> | null;
  created_at: string;
}

const LIVE_STATUSES = ["live", "1H", "2H", "HT", "IN_PLAY"];

function bucketize(rows: MomentumRow[], maxMinute: number): number[] {
  // 18 buckets of 5min spanning 0..90
  const buckets = new Array(18).fill(0);
  const counts = new Array(18).fill(0);
  for (const r of rows) {
    const m = Math.max(0, Math.min(89, r.minute ?? 0));
    const idx = Math.floor(m / 5);
    if (idx >= 18) continue;
    const p = Number(r.pressure_index ?? 0);
    if (Number.isFinite(p)) {
      buckets[idx] += p;
      counts[idx] += 1;
    }
  }
  const lastBucket = Math.min(17, Math.floor(maxMinute / 5));
  return buckets.map((v, i) => {
    if (i > lastBucket) return 0;
    return counts[i] > 0 ? Math.max(0, Math.min(100, Math.round(v / counts[i]))) : 0;
  });
}

function alertFromMomentum(r: MomentumRow): LiveAlert | null {
  if (!r.narrative) return null;
  const energy = Number(r.energy_level ?? 0);
  const pressure = Number(r.pressure_index ?? 0);
  let type: LiveAlertType = "tactical";
  if (energy < 35) type = "fatigue";
  else if (pressure > 70) type = "offensive";
  else if (pressure < 35) type = "defensive";
  return {
    id: r.id,
    minute: r.minute ?? 0,
    type,
    title: r.narrative.split(" — ")[0] ?? r.narrative.slice(0, 60),
    detail: r.narrative.length > 60 ? r.narrative.slice(0, 140) : r.narrative,
  };
}

function buildLiveMatch(m: DBMatch, momentum: MomentumRow[]): LiveMatch {
  const sorted = [...momentum].sort((a, b) => (a.minute ?? 0) - (b.minute ?? 0));
  const latest = sorted[sorted.length - 1];
  const minute = latest?.minute ?? 0;
  const mom = latest?.momentum_home != null ? Math.round(Number(latest.momentum_home)) : 50;
  return {
    id: m.id,
    home: { code: m.home_team?.code ?? "TBD", name: m.home_team?.name ?? "—", flag: m.home_team?.flag_emoji ?? "🏳️", score: m.home_score ?? 0 },
    away: { code: m.away_team?.code ?? "TBD", name: m.away_team?.name ?? "—", flag: m.away_team?.flag_emoji ?? "🏳️", score: m.away_score ?? 0 },
    minute,
    status: (m.status === "HT" ? "HT" : minute > 45 ? "2H" : "1H") as LiveMatch["status"],
    momentum: mom,
    pressure: bucketize(sorted, minute),
    alerts: sorted.slice(-5).map(alertFromMomentum).filter((a): a is LiveAlert => a !== null).reverse(),
    xg: { home: Number(latest?.payload?.xg_home ?? 0), away: Number(latest?.payload?.xg_away ?? 0) },
    shots: { home: Number(latest?.payload?.shots_home ?? 0), away: Number(latest?.payload?.shots_away ?? 0) },
    possession: {
      home: Number(latest?.payload?.possession_home ?? 50),
      away: Number(latest?.payload?.possession_away ?? 50),
    },
  };
}

export function useLiveCenter() {
  const [liveMatches, setLiveMatches] = useState<LiveMatch[]>([]);
  const momentumByMatch = useRef<Map<string, MomentumRow[]>>(new Map());
  const matchesById = useRef<Map<string, DBMatch>>(new Map());

  // 1) Fetch matches currently in play
  const { data: dbMatches, refetch: refetchMatches } = useQuery({
    queryKey: ["live-center-matches"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("worldcup_matches")
        .select(`
          id, status, home_score, away_score, match_date,
          home_team:home_team_id(code, name, flag_emoji),
          away_team:away_team_id(code, name, flag_emoji)
        `)
        .in("status", LIVE_STATUSES)
        .order("match_date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as DBMatch[];
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  // 2) Fetch initial momentum for the live matches
  useEffect(() => {
    if (!dbMatches || dbMatches.length === 0) {
      setLiveMatches([]);
      momentumByMatch.current.clear();
      matchesById.current.clear();
      return;
    }
    matchesById.current = new Map(dbMatches.map((m) => [m.id, m]));
    const ids = dbMatches.map((m) => m.id);
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("wc2026_live_momentum")
        .select("*")
        .in("match_id", ids)
        .order("created_at", { ascending: true })
        .limit(1000);
      if (cancelled) return;
      const grouped = new Map<string, MomentumRow[]>();
      for (const row of (data ?? []) as MomentumRow[]) {
        const arr = grouped.get(row.match_id) ?? [];
        arr.push(row);
        grouped.set(row.match_id, arr);
      }
      momentumByMatch.current = grouped;
      setLiveMatches(dbMatches.map((m) => buildLiveMatch(m, grouped.get(m.id) ?? [])));
    })();
    return () => { cancelled = true; };
  }, [dbMatches]);

  // 3) Realtime subscription to momentum inserts
  useEffect(() => {
    const channel = supabase
      .channel("wc-live-momentum")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "wc2026_live_momentum" },
        (payload) => {
          const row = payload.new as MomentumRow;
          if (!row?.match_id) return;
          const match = matchesById.current.get(row.match_id);
          if (!match) return; // ignore rows for matches we're not tracking
          const arr = momentumByMatch.current.get(row.match_id) ?? [];
          arr.push(row);
          momentumByMatch.current.set(row.match_id, arr);
          setLiveMatches((prev) =>
            prev.map((m) => (m.id === row.match_id ? buildLiveMatch(match, arr) : m)),
          );
        },
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const isLive = liveMatches.length > 0;
  const matches = useMemo(() => (isLive ? liveMatches : DEMO_MATCHES), [isLive, liveMatches]);

  return { matches, isLive, refetch: refetchMatches };
}
