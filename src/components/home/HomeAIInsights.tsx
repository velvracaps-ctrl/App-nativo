import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { InsightIcon, TrendUpIcon, SparkleIcon } from "@/components/icons";

interface Insight {
  id: string;
  title: string;
  detail: string;
  href: string;
  icon: React.ReactNode;
  tone: string;
}

export const HomeAIInsights = () => {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    const fetchInsights = async () => {
      const { data: preds } = await supabase
        .from("predictions")
        .select(`
          id, market_name, probability, category, expected_value, edge_percentage,
          matches!inner ( id, home_team, away_team, status )
        `)
        .or("is_filtered_out.is.null,is_filtered_out.eq.false")
        .in("category", ["elite_value", "premium", "recommended"])
        .order("probability", { ascending: false })
        .limit(50);

      if (!alive || !preds) return;

      const valid = preds.filter(
        (p: any) => p.matches && (p.matches.status === "upcoming" || p.matches.status === "live"),
      );

      const eliteValue = valid.find((p: any) => p.category === "elite_value");
      const highEdge = [...valid]
        .filter((p: any) => (p.edge_percentage ?? 0) > 5)
        .sort((a: any, b: any) => (b.edge_percentage ?? 0) - (a.edge_percentage ?? 0))[0];
      const consensus = valid.find((p: any) => p.probability >= 0.85 && p.id !== eliteValue?.id);

      const out: Insight[] = [];
      if (eliteValue) {
        out.push({
          id: eliteValue.id,
          title: "Elite Value detectado",
          detail: `${eliteValue.matches.home_team} vs ${eliteValue.matches.away_team} • ${eliteValue.market_name}`,
          href: `/match/${eliteValue.matches.id}`,
          icon: <SparkleIcon size={16} className="text-primary" />,
          tone: "border-primary/20 bg-primary/5",
        });
      }
      if (highEdge && highEdge.id !== eliteValue?.id) {
        out.push({
          id: highEdge.id,
          title: `Edge de ${(highEdge.edge_percentage ?? 0).toFixed(1)}% identificado`,
          detail: `${highEdge.matches.home_team} vs ${highEdge.matches.away_team} • ${highEdge.market_name}`,
          href: `/match/${highEdge.matches.id}`,
          icon: <TrendUpIcon size={16} className="text-primary" />,
          tone: "border-primary/20 bg-primary/5",
        });
      }
      if (consensus && !out.find((i) => i.id === consensus.id)) {
        out.push({
          id: consensus.id,
          title: `Consenso forte: ${Math.round(consensus.probability * 100)}%`,
          detail: `${consensus.matches.home_team} vs ${consensus.matches.away_team} • ${consensus.market_name}`,
          href: `/match/${consensus.matches.id}`,
          icon: <InsightIcon size={16} className="text-accent" />,
          tone: "border-accent/20 bg-accent/5",
        });
      }

      setInsights(out.slice(0, 3));
      setLoading(false);
    };

    fetchInsights();
    const interval = setInterval(fetchInsights, 5 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-semibold tracking-tight">Insights da IA</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (insights.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <InsightIcon size={16} className="text-primary" />
        <h2 className="text-base sm:text-lg font-semibold tracking-tight">Insights da IA</h2>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {insights.map((i) => (
          <Link key={i.id} to={i.href} className="block">
            <Card className={`p-4 h-full hover:scale-[1.01] transition-transform ${i.tone}`}>
              <div className="flex items-center gap-2 mb-2">
                {i.icon}
                <p className="text-sm font-semibold leading-tight">{i.title}</p>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">{i.detail}</p>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
};