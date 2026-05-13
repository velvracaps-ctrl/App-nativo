import { useParams, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { useCountry } from "@/hooks/worldcup/useCountries";
import {
  WCITeamsIcon,
  WCIMomentumIcon,
  WCIProbabilityIcon,
  WCIPressureIcon,
  WCITacticalRadarIcon,
  WCINarrativeIcon,
} from "@/components/icons/WorldCupIntelligenceIcons";
import { cn } from "@/lib/utils";

const Bar = ({ label, value, tone = "primary" }: { label: string; value: number; tone?: "primary" | "amber" | "sky" | "rose" }) => {
  const color = {
    primary: "from-primary/50 to-primary",
    amber: "from-amber-500/50 to-amber-400",
    sky: "from-sky-500/50 to-sky-400",
    rose: "from-rose-500/50 to-rose-400",
  }[tone];
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums text-foreground">{value}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border/40">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8 }}
          className={cn("h-full rounded-full bg-gradient-to-r", color)}
        />
      </div>
    </div>
  );
};

const WCCountryDetailPage = () => {
  const { code } = useParams();
  const team = useCountry(code);
  if (!team) return <Navigate to="/copa-2026/selecoes" replace />;

  return (
    <WorldCupPageShell title={team.name} subtitle={`Grupo ${team.group} · FIFA #${team.fifaRank}`} backTo="/copa-2026/selecoes">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-5">
        <div className="absolute -right-6 -top-6 text-[8rem] opacity-15 select-none">{team.flag}</div>
        <div className="relative flex items-center gap-3">
          <span className="text-5xl">{team.flag}</span>
          <div>
            <h1 className="text-xl font-semibold text-foreground">{team.name}</h1>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{team.tacticalStyle}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
              <WCIProbabilityIcon className="h-3 w-3" />
              {team.championProb.toFixed(1)}% título
            </div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <section className="mt-4 rounded-2xl border border-border/50 bg-card/60 p-4">
        <div className="mb-3 flex items-center gap-2">
          <WCIMomentumIcon className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Painel quantitativo</h2>
        </div>
        <div className="space-y-2.5">
          <Bar label="Momentum" value={team.momentum} tone="primary" />
          <Bar label="Estabilidade emocional" value={team.emotionalIndex} tone="sky" />
          <Bar label="Risco de lesão" value={team.injuryRisk} tone={team.injuryRisk > 22 ? "rose" : "amber"} />
        </div>
      </section>

      {/* Tactical */}
      <section className="mt-4 rounded-2xl border border-border/50 bg-card/60 p-4">
        <div className="mb-2 flex items-center gap-2">
          <WCITacticalRadarIcon className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Identidade tática</h2>
        </div>
        <p className="text-[12px] text-muted-foreground">{team.tacticalStyle}</p>
      </section>

      {/* Players */}
      <section className="mt-4 rounded-2xl border border-border/50 bg-card/60 p-4">
        <div className="mb-2 flex items-center gap-2">
          <WCITeamsIcon className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Jogadores-chave</h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {team.keyPlayers.map((p) => (
            <span key={p} className="rounded-full border border-border/60 bg-background/40 px-2 py-1 text-[11px] text-foreground">
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* Narrative */}
      <section className="mt-4 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-transparent p-4">
        <div className="mb-1 flex items-center gap-2">
          <WCINarrativeIcon className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Leitura da IA</h2>
        </div>
        <p className="text-[12px] leading-snug text-foreground/90">{team.narrative}</p>
      </section>
    </WorldCupPageShell>
  );
};

export default WCCountryDetailPage;
