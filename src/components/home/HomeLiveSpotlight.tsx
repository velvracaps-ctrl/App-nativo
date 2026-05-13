import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { TrendUpIcon } from "@/components/icons";
import type { Prediction } from "@/hooks/useMatches";

interface LiveMatch {
  id: string;
  home_team: string;
  away_team: string;
  home_team_logo?: string | null;
  away_team_logo?: string | null;
  league: string;
  home_score?: number | null;
  away_score?: number | null;
  elapsed?: number | null;
}

interface HomeLiveSpotlightProps {
  liveMatches: LiveMatch[] | undefined;
  matchPredictions: Record<string, Prediction[]>;
}

const bestPrediction = (preds: Prediction[] | undefined) => {
  if (!preds || preds.length === 0) return null;
  return [...preds].sort((a, b) => b.probability - a.probability)[0];
};

export const HomeLiveSpotlight = ({ liveMatches, matchPredictions }: HomeLiveSpotlightProps) => {
  const sorted = useMemo(() => {
    if (!liveMatches) return [];
    return [...liveMatches].sort((a, b) => {
      const pa = bestPrediction(matchPredictions[a.id])?.probability ?? 0;
      const pb = bestPrediction(matchPredictions[b.id])?.probability ?? 0;
      return pb - pa;
    });
  }, [liveMatches, matchPredictions]);

  if (sorted.length === 0) return null;

  const featured = sorted[0];
  const rest = sorted.slice(1, 5);
  const featuredPred = bestPrediction(matchPredictions[featured.id]);

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
        <h2 className="text-base sm:text-lg font-semibold tracking-tight">Ao vivo agora</h2>
        <Badge variant="secondary" className="text-[10px]">{sorted.length}</Badge>
      </div>

      {/* Featured live match */}
      <Link to={`/match/${featured.id}`} className="block">
        <Card className="p-4 sm:p-5 border-destructive/20 hover:border-destructive/40 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] text-muted-foreground truncate">{featured.league}</span>
            {featured.elapsed != null && (
              <Badge variant="outline" className="text-[10px] border-destructive/30 text-destructive">
                {featured.elapsed}'
              </Badge>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {featured.home_team_logo && (
                <img src={featured.home_team_logo} alt="" className="w-8 h-8 object-contain shrink-0" />
              )}
              <span className="text-sm font-medium truncate">{featured.home_team}</span>
            </div>
            <span className="text-base font-bold tabular-nums shrink-0 px-2">
              {featured.home_score ?? 0} — {featured.away_score ?? 0}
            </span>
            <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
              <span className="text-sm font-medium truncate text-right">{featured.away_team}</span>
              {featured.away_team_logo && (
                <img src={featured.away_team_logo} alt="" className="w-8 h-8 object-contain shrink-0" />
              )}
            </div>
          </div>

          {featuredPred && (
            <div className="rounded-md bg-muted/30 border border-border/40 p-3 flex items-center gap-3">
              <TrendUpIcon size={16} className="text-primary shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Cenário mais provável</p>
                <p className="text-sm font-semibold truncate">
                  {featuredPred.market_name}{" "}
                  <span className="text-primary tabular-nums">
                    ({Math.round(featuredPred.probability * 100)}%)
                  </span>
                </p>
              </div>
            </div>
          )}
        </Card>
      </Link>

      {/* Compact list */}
      {rest.length > 0 && (
        <div className="space-y-1.5">
          {rest.map((m) => {
            const p = bestPrediction(matchPredictions[m.id]);
            return (
              <Link key={m.id} to={`/match/${m.id}`} className="block">
                <div className="flex items-center justify-between gap-3 py-2 px-3 rounded-md hover:bg-muted/40 transition-colors border border-border/30">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-xs font-medium truncate">{m.home_team}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {m.home_score ?? 0}-{m.away_score ?? 0}
                    </span>
                    <span className="text-xs font-medium truncate">{m.away_team}</span>
                  </div>
                  {p && (
                    <span className="text-[11px] text-primary font-semibold tabular-nums shrink-0">
                      {Math.round(p.probability * 100)}%
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {sorted.length > 5 && (
        <Button variant="ghost" size="sm" asChild className="w-full">
          <Link to="/?tab=live">Ver todos os jogos ao vivo →</Link>
        </Button>
      )}
    </section>
  );
};