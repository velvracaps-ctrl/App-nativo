import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { ZapIcon, CheckIcon } from "@/components/icons";
import { Trash2 } from "lucide-react";
import { useElitePredictions, type ElitePredictionRow } from "./useElitePredictions";
import { Skeleton } from "@/components/ui/skeleton";
import { ToolPlaceholder } from "../ToolPlaceholder";
import { ConfidenceViewToggle, type ConfidenceViewMode } from "./ConfidenceViewToggle";
import { CacheNotice } from "@/components/premium/CacheNotice";

interface SelectedPick {
  id: string;
  match: string;
  market: string;
  odds: number;
  probability: number;
}

/**
 * Combo Builder — versão compacta da calculadora de combinadas para o Modo Pro.
 */
export const ComboBuilderLite = () => {
  const { predictions, loading, refreshing, savedAt, fromCache } = useElitePredictions();
  const [picks, setPicks] = useState<SelectedPick[]>([]);
  const [stake, setStake] = useState<number>(100);
  const [mode, setMode] = useState<ConfidenceViewMode>("per_pick");

  const totalOdds = picks.reduce((acc, p) => acc * p.odds, 1);
  const combinedProb = picks.length > 0 ? picks.reduce((acc, p) => acc * p.probability, 1) * 100 : 0;
  const ev = combinedProb > 0 ? (combinedProb * totalOdds) / 100 : 0;
  const potentialReturn = stake * totalOdds;
  const avgPickProb =
    picks.length > 0 ? picks.reduce((a, p) => a + p.probability, 0) / picks.length : 0;
  const avgScore = Math.round(avgPickProb * 100);

  const pickLight = (prob: number) => {
    if (prob >= 0.7) return { emoji: "🟢", tone: "text-primary" };
    if (prob < 0.6) return { emoji: "🔴", tone: "text-destructive" };
    return { emoji: "🟡", tone: "text-amber-400" };
  };
  const accLight =
    combinedProb / 100 >= 0.5 && ev >= 1.1
      ? { emoji: "🟢", label: "ENTRADA FORTE", tone: "text-primary" }
      : combinedProb / 100 < 0.2 || ev < 0.9
      ? { emoji: "🔴", label: "RISCO ELEVADO", tone: "text-destructive" }
      : { emoji: "🟡", label: "ENTRADA MODERADA", tone: "text-amber-400" };

  const groups = useMemo(() => {
    const byMatch: Record<string, ElitePredictionRow[]> = {};
    predictions
      .filter((p) => p.odds && p.odds > 1.1 && p.probability >= 0.5)
      .forEach((p) => {
        if (!byMatch[p.match_id]) byMatch[p.match_id] = [];
        byMatch[p.match_id].push(p);
      });
    return Object.values(byMatch)
      .slice(0, 8)
      .map((preds) => ({
        match: `${preds[0].home_team} vs ${preds[0].away_team}`,
        league: preds[0].league,
        picks: preds.slice(0, 3),
      }));
  }, [predictions]);

  const togglePick = (p: ElitePredictionRow) => {
    setPicks((prev) => {
      if (prev.find((x) => x.id === p.id)) return prev.filter((x) => x.id !== p.id);
      return [
        ...prev,
        {
          id: p.id,
          match: `${p.home_team} vs ${p.away_team}`,
          market: p.market_name,
          odds: p.odds || 1,
          probability: p.probability,
        },
      ];
    });
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <ZapIcon size={16} className="text-primary" />
        <h3 className="text-sm font-semibold">Combo Builder</h3>
        <Badge variant="outline" className="ml-auto text-[10px] border-primary/30 text-primary bg-primary/5">
          Elite
        </Badge>
      </div>

      <div className="space-y-2">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {refreshing && groups.length > 0 && (
          <p className="text-[10px] text-muted-foreground">Atualizando seleções disponíveis em segundo plano...</p>
        )}
      </div>

      {picks.length > 0 && (
        <>
          <ConfidenceViewToggle mode={mode} onChange={setMode} />
          {mode === "accumulated" ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span aria-hidden className="text-base">{accLight.emoji}</span>
                <span className={`text-xs font-semibold ${accLight.tone}`}>{accLight.label}</span>
                <span className="ml-auto text-[10px] text-muted-foreground">
                  {picks.length} seleções
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-[9px] text-muted-foreground">Odds</p>
                  <p className="text-sm font-bold text-primary">{totalOdds.toFixed(2)}</p>
                </div>
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-[9px] text-muted-foreground">Retorno</p>
                  <p className="text-sm font-bold">{potentialReturn.toFixed(0)}</p>
                </div>
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-[9px] text-muted-foreground">Prob.</p>
                  <p className="text-sm font-bold">{combinedProb.toFixed(1)}%</p>
                </div>
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-[9px] text-muted-foreground">EV</p>
                  <p className={`text-sm font-bold ${ev >= 1 ? "text-primary" : "text-destructive"}`}>
                    {ev.toFixed(2)}x
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-muted-foreground">Confiança média por pick</span>
                <span className="font-semibold">{avgScore}/100</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted/40 overflow-hidden">
                <div className="h-full bg-primary/80" style={{ width: `${avgScore}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-[9px] text-muted-foreground">Odds (combinada)</p>
                  <p className="text-sm font-bold text-primary">{totalOdds.toFixed(2)}</p>
                </div>
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-[9px] text-muted-foreground">Retorno potencial</p>
                  <p className="text-sm font-bold">{potentialReturn.toFixed(0)}</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <div className="flex items-center gap-2">
        <span className="text-[11px] text-muted-foreground">Stake:</span>
        <Input
          type="number"
          value={stake}
          onChange={(e) => setStake(Number(e.target.value))}
          className="w-24 h-7 text-xs"
          min={1}
        />
        {picks.length >= 2 && ev >= 1 && (
          <Badge className="ml-auto bg-primary/10 text-primary border-primary/30 text-[10px]">
            <CheckIcon size={10} className="mr-1" /> Valor positivo
          </Badge>
        )}
      </div>

      <AnimatePresence>
        {picks.length > 0 && (
          <div className="space-y-1.5">
            {picks.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="flex items-center gap-2 p-2 rounded bg-muted/20 border border-border/40"
              >
                <span className="text-[10px] font-bold text-primary w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium truncate">{p.match}</p>
                  <p className="text-[9px] text-muted-foreground truncate">{p.market}</p>
                </div>
                {mode === "per_pick" && (
                  <>
                    <span aria-hidden className={pickLight(p.probability).tone}>
                      {pickLight(p.probability).emoji}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {Math.round(p.probability * 100)}%
                    </span>
                  </>
                )}
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {p.odds.toFixed(2)}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setPicks((prev) => prev.filter((x) => x.id !== p.id))}
                  className="h-6 w-6 text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <div>
        <p className="text-[11px] text-muted-foreground mb-2">Disponíveis para adicionar:</p>
        {loading ? (
          <ToolPlaceholder rows={3} rowHeight={56} message="Carregando picks…" hint="Selecionando jogos com confiança" />
        ) : groups.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">Sem predições disponíveis.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {groups.map((g, gi) => (
              <div key={gi} className="p-2 rounded bg-muted/10 border border-border/30">
                <p className="text-[11px] font-medium truncate">{g.match}</p>
                <p className="text-[9px] text-muted-foreground mb-1.5">{g.league}</p>
                <div className="flex flex-wrap gap-1">
                  {g.picks.map((pick) => {
                    const selected = picks.find((b) => b.id === pick.id);
                    return (
                      <Button
                        key={pick.id}
                        variant={selected ? "default" : "outline"}
                        size="sm"
                        className="text-[10px] h-6 px-2"
                        onClick={() => togglePick(pick)}
                      >
                        {pick.market_name} • {(pick.odds || 0).toFixed(2)}
                      </Button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
