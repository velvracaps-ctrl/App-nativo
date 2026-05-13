import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { TargetIcon, TrendUpIcon, ShieldIcon, ActivityLineIcon } from "@/components/icons";
import { useSubscription } from "@/hooks/useSubscription";

interface HeroPick {
  match_id: string;
  home_team: string;
  away_team: string;
  home_team_logo: string | null;
  away_team_logo: string | null;
  league: string;
  market_name: string;
  probability: number;
  risk_level: string | null;
  tier?: string | null;
  is_elite_value: boolean;
}

const riskLabel = (r: string | null) => {
  if (!r) return "Médio";
  const v = r.toLowerCase();
  if (v.includes("baix") || v.includes("low")) return "Baixo";
  if (v.includes("alt") || v.includes("high")) return "Alto";
  return "Médio";
};

const riskTone = (label: string) => {
  if (label === "Baixo") return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
  if (label === "Alto") return "bg-destructive/10 text-destructive border-destructive/30";
  return "bg-amber-500/10 text-amber-400 border-amber-500/30";
};

interface HomeHeroDecisionProps {
  embedded?: boolean;
}

export const EmptyHubBanner = () => (
  <Link
    to="/?tab=live"
    className="flex items-center gap-3 px-4 py-3 hover:bg-primary/[0.04] transition-colors"
  >
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-[13px] font-semibold text-foreground leading-tight">
        IA analisando cenários…
      </p>
      <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
        Próxima decisão consistente em breve
      </p>
    </div>
    <span className="text-[11px] font-medium text-primary shrink-0 inline-flex items-center gap-1">
      Ver ao vivo
      <ActivityLineIcon size={12} />
    </span>
  </Link>
);

