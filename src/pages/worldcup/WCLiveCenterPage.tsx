import { motion } from "framer-motion";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { useLiveCenter, type LiveMatch, type LiveAlert } from "@/hooks/worldcup/useLiveCenter";
import {
  WCILiveIcon,
  WCIMomentumIcon,
  WCIPressureIcon,
  WCIEnergyIcon,
  WCITacticalRadarIcon,
  WCIChaosIcon,
  WCIAlertIcon,
} from "@/components/icons/WorldCupIntelligenceIcons";
import { cn } from "@/lib/utils";

const alertIcon = {
  offensive: WCIMomentumIcon,
  defensive: WCITacticalRadarIcon,
  emotional: WCIPressureIcon,
  tactical: WCITacticalRadarIcon,
  fatigue: WCIEnergyIcon,
} as const;

const alertTone = {
  offensive: "text-rose-400",
  defensive: "text-sky-400",
  emotional: "text-amber-400",
  tactical: "text-primary",
  fatigue: "text-violet-400",
} as const;

const MomentumGauge = ({ value }: { value: number }) => {
  const r = 38;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative h-24 w-24">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" className="stroke-border/40" strokeWidth="6" />
        <circle
          cx="50" cy="50" r={r} fill="none"
          className="stroke-primary"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(.4,.0,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold tabular-nums text-foreground">{value}</span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">momentum</span>
      </div>
    </div>
  );
};

const PressureTimeline = ({ buckets }: { buckets: number[] }) => (
  <div className="flex h-14 items-end gap-[3px]">
    {buckets.map((v, i) => {
      const filled = v > 0;
      const intensity = filled ? Math.max(0.18, v / 100) : 0;
      return (
        <div
          key={i}
          className={cn(
            "flex-1 rounded-sm transition-[height,opacity] duration-500",
            filled ? "bg-gradient-to-t from-primary/40 via-primary/70 to-primary" : "bg-border/30",
          )}
          style={{ height: filled ? `${Math.max(8, v)}%` : "8%", opacity: filled ? intensity + 0.3 : 0.3 }}
        />
      );
    })}
  </div>
);

const LiveMatchCard = ({ match }: { match: LiveMatch }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-card/90 via-card/60 to-background/70 p-4 backdrop-blur-md shadow-[0_0_24px_-12px_hsl(var(--primary)/0.4)]"
  >
    {/* Live badge */}
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-2 rounded-full bg-rose-500/15 px-2 py-0.5">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500" />
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-300">
          {match.status} · {match.minute}'
        </span>
      </div>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Live Center</span>
    </div>

    {/* Score */}
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <div className="flex flex-col items-start">
        <span className="text-2xl">{match.home.flag}</span>
        <span className="mt-1 text-xs font-medium text-foreground">{match.home.name}</span>
      </div>
      <div className="flex items-center gap-2 text-3xl font-semibold tabular-nums text-foreground">
        <span>{match.home.score}</span>
        <span className="text-muted-foreground">–</span>
        <span>{match.away.score}</span>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-2xl">{match.away.flag}</span>
        <span className="mt-1 text-xs font-medium text-foreground">{match.away.name}</span>
      </div>
    </div>

    {/* Momentum + metrics */}
    <div className="mt-4 grid grid-cols-[auto_1fr] items-center gap-4">
      <MomentumGauge value={match.momentum} />
      <div className="grid grid-cols-3 gap-2">
        <Metric label="xG" home={match.xg.home.toFixed(2)} away={match.xg.away.toFixed(2)} />
        <Metric label="Chutes" home={match.shots.home} away={match.shots.away} />
        <Metric label="Posse" home={`${match.possession.home}%`} away={`${match.possession.away}%`} />
      </div>
    </div>

    {/* Pressure timeline */}
    <div className="mt-4">
      <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
        <span>Timeline de pressão</span>
        <span>min 0 — {match.minute}'</span>
      </div>
      <PressureTimeline buckets={match.pressure} />
    </div>

    {/* Alerts */}
    <div className="mt-4 space-y-2">
      {match.alerts.slice(0, 3).map((a) => {
        const Icon = alertIcon[a.type];
        return (
          <div key={a.id} className="flex items-start gap-2 rounded-lg border border-border/40 bg-background/40 p-2">
            <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", alertTone[a.type])} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] tabular-nums text-muted-foreground">{a.minute}'</span>
                <span className="text-xs font-medium text-foreground">{a.title}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">{a.detail}</p>
            </div>
          </div>
        );
      })}
    </div>
  </motion.div>
);

const Metric = ({ label, home, away }: { label: string; home: string | number; away: string | number }) => (
  <div className="rounded-lg bg-background/40 px-2 py-1.5">
    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    <div className="flex items-center justify-between text-xs font-medium tabular-nums text-foreground">
      <span>{home}</span>
      <span className="text-muted-foreground">·</span>
      <span>{away}</span>
    </div>
  </div>
);

const WCLiveCenterPage = () => {
  const { matches, isLive } = useLiveCenter();
  return (
    <WorldCupPageShell title="Live Center" subtitle="Inteligência tática em tempo real">
      <div className="mb-4 rounded-2xl border border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-4">
        <div className="flex items-center gap-3">
          <WCILiveIcon className="h-5 w-5 text-primary" />
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground">Radar tático em tempo real</h2>
            <p className="text-[11px] text-muted-foreground">Momentum · pressão · fadiga · padrão emocional</p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
              isLive
                ? "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30"
                : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30",
            )}
          >
            {isLive ? "AO VIVO" : "DEMO"}
          </span>
        </div>
        {!isLive && (
          <p className="mt-2 text-[10px] text-muted-foreground">
            Nenhum jogo da Copa em andamento. Exibindo simulação até o apito inicial.
          </p>
        )}
      </div>

      <div className="space-y-4">
        {matches.map((m) => <LiveMatchCard key={m.id} match={m} />)}
      </div>

      <div className="mt-6 rounded-2xl border border-dashed border-border/50 bg-background/40 p-4 text-center">
        <WCIAlertIcon className="mx-auto h-5 w-5 text-muted-foreground" />
        <p className="mt-2 text-[11px] text-muted-foreground">Os alertas avançados em tempo real serão ativados durante a Copa do Mundo 2026.</p>
      </div>
    </WorldCupPageShell>
  );
};

export default WCLiveCenterPage;
