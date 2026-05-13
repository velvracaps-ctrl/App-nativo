import { motion } from "framer-motion";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { useSimulator, type BracketMatch } from "@/hooks/worldcup/useSimulator";
import {
  WCIProbabilityIcon,
  WCIAICoreIcon,
  WCIEliteIcon,
} from "@/components/icons/WorldCupIntelligenceIcons";
import { cn } from "@/lib/utils";

const RoundColumn = ({ title, matches }: { title: string; matches: BracketMatch[] }) => (
  <div className="flex min-w-[140px] flex-col gap-2">
    <div className="text-center text-[10px] uppercase tracking-wider text-muted-foreground">{title}</div>
    <div className="flex flex-1 flex-col justify-around gap-2">
      {matches.map((m) => (
        <div key={m.id} className="rounded-xl border border-border/50 bg-card/60 p-1.5 text-[11px] backdrop-blur">
          <div className={cn("flex items-center justify-between rounded-md px-1.5 py-1", m.winner === "home" && "bg-primary/15")}>
            <span className="truncate">{m.home ? `${m.home.flag} ${m.home.code}` : "—"}</span>
            <span className="tabular-nums text-foreground">{m.homeScore ?? ""}</span>
          </div>
          <div className={cn("flex items-center justify-between rounded-md px-1.5 py-1", m.winner === "away" && "bg-primary/15")}>
            <span className="truncate">{m.away ? `${m.away.flag} ${m.away.code}` : "—"}</span>
            <span className="tabular-nums text-foreground">{m.awayScore ?? ""}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const WCSimulatorPage = () => {
  const { bracket, championProbabilities, runSimulation, simulating } = useSimulator();
  const r16 = bracket.filter((m) => m.round === "R16");
  const qf = bracket.filter((m) => m.round === "QF");
  const sf = bracket.filter((m) => m.round === "SF");
  const f = bracket.filter((m) => m.round === "F");
  const max = Math.max(...championProbabilities.map((c) => c.probability));

  return (
    <WorldCupPageShell title="Simulator" subtitle="Probabilidade de campeão · bracket dinâmico">
      <div className="rounded-3xl border border-border/60 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent p-4">
        <div className="flex items-center gap-2">
          <WCIProbabilityIcon className="h-5 w-5 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Probability Engine</h2>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Engine baseada em ELO, xG, momentum e padrões históricos de Copa. Simule a Copa inteira ou o caminho do seu time.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button onClick={runSimulation} className="rounded-xl border border-primary/40 bg-primary/15 px-2 py-2 text-[11px] font-semibold text-primary transition hover:bg-primary/25">Simular tudo</button>
          <button onClick={runSimulation} className="rounded-xl border border-border/60 bg-background/40 px-2 py-2 text-[11px] font-medium text-foreground transition hover:bg-background/60">Meu time</button>
          <button onClick={runSimulation} className="rounded-xl border border-border/60 bg-background/40 px-2 py-2 text-[11px] font-medium text-foreground transition hover:bg-background/60">IA vs Eu</button>
        </div>
        {simulating && (
          <div className="mt-3 flex items-center gap-2 text-[11px] text-primary">
            <WCIAICoreIcon className="h-4 w-4 animate-pulse" />
            <span>Simulando 10.000 cenários...</span>
          </div>
        )}
      </div>

      <section className="mt-5">
        <div className="mb-2 flex items-center gap-2">
          <WCIEliteIcon className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Top 8 — probabilidade de título</h3>
        </div>
        <div className="space-y-1.5">
          {championProbabilities.map((c, i) => (
            <motion.div
              key={c.code}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded-xl border border-border/50 bg-card/60 p-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="text-base">{c.flag}</span>
                  <span className="font-medium text-foreground">{c.name}</span>
                </span>
                <span className="tabular-nums font-semibold text-primary">{c.probability.toFixed(1)}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border/40">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-primary/60 to-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${(c.probability / max) * 100}%` }}
                  transition={{ duration: 0.8, delay: i * 0.04 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h3 className="mb-2 text-sm font-semibold text-foreground">Bracket simulado</h3>
        <div className="overflow-x-auto rounded-2xl border border-border/50 bg-card/40 p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex min-w-[640px] gap-3">
            <RoundColumn title="Oitavas" matches={r16} />
            <RoundColumn title="Quartas" matches={qf} />
            <RoundColumn title="Semis" matches={sf} />
            <RoundColumn title="Final" matches={f} />
          </div>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">Deslize horizontalmente para ver todo o chaveamento.</p>
      </section>
    </WorldCupPageShell>
  );
};

export default WCSimulatorPage;