export const HomeHeroDecision = ({ embedded = false }: HomeHeroDecisionProps = {}) => {
  const [picks, setPicks] = useState<HeroPick[]>([]);
  const [loading, setLoading] = useState(true);
  const { subscriptionStatus, isAdmin } = useSubscription();

  const tierName = subscriptionStatus.tier?.name?.toLowerCase() ?? "";
  const isElite = isAdmin || tierName.includes("elite");
  const limit = isElite ? 20 : 1;

  useEffect(() => {
    let alive = true;

    const fetchPick = async () => {
      const today = new Date().toISOString().slice(0, 10);

      // 1) tenta daily_picks (decisão "entrar") — Elite recebe até 20
      const { data: dailyList } = await supabase
        .from("daily_picks")
        .select(`
          adjusted_probability, decision,
          prediction:predictions!daily_picks_prediction_id_fkey (
            market_name, risk_level, analysis_layers, category
          ),
          match:matches!daily_picks_match_id_fkey (
            id, home_team, away_team, home_team_logo, away_team_logo, league, status
          )
        `)
        .eq("pick_date", today)
        .order("score", { ascending: false })
        .limit(limit);

      const fromDaily: HeroPick[] = (dailyList ?? [])
        .filter((d: any) => d?.match && d?.prediction)
        .map((d: any) => {
          const layers = (d.prediction.analysis_layers ?? null) as { tier?: string } | null;
          return {
            match_id: d.match.id,
            home_team: d.match.home_team,
            away_team: d.match.away_team,
            home_team_logo: d.match.home_team_logo,
            away_team_logo: d.match.away_team_logo,
            league: d.match.league,
            market_name: d.prediction.market_name,
            probability: d.adjusted_probability,
            risk_level: d.prediction.risk_level,
            tier: layers?.tier ?? null,
            is_elite_value: d.prediction.category === "elite_value",
          } as HeroPick;
        });

      if (alive && fromDaily.length >= limit) {
        setPicks(fromDaily);
        setLoading(false);
        return;
      }

      // 2) fallback: melhores predições recomendadas (completa até `limit`)
      const { data: pred } = await supabase
        .from("predictions")
        .select(`
          market_name, probability, risk_level, analysis_layers, category,
          matches!inner ( id, home_team, away_team, home_team_logo, away_team_logo, league, status )
        `)
        .in("category", ["elite_value", "premium", "recommended"])
        .or("is_filtered_out.is.null,is_filtered_out.eq.false")
        .gte("probability", 0.6)
        .order("probability", { ascending: false })
        .limit(Math.max(limit * 2, 20));

      const seen = new Set(fromDaily.map((p) => p.match_id));
      const fromPred: HeroPick[] = (pred ?? [])
        .filter(
          (p: any) =>
            p.matches &&
            (p.matches.status === "upcoming" || p.matches.status === "live") &&
            !seen.has(p.matches.id),
        )
        .map((p: any) => {
          const layers = (p.analysis_layers ?? null) as { tier?: string } | null;
          return {
            match_id: p.matches.id,
            home_team: p.matches.home_team,
            away_team: p.matches.away_team,
            home_team_logo: p.matches.home_team_logo,
            away_team_logo: p.matches.away_team_logo,
            league: p.matches.league,
            market_name: p.market_name,
            probability: p.probability,
            risk_level: p.risk_level,
            tier: layers?.tier ?? null,
            is_elite_value: p.category === "elite_value",
          } as HeroPick;
        });

      const merged = [...fromDaily, ...fromPred].slice(0, limit);
      if (alive) {
        setPicks(merged);
        setLoading(false);
      }
    };

    fetchPick();
    const interval = setInterval(fetchPick, 5 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, [limit]);

  if (loading) {
    return (
      <Card className={embedded ? "p-4 border-0 bg-transparent shadow-none" : "p-6 sm:p-8"}>
        <Skeleton className="h-4 w-48 mb-4" />
        <Skeleton className="h-8 w-3/4 mb-6" />
        <Skeleton className="h-2 w-full mb-4" />
        <Skeleton className="h-10 w-40" />
      </Card>
    );
  }

  if (picks.length === 0) {
    if (embedded) return <EmptyHubBanner />;
    return (
      <Card className="p-6 sm:p-8 text-center">
        <TargetIcon size={28} className="mx-auto text-muted-foreground mb-3" />
        <h2 className="text-lg font-semibold mb-1">Decisão de maior consistência</h2>
        <p className="text-sm text-muted-foreground">
          Nenhuma decisão consistente disponível agora. A IA segue analisando.
        </p>
      </Card>
    );
  }

  // Single card (Free / Premium)
  if (!isElite || picks.length === 1) {
    return <DecisionCard pick={picks[0]} embedded={embedded} />;
  }

  // Elite — horizontal carousel with up to 20 picks
  return (
    <div className={embedded ? "space-y-2 px-1 py-2" : "space-y-2"}>
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-muted-foreground">
          <TargetIcon size={12} className="text-primary" />
          <span>Decisões Elite</span>
          <Badge variant="outline" className="border-primary/40 text-primary bg-primary/5 text-[9px] h-4 px-1.5">
            {picks.length}
          </Badge>
        </div>
        <span className="text-[10px] text-muted-foreground">arraste →</span>
      </div>
      <div className="-mx-4 px-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory">
        <div className="flex gap-3 pb-1">
          {picks.map((p, i) => (
            <div
              key={`${p.match_id}-${i}`}
              className="snap-start shrink-0 w-[88%] sm:w-[420px]"
            >
              <DecisionCard pick={p} index={i} total={picks.length} compact embedded={embedded} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ───────────────────────── Sub-component ─────────────────────────
const DecisionCard = ({
  pick,
  index,
  total,
  compact = false,
  embedded = false,
}: {
  pick: HeroPick;
  index?: number;
  total?: number;
  compact?: boolean;
  embedded?: boolean;
}) => {
  const probPercent = Math.round(pick.probability * 100);
  const risk = riskLabel(pick.risk_level);

  return (
    <Card
      className={
        embedded
          ? "overflow-hidden border-0 bg-transparent shadow-none h-full"
          : "overflow-hidden border-primary/20 h-full"
      }
    >
      <div className={compact ? "p-4 space-y-4" : embedded ? "p-4 sm:p-5 space-y-4" : "p-5 sm:p-7 space-y-5"}>
        {/* Eyebrow */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground min-w-0">
            <TargetIcon size={14} className="text-primary shrink-0" />
            <span className="truncate">
              {compact && total ? `Decisão ${index! + 1}/${total}` : "Decisão de maior consistência"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {pick.is_elite_value && (
              <Badge variant="outline" className="border-primary/40 text-primary bg-primary/5 text-[10px]">
                Elite Value
              </Badge>
            )}
            <Badge variant="outline" className={`text-[10px] ${riskTone(risk)}`}>
              <ShieldIcon size={10} className="mr-1" />
              Risco {risk}
            </Badge>
          </div>
        </div>

        {/* Teams */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {pick.home_team_logo && (
              <img src={pick.home_team_logo} alt={pick.home_team} className="w-10 h-10 object-contain shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-semibold truncate">{pick.home_team}</div>
              <div className="text-[11px] text-muted-foreground truncate">{pick.league}</div>
            </div>
          </div>
          <span className="text-xs text-muted-foreground px-2 shrink-0">vs</span>
          <div className="flex items-center gap-3 min-w-0 flex-1 justify-end text-right">
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-semibold truncate">{pick.away_team}</div>
              <div className="text-[11px] text-muted-foreground truncate">&nbsp;</div>
            </div>
            {pick.away_team_logo && (
              <img src={pick.away_team_logo} alt={pick.away_team} className="w-10 h-10 object-contain shrink-0" />
            )}
          </div>
        </div>

        {/* Market + Confidence */}
        <div className="space-y-2">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Mercado recomendado</p>
              <p className="text-base sm:text-lg font-semibold truncate">{pick.market_name}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Confiança</p>
              <p className="text-base sm:text-lg font-bold text-primary tabular-nums">{probPercent}%</p>
            </div>
          </div>
          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-700"
              style={{ width: `${probPercent}%` }}
            />
          </div>
        </div>

        {/* CTA */}
        <Link to={`/match/${pick.match_id}`} className="block">
          <Button className="w-full gap-2" size="lg">
            <TrendUpIcon size={16} />
            Ver análise completa →
          </Button>
        </Link>
      </div>
    </Card>
  );
};