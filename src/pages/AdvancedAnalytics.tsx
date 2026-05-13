import { useState, useMemo, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import Header from "@/components/Header";
import { PremiumFeatureGate } from "@/components/PremiumFeatureGate";
import { SEO } from "@/components/SEO";
import { supabase } from "@/integrations/supabase/client";
import {
  BarChart3,
  Plus,
  Trash2,
  Calculator,
  Shield,
  AlertTriangle,
  CheckCircle,
  Target,
  RefreshCw,
  TrendingUp,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { ZapIcon as Zap } from "@/components/icons";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { PageHeader } from "@/components/native/PageHeader";

// --- Types ---
interface PredictionRow {
  id: string;
  market_name: string;
  market_type: string;
  probability: number;
  odds: number | null;
  confidence_level: string;
  match_id: string;
  home_team: string;
  away_team: string;
  match_date: string;
  league: string;
  status: string;
}

interface CombinedBet {
  id: string;
  match: string;
  matchId: string;
  market: string;
  odds: number;
  probability: number;
  confidence: string;
}

// --- Hook: fetch real predictions ---
const useLatestPredictions = () => {
  const [predictions, setPredictions] = useState<PredictionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);

    const mapRows = (rows: any[]): PredictionRow[] =>
      rows.map((p: any) => ({
        id: p.id,
        market_name: p.market_name,
        market_type: p.market_type,
        probability: p.probability,
        odds: p.odds,
        confidence_level: p.confidence_level,
        match_id: p.match_id,
        home_team: p.matches.home_team,
        away_team: p.matches.away_team,
        match_date: p.matches.match_date,
        league: p.matches.league,
        status: p.matches.status,
      }));

    // 1) Try upcoming/live matches first
    const { data: upcoming } = await (supabase
      .from("predictions")
      .select(`
        id, market_name, market_type, probability, odds, confidence_level, match_id,
        matches!inner (home_team, away_team, match_date, league, status)
      `) as any)
      .in("matches.status", ["NS", "TBD", "1H", "2H", "HT", "LIVE"])
      .gte("probability", 0.55)
      .not("odds", "is", null)
      .gt("odds", 1)
      .order("probability", { ascending: false })
      .limit(100);

    if (upcoming && upcoming.length > 0) {
      setPredictions(mapRows(upcoming));
      setLoading(false);
      return;
    }

    // 2) Fallback: most recent matches (any status) with high confidence
    const { data: recent, error } = await supabase
      .from("predictions")
      .select(`
        id, market_name, market_type, probability, odds, confidence_level, match_id,
        matches!inner (home_team, away_team, match_date, league, status)
      `)
      .gte("probability", 0.6)
      .not("odds", "is", null)
      .gt("odds", 1.15)
      .order("match_id", { ascending: false })
      .limit(150);

    if (error) {
      console.error("Error fetching predictions:", error);
      setPredictions([]);
    } else if (recent) {
      const mapped = mapRows(recent);
      // Deduplicate by match — keep best per match
      const byMatch: Record<string, PredictionRow[]> = {};
      mapped.forEach((p) => {
        if (!byMatch[p.match_id]) byMatch[p.match_id] = [];
        byMatch[p.match_id].push(p);
      });
      // Sort matches by date desc, take top 20 matches
      const sortedMatches = Object.entries(byMatch)
        .sort(([, a], [, b]) => new Date(b[0].match_date).getTime() - new Date(a[0].match_date).getTime())
        .slice(0, 20);
      const final = sortedMatches.flatMap(([, preds]) =>
        preds.sort((a, b) => b.probability - a.probability).slice(0, 5)
      );
      setPredictions(final);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);
  return { predictions, loading, refetch: fetchData };
};

// --- Hook: accuracy by market ---
const useMarketAccuracy = () => {
  const [accuracy, setAccuracy] = useState<Record<string, { total: number; rate: number }>>({});

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.rpc("get_market_accuracy" as any).limit(20);
      // fallback: manual query
      if (!data) {
        const { data: raw } = await supabase
          .from("prediction_results")
          .select("market_name, was_accurate");
        if (raw) {
          const acc: Record<string, { total: number; correct: number }> = {};
          raw.forEach((r: any) => {
            if (!acc[r.market_name]) acc[r.market_name] = { total: 0, correct: 0 };
            acc[r.market_name].total++;
            if (r.was_accurate) acc[r.market_name].correct++;
          });
          const result: Record<string, { total: number; rate: number }> = {};
          Object.entries(acc).forEach(([k, v]) => {
            if (v.total >= 5) result[k] = { total: v.total, rate: (v.correct / v.total) * 100 };
          });
          setAccuracy(result);
        }
      }
    };
    fetch();
  }, []);

  return accuracy;
};

