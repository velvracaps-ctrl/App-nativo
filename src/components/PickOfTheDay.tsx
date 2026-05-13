import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { TrophyIcon, TrendUpIcon, TargetIcon } from "@/components/icons";

interface DailyPick {
  id: string;
  pick_date: string;
  score: number;
  adjusted_probability: number;
  reasoning: string;
  decision: string | null;
  alternative_reasoning: string | null;
  no_pick_reason?: string | null;
  quality_score?: number | null;
  prediction: {
    id: string;
    market_name: string;
    market_odds: number | null;
    odds: number | null;
    expected_value: number | null;
    risk_level: string | null;
    confidence_level: string;
    is_premium: boolean;
    justification: string;
    analysis_layers?: { tier?: string } | null;
  } | null;
  match: {
    id: string;
    home_team: string;
    away_team: string;
    home_team_logo: string | null;
    away_team_logo: string | null;
    league: string;
    status: string;
    match_date: string;
  } | null;
}

const tierStyles: Record<string, { label: string; cls: string }> = {
  elite: { label: "ELITE", cls: "bg-primary/15 text-primary border-primary/30" },
  forte: { label: "FORTE", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  bom: { label: "BOM", cls: "bg-sky-500/15 text-sky-400 border-sky-500/30" },
  leve: { label: "LEVE", cls: "bg-muted text-muted-foreground border-border" },
};

const decisionLabel: Record<string, string> = {
  entrar: "✅ Entrar",
  entrar_com_odd_maior: "⏳ Entrar c/ odd maior",
  aguardar_ao_vivo: "👁 Aguardar ao vivo",
  evitar: "🛑 Evitar",
};

export const PickOfTheDay = () => {
  const [pick, setPick] = useState<DailyPick | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    const fetchPick = async () => {
      const today = new Date().toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from("daily_picks")
        .select(`
          id, pick_date, score, quality_score, adjusted_probability, reasoning, decision,
          alternative_reasoning, no_pick_reason,
          prediction:predictions!daily_picks_prediction_id_fkey (
            id, market_name, market_odds, odds, expected_value,
            risk_level, confidence_level, is_premium, justification,
            analysis_layers
          ),
          match:matches!daily_picks_match_id_fkey (
            id, home_team, away_team, home_team_logo, away_team_logo,
            league, status, match_date
          )
        `)
        .eq("pick_date", today)
        .maybeSingle();

      if (!alive) return;
      if (!error && data) setPick(data as unknown as DailyPick);
      setLoading(false);
    };

    fetchPick();
    const interval = setInterval(fetchPick, 5 * 60 * 1000);
    return () => { alive = false; clearInterval(interval); };
  }, []);

  if (loading || !pick) return null;

  // Estado: hoje não há palpite com valor suficiente
  if (!pick.prediction || !pick.match) {
    return (
      <Card className="relative overflow-hidden border border-border/60 bg-gradient-to-br from-background to-muted/10">
        <div className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted/50">
              <TrophyIcon size={16} className="text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Palpite do Dia
              </h3>
              <p className="text-[10px] text-muted-foreground">Disciplina &gt; Volume</p>
            </div>
          </div>
          <div className="rounded-lg border border-dashed border-border/60 bg-muted/10 p-4 text-center space-y-2">
            <p className="text-sm font-medium">
              Hoje não há Palpite do Dia com valor suficiente.
            </p>
            {pick.no_pick_reason && (
              <p className="text-[11px] text-muted-foreground">
                Motivo: {pick.no_pick_reason}
              </p>
            )}
            <p className="text-[10px] text-muted-foreground pt-1">
              Não recomendamos jogos sem vantagem matemática real. Volte amanhã.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const { prediction, match } = pick;
  const tier = prediction.analysis_layers?.tier || "bom";
  const tierStyle = tierStyles[tier] || tierStyles.bom;
  const probPercent = Math.round(Number(pick.adjusted_probability) * 100);
  const odds = Number(prediction.market_odds || prediction.odds || 0);
  const ev = Number(prediction.expected_value || 0) * 100;
  const qualityScore = pick.quality_score ?? pick.score;

  return (
    <Card className="relative overflow-hidden border border-primary/30 bg-gradient-to-br from-background via-background to-primary/5">
      {/* Glow accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15">
              <TrophyIcon size={16} className="text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">
                Palpite do Dia
              </h3>
              <p className="text-[10px] text-muted-foreground">
                Quality Score {qualityScore}/100 · EV+ confirmado
              </p>
            </div>
          </div>
          <Badge variant="outline" className={`text-[10px] font-bold ${tierStyle.cls}`}>
            {tierStyle.label}
          </Badge>
        </div>

        {/* Match */}
        <div className="flex items-center justify-between rounded-lg bg-muted/30 p-3">
          <div className="flex flex-1 items-center gap-2 min-w-0">
            {match.home_team_logo && (
              <img src={match.home_team_logo} alt={match.home_team} className="h-8 w-8 object-contain shrink-0" />
            )}
            <span className="text-sm font-medium truncate">{match.home_team}</span>
          </div>
          <span className="px-3 text-xs text-muted-foreground">vs</span>
          <div className="flex flex-1 items-center gap-2 justify-end min-w-0">
            <span className="text-sm font-medium truncate text-right">{match.away_team}</span>
            {match.away_team_logo && (
              <img src={match.away_team_logo} alt={match.away_team} className="h-8 w-8 object-contain shrink-0" />
            )}
          </div>
        </div>

        <div className="text-[11px] text-muted-foreground text-center">{match.league}</div>

        {/* Market + numbers */}
        <div className="space-y-3 rounded-lg border border-border/40 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TargetIcon size={14} className="text-primary" />
              <span className="text-sm font-semibold">{prediction.market_name}</span>
            </div>
            {pick.decision && (
              <Badge variant="secondary" className="text-[10px]">
                {decisionLabel[pick.decision] || pick.decision}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-md bg-muted/40 p-2">
              <div className="text-[10px] text-muted-foreground">Probabilidade</div>
              <div className="text-lg font-bold tabular-nums text-primary">{probPercent}%</div>
            </div>
            <div className="rounded-md bg-muted/40 p-2">
              <div className="text-[10px] text-muted-foreground">Odd</div>
              <div className="text-lg font-bold tabular-nums">{odds > 0 ? odds.toFixed(2) : "—"}</div>
            </div>
            <div className="rounded-md bg-muted/40 p-2">
              <div className="text-[10px] text-muted-foreground">EV</div>
              <div className={`text-lg font-bold tabular-nums ${ev >= 5 ? "text-primary" : ev >= 0 ? "text-emerald-400" : "text-muted-foreground"}`}>
                {ev >= 0 ? "+" : ""}{ev.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Probability bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-primary/60 transition-all duration-700"
              style={{ width: `${probPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <TrendUpIcon size={10} className="text-primary" />
              Confiança {prediction.confidence_level}
            </span>
            {prediction.risk_level && (
              <span>Risco {prediction.risk_level}</span>
            )}
          </div>
        </div>

        {/* Reasoning */}
        <div className="rounded-md bg-muted/20 p-3">
          <pre className="whitespace-pre-wrap font-sans text-xs text-muted-foreground leading-relaxed">
            {pick.reasoning}
          </pre>
        </div>

        {/* Plan B */}
        {pick.alternative_reasoning && (
          <div className="rounded-md border border-dashed border-border/60 p-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
              Plano B conservador
            </div>
            <p className="text-xs text-muted-foreground">{pick.alternative_reasoning}</p>
          </div>
        )}

        <Link to={`/match/${match.id}`} className="block">
          <Button variant="outline" size="sm" className="w-full border-primary/30 hover:bg-primary/5">
            Ver análise completa
          </Button>
        </Link>

        <p className="text-center text-[10px] text-muted-foreground">
          ⚠️ Apenas 1 palpite por dia. Foco em valor matemático, não em popularidade.
        </p>
      </div>
    </Card>
  );
};

export default PickOfTheDay;