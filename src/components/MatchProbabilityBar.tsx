import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { InfoDisclosure } from "@/components/native";

interface PredictionLite {
  market: string;
  probability: number;
}

interface MatchProbabilityBarProps {
  predictions: PredictionLite[];
  homeTeam?: string;
  awayTeam?: string;
  className?: string;
  /** Match id para CTA "Ver análise completa" */
  matchId?: string;
}

const matchMarket = (name: string): "home" | "draw" | "away" | null => {
  const n = name.toLowerCase().trim();
  if (/^empate( |$|\b)/.test(n) || n === "draw") return "draw";
  if (/^casa\s*vence/.test(n) || /vit[óo]ria.*(casa|mandante)/.test(n) || n === "home" || /home\s*win/.test(n) || n === "1") return "home";
  if (/^fora\s*vence/.test(n) || /vit[óo]ria.*(fora|visitante)/.test(n) || n === "away" || /away\s*win/.test(n) || n === "2") return "away";
  return null;
};

/**
 * Barra horizontal 1X2 (Casa / Empate / Fora) com % por segmento.
 * Cada segmento + % é clicável e abre um InfoDisclosure (sheet/dialog) explicando.
 */
export const MatchProbabilityBar = ({
  predictions,
  homeTeam = "Casa",
  awayTeam = "Fora",
  className,
  matchId,
}: MatchProbabilityBarProps) => {
  const data = useMemo(() => {
    const found = { home: 0, draw: 0, away: 0 };
    for (const p of predictions) {
      const key = matchMarket(p.market);
      if (!key) continue;
      if (p.probability > found[key]) found[key] = p.probability;
    }
    const total = found.home + found.draw + found.away;
    if (total === 0) return null;
    const home = Math.round((found.home / total) * 100);
    const away = Math.round((found.away / total) * 100);
    const draw = Math.max(0, 100 - home - away);
    return { home, draw, away };
  }, [predictions]);

  if (!data) return null;

  const ctaProps = matchId
    ? { ctaLabel: "Ver análise completa", ctaHref: `/match/${matchId}` }
    : {};

  const segmentBody = (label: string, pct: number, color: string) => (
    <div className="space-y-3 pt-1">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Probabilidade estimada</span>
        <span className={cn("text-2xl font-bold tabular-nums", color)}>{pct}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={cn("h-full transition-all", color.replace("text-", "bg-"))}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        {label} representa a chance estimada pela IA com base em forma recente,
        confronto direto, mando de campo e mercado das casas.
      </p>
    </div>
  );

  return (
    <div className={cn("space-y-1.5", className)} aria-label="Probabilidade 1X2">
      <div className="flex items-center justify-between text-[10px] text-muted-foreground tabular-nums">
        <span className="truncate max-w-[40%]">1 · {homeTeam}</span>
        <span>X</span>
        <span className="truncate max-w-[40%] text-right">2 · {awayTeam}</span>
      </div>
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted/40">
        <InfoDisclosure
          title={`Vitória ${homeTeam}`}
          description="Mercado 1 (mandante vence no tempo regulamentar)"
          body={segmentBody(`Vitória de ${homeTeam}`, data.home, "text-primary")}
          {...ctaProps}
          triggerLabel={`Casa ${data.home}%`}
        >
          <div
            className="bg-primary transition-all hover:opacity-80"
            style={{ width: `${data.home}%` }}
          />
        </InfoDisclosure>
        <InfoDisclosure
          title="Empate"
          description="Mercado X (resultado igual no tempo regulamentar)"
          body={segmentBody("Empate", data.draw, "text-muted-foreground")}
          {...ctaProps}
          triggerLabel={`Empate ${data.draw}%`}
        >
          <div
            className="bg-muted-foreground/50 transition-all hover:opacity-80"
            style={{ width: `${data.draw}%` }}
          />
        </InfoDisclosure>
        <InfoDisclosure
          title={`Vitória ${awayTeam}`}
          description="Mercado 2 (visitante vence no tempo regulamentar)"
          body={segmentBody(`Vitória de ${awayTeam}`, data.away, "text-amber-500")}
          {...ctaProps}
          triggerLabel={`Fora ${data.away}%`}
        >
          <div
            className="bg-amber-500 transition-all hover:opacity-80"
            style={{ width: `${data.away}%` }}
          />
        </InfoDisclosure>
      </div>
      <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums">
        <span className="text-primary">{data.home}%</span>
        <span className="text-muted-foreground">{data.draw}%</span>
        <span className="text-amber-500">{data.away}%</span>
      </div>
    </div>
  );
};

export default MatchProbabilityBar;