// --- AI Suggested Combos ---
const AISuggestedCombos = ({ predictions }: { predictions: PredictionRow[] }) => {
  const combos = useMemo(() => {
    if (predictions.length === 0) return [];

    // Group by match
    const byMatch: Record<string, PredictionRow[]> = {};
    predictions.forEach((p) => {
      if (!byMatch[p.match_id]) byMatch[p.match_id] = [];
      byMatch[p.match_id].push(p);
    });

    // Get best prediction per match (highest prob with decent odds)
    const bestPerMatch = Object.values(byMatch)
      .map((preds) => {
        // Prefer high probability + reasonable odds
        return preds.sort((a, b) => {
          const scoreA = a.probability * (a.odds || 1);
          const scoreB = b.probability * (b.odds || 1);
          return scoreB - scoreA;
        })[0];
      })
      .filter((p) => p.odds && p.odds >= 1.2 && p.probability >= 0.6)
      .sort((a, b) => b.probability - a.probability);

    // Generate 3 combos: safe (2 picks), balanced (3), aggressive (4-5)
    const result: { name: string; icon: string; description: string; picks: PredictionRow[]; risk: string }[] = [];

    if (bestPerMatch.length >= 2) {
      result.push({
        name: "Combo Seguro",
        icon: "🛡️",
        description: "2 seleções de alta confiança, odds moderadas",
        picks: bestPerMatch.slice(0, 2),
        risk: "Baixo",
      });
    }
    if (bestPerMatch.length >= 3) {
      result.push({
        name: "Combo Equilibrado",
        icon: "⚖️",
        description: "3 seleções com bom equilíbrio risco/retorno",
        picks: bestPerMatch.slice(0, 3),
        risk: "Médio",
      });
    }
    if (bestPerMatch.length >= 4) {
      const aggressive = bestPerMatch
        .filter((p) => p.odds && p.odds >= 1.5)
        .slice(0, Math.min(5, bestPerMatch.length));
      if (aggressive.length >= 3) {
        result.push({
          name: "Combo Agressivo",
          icon: "🔥",
          description: `${aggressive.length} seleções com odds altas para retorno máximo`,
          picks: aggressive,
          risk: "Alto",
        });
      }
    }

    return result;
  }, [predictions]);

  if (combos.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Sparkles className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-40" />
        <p className="text-sm text-muted-foreground">
          Nenhum jogo disponível para gerar combinadas no momento.
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          As sugestões são geradas com base nos jogos e predições mais recentes.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-primary/5 border-primary/20">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Combinadas Inteligentes</p>
            <p className="text-xs text-muted-foreground mt-1">
              Geradas automaticamente com base nas predições de maior confiança da IA.
              Cada combo é otimizado para diferentes perfis de risco.
            </p>
          </div>
        </div>
      </Card>

      {combos.map((combo, ci) => {
        const totalOdds = combo.picks.reduce((acc, p) => acc * (p.odds || 1), 1);
        const combinedProb = combo.picks.reduce((acc, p) => acc * p.probability, 1) * 100;
        const ev = combinedProb * totalOdds / 100;

        return (
          <motion.div
            key={ci}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: ci * 0.1 }}
          >
            <Card className="p-4 overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{combo.icon}</span>
                  <div>
                    <p className="text-sm font-bold">{combo.name}</p>
                    <p className="text-xs text-muted-foreground">{combo.description}</p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={
                    combo.risk === "Baixo"
                      ? "border-primary/30 text-primary"
                      : combo.risk === "Médio"
                      ? "border-secondary/30 text-secondary-foreground"
                      : "border-destructive/30 text-destructive"
                  }
                >
                  Risco {combo.risk}
                </Badge>
              </div>

              {/* Picks */}
              <div className="space-y-2 mb-3">
                {combo.picks.map((pick, pi) => (
                  <div
                    key={pi}
                    className="flex items-center justify-between bg-muted/30 rounded-lg px-3 py-2"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">
                        {pick.home_team} vs {pick.away_team}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {pick.league} • {pick.market_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">
                        {(pick.probability * 100).toFixed(0)}%
                      </span>
                      <Badge variant="secondary" className="font-mono text-xs">
                        {(pick.odds || 0).toFixed(2)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/50">
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground">Odds Total</p>
                  <p className="text-sm font-bold text-primary">{totalOdds.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground">Prob. Combinada</p>
                  <p className="text-sm font-bold">{combinedProb.toFixed(1)}%</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground">EV (Valor Esperado)</p>
                  <p className={`text-sm font-bold ${ev >= 1 ? "text-primary" : "text-destructive"}`}>
                    {ev.toFixed(2)}x
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};

// --- Auto Value Bets from DB ---
const AutoValueBets = ({ predictions }: { predictions: PredictionRow[] }) => {
  const valueBets = useMemo(() => {
    return predictions
      .filter((p) => {
        if (!p.odds || p.odds <= 1) return false;
        const impliedProb = 1 / p.odds;
        const edge = (p.probability * p.odds - 1) * 100;
        return edge >= 5; // 5% minimum edge
      })
      .map((p) => {
        const impliedProb = 1 / (p.odds || 1);
        const edge = (p.probability * (p.odds || 1) - 1) * 100;
        const kelly = Math.max(
          0,
          (p.probability * ((p.odds || 1) - 1) - (1 - p.probability)) / ((p.odds || 1) - 1)
        );
        return { ...p, impliedProb, edge, kelly };
      })
      .sort((a, b) => b.edge - a.edge)
      .slice(0, 15);
  }, [predictions]);

  if (valueBets.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Target className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-40" />
        <p className="text-sm text-muted-foreground">
          Nenhuma value bet identificada nos jogos atuais.
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Value bets aparecem quando a probabilidade real é maior que a implícita nas odds (edge ≥ 5%).
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-primary/5 border-primary/20">
        <div className="flex items-start gap-3">
          <Target className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Value Bets Detectadas</p>
            <p className="text-xs text-muted-foreground mt-1">
              {valueBets.length} oportunidade{valueBets.length !== 1 ? "s" : ""} com edge ≥ 5% identificada{valueBets.length !== 1 ? "s" : ""} automaticamente.
              Aposte com Kelly fracionário (25-50%) para gerenciar risco.
            </p>
          </div>
        </div>
      </Card>

      {valueBets.map((vb, i) => (
        <motion.div
          key={vb.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {vb.home_team} vs {vb.away_team}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {vb.league} • {vb.market_name}
                </p>
              </div>
              <Badge
                className={
                  vb.edge >= 20
                    ? "bg-primary/10 text-primary border-primary/20"
                    : vb.edge >= 10
                    ? "bg-primary/5 text-primary border-primary/10"
                    : "bg-muted text-muted-foreground"
                }
              >
                +{vb.edge.toFixed(1)}% edge
              </Badge>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-3">
              <div className="text-center bg-muted/30 rounded-lg py-2">
                <p className="text-[10px] text-muted-foreground">Prob. IA</p>
                <p className="text-xs font-bold">{(vb.probability * 100).toFixed(0)}%</p>
              </div>
              <div className="text-center bg-muted/30 rounded-lg py-2">
                <p className="text-[10px] text-muted-foreground">Odds</p>
                <p className="text-xs font-bold font-mono">{(vb.odds || 0).toFixed(2)}</p>
              </div>
              <div className="text-center bg-muted/30 rounded-lg py-2">
                <p className="text-[10px] text-muted-foreground">Prob. Implícita</p>
                <p className="text-xs font-bold">{(vb.impliedProb * 100).toFixed(0)}%</p>
              </div>
              <div className="text-center bg-muted/30 rounded-lg py-2">
                <p className="text-[10px] text-muted-foreground">Kelly</p>
                <p className="text-xs font-bold text-primary">{(vb.kelly * 100).toFixed(1)}%</p>
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

// --- Manual Combined Bets Calculator ---
const CombinedBetsCalculator = ({ predictions }: { predictions: PredictionRow[] }) => {
  const [bets, setBets] = useState<CombinedBet[]>([]);
  const [stake, setStake] = useState<number>(100);

  const addFromPrediction = (p: PredictionRow) => {
    if (bets.find((b) => b.id === p.id)) {
      toast.info("Seleção já adicionada");
      return;
    }
    setBets((prev) => [
      ...prev,
      {
        id: p.id,
        match: `${p.home_team} vs ${p.away_team}`,
        matchId: p.match_id,
        market: p.market_name,
        odds: p.odds || 1,
        probability: p.probability,
        confidence: p.confidence_level,
      },
    ]);
  };

  const removeBet = (id: string) => setBets((prev) => prev.filter((b) => b.id !== id));

  const totalOdds = bets.reduce((acc, b) => acc * b.odds, 1);
  const potentialReturn = stake * totalOdds;
  const combinedProb = bets.length > 0 ? bets.reduce((acc, b) => acc * b.probability, 1) * 100 : 0;
  const ev = combinedProb > 0 ? (combinedProb * totalOdds) / 100 : 0;

  // Group available predictions by match for selection
  const availableByMatch = useMemo(() => {
    const groups: Record<string, PredictionRow[]> = {};
    predictions
      .filter((p) => p.odds && p.odds > 1.1 && p.probability >= 0.5)
      .forEach((p) => {
        const key = p.match_id;
        if (!groups[key]) groups[key] = [];
        groups[key].push(p);
      });
    // Keep only top 3 per match, limit to 10 matches
    return Object.entries(groups)
      .slice(0, 10)
      .map(([, preds]) => ({
        match: `${preds[0].home_team} vs ${preds[0].away_team}`,
        league: preds[0].league,
        picks: preds.slice(0, 4),
      }));
  }, [predictions]);

  return (
    <div className="space-y-4">
      {/* Stats summary */}
      {bets.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="p-3 text-center bg-muted/30">
            <p className="text-[10px] text-muted-foreground">Odds Total</p>
            <p className="text-lg font-bold text-primary">{totalOdds.toFixed(2)}</p>
          </Card>
          <Card className="p-3 text-center bg-muted/30">
            <p className="text-[10px] text-muted-foreground">Retorno</p>
            <p className="text-lg font-bold">R$ {potentialReturn.toFixed(0)}</p>
          </Card>
          <Card className="p-3 text-center bg-muted/30">
            <p className="text-[10px] text-muted-foreground">Prob. Combinada</p>
            <p className="text-lg font-bold">{combinedProb.toFixed(1)}%</p>
          </Card>
          <Card className="p-3 text-center bg-muted/30">
            <p className="text-[10px] text-muted-foreground">EV</p>
            <p className={`text-lg font-bold ${ev >= 1 ? "text-primary" : "text-destructive"}`}>
              {ev.toFixed(2)}x
            </p>
          </Card>
        </div>
      )}

      {/* Stake */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground whitespace-nowrap">Valor:</span>
        <Input
          type="number"
          value={stake}
          onChange={(e) => setStake(Number(e.target.value))}
          className="w-28 h-8 text-sm"
          min={1}
        />
      </div>

      {/* Selected bets */}
      <AnimatePresence>
        {bets.map((bet, i) => (
          <motion.div
            key={bet.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <Card className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="text-xs font-bold text-primary w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{bet.match}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{bet.market}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] text-muted-foreground">
                  {(bet.probability * 100).toFixed(0)}%
                </span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {bet.odds.toFixed(2)}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeBet(bet.id)}
                  className="h-7 w-7 text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Risk analysis */}
      {bets.length >= 2 && (
        <Card className={`p-3 ${ev >= 1 ? "bg-primary/5 border-primary/20" : "bg-destructive/5 border-destructive/20"}`}>
          <div className="flex items-center gap-2">
            {ev >= 1 ? (
              <CheckCircle className="h-4 w-4 text-primary shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
            )}
            <p className="text-xs">
              {ev >= 1.1
                ? `Combinada com valor positivo (EV ${ev.toFixed(2)}x). Boa relação risco/retorno.`
                : ev >= 1
                ? `Combinada com valor neutro. Retorno justo pelo risco assumido.`
                : `Combinada sem valor (EV ${ev.toFixed(2)}x < 1). Considere ajustar as seleções.`}
            </p>
          </div>
        </Card>
      )}

      {/* Available predictions to add */}
      <div className="mt-2">
        <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
          <Plus className="h-3 w-3" /> Selecione predições para montar sua combinada
        </p>
        {availableByMatch.length === 0 ? (
          <Card className="p-6 text-center">
            <Calculator className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-40" />
            <p className="text-xs text-muted-foreground">Nenhuma predição disponível no momento</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {availableByMatch.map((group, gi) => (
              <Card key={gi} className="p-3">
                <p className="text-xs font-medium mb-2">{group.match}</p>
                <p className="text-[10px] text-muted-foreground mb-2">{group.league}</p>
                <div className="flex flex-wrap gap-1.5">
                  {group.picks.map((pick) => {
                    const isSelected = bets.find((b) => b.id === pick.id);
                    return (
                      <Button
                        key={pick.id}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        className="text-[10px] h-7 px-2"
                        onClick={() =>
                          isSelected ? removeBet(pick.id) : addFromPrediction(pick)
                        }
                      >
                        {pick.market_name} • {(pick.odds || 0).toFixed(2)}
                      </Button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main Page ---
const AdvancedAnalytics = () => {
  const { predictions, loading, refetch } = useLatestPredictions();

  return (
    <>
      <SEO
        title="Análises Combinadas Elite | TipsterMax"
        description="Ferramentas avançadas para apostas combinadas, surebets e value bets."
      />
      <Header />
      <PageHeader title="Análises Combinadas Elite" subtitle="Surebets, value bets e EV" backTo="/" />
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <PremiumFeatureGate
          feature="Análises Combinadas"
          description="Ferramentas avançadas para apostas combinadas, detecção de surebets e cálculo de value bets."
          requiredTier="elite"
          benefits={[
            "Combinadas inteligentes geradas por IA",
            "Detecção automática de value bets",
            "Calculadora com Kelly Criterion",
            "Análise de risco em tempo real",
          ]}
        >
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Análises Combinadas</h1>
                <p className="text-sm text-muted-foreground">
                  {predictions.length} predições disponíveis
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Badge className="bg-primary/10 text-primary border-primary/20">Elite</Badge>
                <Button variant="ghost" size="icon" onClick={refetch} className="h-8 w-8">
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 rounded-xl" />
                ))}
              </div>
            ) : (
              <Tabs defaultValue="sugestoes" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="sugestoes" className="text-xs sm:text-sm">
                    <Sparkles className="h-4 w-4 mr-1 hidden sm:inline" />
                    Sugestões IA
                  </TabsTrigger>
                  <TabsTrigger value="valuebets" className="text-xs sm:text-sm">
                    <Target className="h-4 w-4 mr-1 hidden sm:inline" />
                    Value Bets
                  </TabsTrigger>
                  <TabsTrigger value="montar" className="text-xs sm:text-sm">
                    <Calculator className="h-4 w-4 mr-1 hidden sm:inline" />
                    Montar
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="sugestoes" className="mt-4">
                  <AISuggestedCombos predictions={predictions} />
                </TabsContent>
                <TabsContent value="valuebets" className="mt-4">
                  <AutoValueBets predictions={predictions} />
                </TabsContent>
                <TabsContent value="montar" className="mt-4">
                  <CombinedBetsCalculator predictions={predictions} />
                </TabsContent>
              </Tabs>
            )}
          </div>
        </PremiumFeatureGate>
      </main>
    </>
  );
};

export default AdvancedAnalytics;
