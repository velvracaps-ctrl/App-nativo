import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendUpIcon, TrendDownIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

// Activity pulse icon for live data
const ActivityIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface LiveProbabilitiesProps {
  matchId: string;
}

interface PredictionUpdate {
  id: string;
  market_name: string;
  probability: number;
  confidence_level: string;
  previous_probability?: number;
}

export const LiveProbabilities = ({ matchId }: LiveProbabilitiesProps) => {
  const [predictions, setPredictions] = useState<PredictionUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPredictions = async () => {
      const { data } = await supabase
        .from("predictions")
        .select("*")
        .eq("match_id", matchId)
        .order("probability", { ascending: false });

      if (data) {
        setPredictions(data as PredictionUpdate[]);
        setLoading(false);
      }
    };

    fetchPredictions();

    // Setup Realtime subscription
    const channel = supabase
      .channel(`predictions-${matchId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "predictions",
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            setPredictions((prev) => {
              const updated = prev.map((p) => {
                if (p.id === payload.new.id) {
                  return {
                    ...payload.new,
                    previous_probability: p.probability,
                  } as PredictionUpdate;
                }
                return p;
              });
              return updated.sort((a, b) => b.probability - a.probability);
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [matchId]);

  if (loading) {
    return (
      <Card className="p-6 border-primary/30">
        <div className="flex items-center gap-2 mb-4">
          <ActivityIcon size={20} className="text-primary animate-pulse" />
          <h3 className="font-bold text-lg">Probabilidades ao Vivo</h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 border-primary/30 shadow-[0_0_20px_hsl(var(--neon-green)/0.2)]">
      <div className="flex items-center gap-2 mb-4">
        <ActivityIcon size={20} className="text-primary animate-pulse" />
        <h3 className="font-bold text-lg">Probabilidades ao Vivo</h3>
        <Badge className="bg-primary/20 text-primary border-primary/50 ml-auto">
          LIVE
        </Badge>
      </div>

      <div className="space-y-3">
        {predictions.slice(0, 5).map((pred) => {
          const probPercent = Math.round(pred.probability * 100);
          const prevPercent = pred.previous_probability
            ? Math.round(pred.previous_probability * 100)
            : probPercent;
          const change = probPercent - prevPercent;

          return (
            <div
              key={pred.id}
              className={cn(
                "p-4 rounded-lg border transition-all duration-500",
                change !== 0 && "border-primary/50 bg-primary/5"
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{pred.market_name}</span>
                  {change !== 0 && (
                    <div className="flex items-center gap-1 text-xs">
                      {change > 0 ? (
                        <>
                          <TrendUpIcon size={12} className="text-primary" />
                          <span className="text-primary">+{change}%</span>
                        </>
                      ) : (
                        <>
                          <TrendDownIcon size={12} className="text-destructive" />
                          <span className="text-destructive">{change}%</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
                <Badge
                  className={cn(
                    "text-xs",
                    pred.confidence_level === "Alta" &&
                      "bg-primary/20 text-primary border-primary/50",
                    pred.confidence_level === "Média" &&
                      "bg-secondary/20 text-secondary-foreground border-secondary/50",
                    pred.confidence_level === "Baixa" &&
                      "bg-muted text-muted-foreground border-muted"
                  )}
                >
                  {probPercent}%
                </Badge>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000 ease-out"
                  style={{ width: `${probPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
