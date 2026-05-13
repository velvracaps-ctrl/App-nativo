import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import NativeBackButton from "@/components/NativeBackButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CrownIcon } from "@/components/icons";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LIVE_STATUSES } from "@/lib/matchStatus";
import { ToolPlaceholder } from "@/components/premium";
import {
  findTool,
  renderToolContent,
  GROUP_LABELS,
  type ToolTier,
} from "@/config/premiumTools";

const LockIcon = ({ size = 14, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

const PremiumTool = () => {
  const { toolId = "" } = useParams();
  const navigate = useNavigate();
  const { loading: authLoading } = useAuth();
  const { isElite, isPremium, loading: subLoading } = useSubscription();
  const [predictions, setPredictions] = useState<any[]>([]);
  const [liveMatches, setLiveMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const tool = findTool(toolId);
  const hasAccess = isPremium || isElite;
  const canUse = (tier: ToolTier) => isElite || tier === "premium";

  useEffect(() => {
    if (authLoading || subLoading || !hasAccess || !tool) return;
    let cancelled = false;

    const needsPredictions = ["value-bet-radar", "confidence-heatmap"].includes(tool.id);
    const needsLive = ["live-momentum", "xg-live-tracker"].includes(tool.id);

    if (!needsPredictions && !needsLive) {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const tasks: Array<PromiseLike<any>> = [];
        if (needsPredictions) {
          tasks.push(
            supabase
              .from("predictions")
              .select(`*, matches!inner(id, home_team, away_team, home_score, away_score, status, elapsed)`)
              .or("is_filtered_out.is.null,is_filtered_out.eq.false")
              .in("category", ["recommended", "premium", "elite_value"])
              .order("performance_score", { ascending: false, nullsFirst: false })
              .order("created_at", { ascending: false })
              .limit(50),
          );
        }
        if (needsLive) {
          tasks.push(
            supabase
              .from("matches")
              .select("*")
              .in("status", LIVE_STATUSES)
              .order("match_date", { ascending: true }),
          );
        }
        const results = await Promise.all(tasks);
        if (cancelled) return;
        let i = 0;
        if (needsPredictions) setPredictions(results[i++]?.data ?? []);
        if (needsLive) setLiveMatches(results[i++]?.data ?? []);
      } catch (err) {
        console.error("PremiumTool fetch error:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [tool?.id, authLoading, subLoading, hasAccess]);

  if (!authLoading && !subLoading && !hasAccess) {
    return <Navigate to="/premium-bets" replace />;
  }

  if (!tool) {
    return <Navigate to="/premium-bets" replace />;
  }

  const unlocked = canUse(tool.tier);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <header className="sticky top-0 z-30 bg-background/85 backdrop-blur-xl border-b border-border/40">
        <div className="container mx-auto px-3 py-2 flex items-center gap-2">
          <NativeBackButton fallbackTo="/premium-bets" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-semibold truncate">
              {GROUP_LABELS[tool.group]}
            </p>
            <div className="flex items-center gap-2 min-w-0">
              <tool.Icon size={16} className="text-primary shrink-0" strokeWidth={1.75} />
              <h1 className="text-sm sm:text-base font-semibold leading-tight truncate">{tool.name}</h1>
            </div>
          </div>
          <Badge
            variant="outline"
            className={cn(
              "shrink-0 text-[9px] uppercase tracking-wide",
              tool.tier === "elite"
                ? "border-primary/40 text-primary bg-primary/5"
                : "border-border/50 text-muted-foreground",
            )}
          >
            {tool.tier}
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-5 space-y-4">
        <p className="text-xs text-muted-foreground">{tool.summary}</p>

        <div className="rounded-xl border border-border/50 bg-card/25 p-4 sm:p-5">
          {!unlocked ? (
            <div className="relative">
              <div className="pointer-events-none select-none blur-[2px] opacity-50">
                {renderToolContent(tool.id, { predictions, liveMatches })}
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70 rounded-lg backdrop-blur-sm">
                <LockIcon size={20} className="text-primary" />
                <p className="text-xs font-semibold">Recurso Elite</p>
                <Link to="/plans">
                  <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1 border-primary/40 text-primary">
                    <CrownIcon size={12} />
                    Fazer upgrade
                  </Button>
                </Link>
              </div>
            </div>
          ) : loading ? (
            <ToolPlaceholder rows={4} rowHeight={64} message="Carregando dados…" />
          ) : (
            renderToolContent(tool.id, { predictions, liveMatches })
          )}
        </div>
      </main>
    </div>
  );
};

export default PremiumTool;