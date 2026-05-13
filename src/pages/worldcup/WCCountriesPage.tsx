import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { useCountries, type CountryTeam } from "@/hooks/worldcup/useCountries";
import { WCITeamsIcon, WCIMomentumIcon, WCIProbabilityIcon } from "@/components/icons/WorldCupIntelligenceIcons";
import { cn } from "@/lib/utils";

const MOOD_RING = {
  rising: "ring-emerald-500/40",
  stable: "ring-sky-500/30",
  volatile: "ring-amber-500/40",
  elite: "ring-primary/50",
} as const;

const MOOD_LABEL = {
  rising: "Em ascensão",
  stable: "Estável",
  volatile: "Volátil",
  elite: "Elite",
} as const;

const Card = ({ team, i }: { team: CountryTeam; i: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, delay: i * 0.03 }}
  >
    <Link
      to={`/copa-2026/selecoes/${team.code.toLowerCase()}`}
      className={cn(
        "block rounded-2xl border border-border/50 bg-gradient-to-br from-card/90 via-card/60 to-background/60 p-3 backdrop-blur transition hover:border-primary/40 ring-1",
        MOOD_RING[team.mood],
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-3xl">{team.flag}</span>
          <div>
            <div className="text-sm font-semibold text-foreground">{team.name}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Grupo {team.group} · FIFA #{team.fifaRank}</div>
          </div>
        </div>
        <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{MOOD_LABEL[team.mood]}</span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
        <Stat icon={<WCIProbabilityIcon className="h-3.5 w-3.5 text-primary" />} label="Título" value={`${team.championProb.toFixed(1)}%`} />
        <Stat icon={<WCIMomentumIcon className="h-3.5 w-3.5 text-sky-400" />} label="Momentum" value={team.momentum} />
        <Stat label="Lesão" value={`${team.injuryRisk}%`} tone={team.injuryRisk > 22 ? "warn" : "ok"} />
      </div>
    </Link>
  </motion.div>
);

const Stat = ({ icon, label, value, tone = "ok" }: { icon?: React.ReactNode; label: string; value: string | number; tone?: "ok" | "warn" }) => (
  <div className="rounded-lg bg-background/40 px-2 py-1.5">
    <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-muted-foreground">
      {icon}<span>{label}</span>
    </div>
    <div className={cn("mt-0.5 text-xs font-semibold tabular-nums", tone === "warn" ? "text-amber-400" : "text-foreground")}>{value}</div>
  </div>
);

const WCCountriesPage = () => {
  const { teams } = useCountries();
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () => teams.filter((t) => t.name.toLowerCase().includes(q.toLowerCase()) || t.code.toLowerCase().includes(q.toLowerCase())),
    [teams, q],
  );

  return (
    <WorldCupPageShell title="Seleções" subtitle="Análise imersiva por seleção">
      <div className="mb-3 rounded-2xl border border-border/60 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-3">
        <div className="flex items-center gap-2">
          <WCITeamsIcon className="h-5 w-5 text-primary" />
          <p className="text-[12px] text-foreground">Painéis táticos · momentum · risco de lesão · histórico de Copa.</p>
        </div>
      </div>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar seleção..."
        className="mb-3 w-full rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {filtered.map((t, i) => <Card key={t.code} team={t} i={i} />)}
      </div>
    </WorldCupPageShell>
  );
};

export default WCCountriesPage;
