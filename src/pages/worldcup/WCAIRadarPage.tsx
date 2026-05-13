import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { useAIRadar, type RadarAlert } from "@/hooks/worldcup/useAIRadar";
import {
  WCIAICoreIcon,
  WCITacticalRadarIcon,
  WCIProbabilityIcon,
  WCIPressureIcon,
  WCIEnergyIcon,
  WCIAlertIcon,
  WCIMomentumIcon,
  WCINarrativeIcon,
  WCIChaosIcon,
} from "@/components/icons/WorldCupIntelligenceIcons";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, any> = {
  probability: WCIProbabilityIcon,
  tactical: WCITacticalRadarIcon,
  pressure: WCIPressureIcon,
  energy: WCIEnergyIcon,
  alert: WCIAlertIcon,
  momentum: WCIMomentumIcon,
  narrative: WCINarrativeIcon,
  chaos: WCIChaosIcon,
};

const SEV_STYLES = {
  info: { ring: "ring-sky-500/30", chip: "bg-sky-500/15 text-sky-300", dot: "bg-sky-400" },
  watch: { ring: "ring-amber-500/30", chip: "bg-amber-500/15 text-amber-300", dot: "bg-amber-400" },
  high: { ring: "ring-rose-500/30", chip: "bg-rose-500/15 text-rose-300", dot: "bg-rose-400" },
  critical: { ring: "ring-fuchsia-500/40", chip: "bg-fuchsia-500/15 text-fuchsia-300", dot: "bg-fuchsia-400" },
} as const;

const RadarSweep = () => (
  <div className="relative mx-auto h-44 w-44">
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <defs>
        <radialGradient id="rad-bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.18" />
          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.55" />
          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="92" fill="url(#rad-bg)" />
      {[28, 54, 78, 92].map((r) => (
        <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="hsl(var(--primary))" strokeOpacity="0.18" strokeWidth="1" />
      ))}
      <line x1="100" y1="8" x2="100" y2="192" stroke="hsl(var(--primary))" strokeOpacity="0.12" />
      <line x1="8" y1="100" x2="192" y2="100" stroke="hsl(var(--primary))" strokeOpacity="0.12" />
      <g style={{ transformOrigin: "100px 100px", animation: "wci-sweep 4s linear infinite" }}>
        <path d="M100 100 L100 8 A92 92 0 0 1 192 100 Z" fill="url(#sweep)" />
      </g>
      {/* blips */}
      {[
        { x: 70, y: 60 }, { x: 140, y: 90 }, { x: 110, y: 140 }, { x: 60, y: 130 },
      ].map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r="2.5" fill="hsl(var(--primary))" opacity="0.9">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="2.4s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
    <style>{`@keyframes wci-sweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
  </div>
);

const AlertRow = ({ a, i }: { a: RadarAlert; i: number }) => {
  const Icon = ICON_MAP[a.iconKey] ?? WCIAlertIcon;
  const sev = SEV_STYLES[a.severity];
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: i * 0.04 }}
      className={cn("flex items-start gap-3 rounded-2xl border border-border/50 bg-card/60 p-3 ring-1", sev.ring)}
    >
      <div className="relative">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-background/60")}>
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <span className={cn("absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-2 ring-card", sev.dot)} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-semibold text-foreground">{a.title}</span>
          {a.delta && (
            <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary tabular-nums">{a.delta}</span>
          )}
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{a.body}</p>
        <div className="mt-1.5 flex items-center gap-2 text-[10px] uppercase tracking-wider">
          <span className={cn("rounded-full px-1.5 py-0.5", sev.chip)}>{a.severity}</span>
          {a.matchCode && <span className="text-muted-foreground">{a.matchCode}</span>}
          <span className="ml-auto text-muted-foreground">{a.ts}</span>
        </div>
      </div>
    </motion.div>
  );
};

const FILTERS = [
  { key: "all", label: "Todos" },
  { key: "statistical", label: "Estatísticos" },
  { key: "tactical", label: "Táticos" },
  { key: "emotional", label: "Emocionais" },
  { key: "behavioral", label: "Comportamentais" },
  { key: "lineup", label: "Escalações" },
] as const;

const WCAIRadarPage = () => {
  const { alerts } = useAIRadar();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const filtered = useMemo(() => (filter === "all" ? alerts : alerts.filter((a) => a.category === filter)), [alerts, filter]);

  return (
    <WorldCupPageShell title="AI Radar" subtitle="Engine de alertas inteligentes">
      <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent p-4">
        <div className="grid grid-cols-[1fr_auto] items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <WCIAICoreIcon className="h-5 w-5 text-primary" />
              <h2 className="text-base font-semibold text-foreground">TipsterMax Intelligence</h2>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Combina estatística · contexto tático · padrão emocional · histórico de Copa para gerar alertas de alta convicção.
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              Radar ativo
            </div>
          </div>
          <RadarSweep />
        </div>
      </div>

      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
              filter === f.key ? "border-primary/40 bg-primary/15 text-primary" : "border-border/60 text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-2">
        {filtered.map((a, i) => <AlertRow key={a.id} a={a} i={i} />)}
      </div>
    </WorldCupPageShell>
  );
};

export default WCAIRadarPage;
