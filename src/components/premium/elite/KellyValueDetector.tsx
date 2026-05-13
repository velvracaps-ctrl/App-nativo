import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { AccuracyTargetIcon } from "@/components/icons";
import { useElitePredictions } from "./useElitePredictions";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolPlaceholder } from "../ToolPlaceholder";
import { CacheNotice } from "@/components/premium/CacheNotice";

/**
 * Kelly Value Detector — identifica value bets com edge ≥ 5% e calcula
 * fração ótima de Kelly para gestão de banca.
 */
export const KellyValueDetector = () => {
  const { predictions, loading, refreshing, savedAt, fromCache } = useElitePredictions();

  const valueBets = useMemo(() => {
    return predictions
      .filter((p) => p.odds && p.odds > 1 && (p.probability * p.odds - 1) * 100 >= 5)
      .map((p) => {
        const odds = p.odds || 1;
        const impliedProb = 1 / odds;
        const edge = (p.probability * odds - 1) * 100;
        const kelly = Math.max(0, (p.probability * (odds - 1) - (1 - p.probability)) / (odds - 1));
        return { ...p, impliedProb, edge, kelly };
      })
      .sort((a, b) => b.edge - a.edge)
      .slice(0, 10);
  }, [predictions]);

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <AccuracyTargetIcon size={16} className="text-primary" />
        <h3 className="text-sm font-semibold">Kelly Value Detector</h3>
        <Badge variant="outline" className="ml-auto text-[10px] border-primary/30 text-primary bg-primary/5">
          Elite
        </Badge>
      </div>
      <p className="text-[11px] text-muted-foreground -mt-2">
        Edge ≥ 5% identificado automaticamente. Use Kelly fracionário (25–50%) para gerir risco.
      </p>
      <div className="space-y-2">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {refreshing && valueBets.length > 0 && (
          <p className="text-[10px] text-muted-foreground">Atualizando edges e stakes em segundo plano...</p>
        )}
      </div>

      {loading ? (
        <ToolPlaceholder rows={3} rowHeight={64} message="Detectando value…" hint="Aplicando Kelly fracionado" />
      ) : valueBets.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-6">
          Nenhuma value bet com edge ≥ 5% no momento.
        </p>
      ) : (
        <div className="space-y-2">
          {valueBets.map((vb, i) => (
            <motion.div
              key={vb.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="p-3 rounded-lg border border-border/50 bg-muted/20"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">
                    {vb.home_team} vs {vb.away_team}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {vb.league} • {vb.market_name}
                  </p>
                </div>
                <Badge
                  className={
                    vb.edge >= 20
                      ? "bg-primary/10 text-primary border-primary/30"
                      : "bg-primary/5 text-primary border-primary/20"
                  }
                >
                  +{vb.edge.toFixed(1)}%
                </Badge>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <div className="text-center bg-muted/40 rounded py-1.5">
                  <p className="text-[9px] text-muted-foreground">Prob. IA</p>
                  <p className="text-[11px] font-bold">{(vb.probability * 100).toFixed(0)}%</p>
                </div>
                <div className="text-center bg-muted/40 rounded py-1.5">
                  <p className="text-[9px] text-muted-foreground">Odds</p>
                  <p className="text-[11px] font-bold font-mono">{(vb.odds || 0).toFixed(2)}</p>
                </div>
                <div className="text-center bg-muted/40 rounded py-1.5">
                  <p className="text-[9px] text-muted-foreground">Implícita</p>
                  <p className="text-[11px] font-bold">{(vb.impliedProb * 100).toFixed(0)}%</p>
                </div>
                <div className="text-center bg-muted/40 rounded py-1.5">
                  <p className="text-[9px] text-muted-foreground">Kelly</p>
                  <p className="text-[11px] font-bold text-primary">{(vb.kelly * 100).toFixed(1)}%</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </Card>
  );
};
