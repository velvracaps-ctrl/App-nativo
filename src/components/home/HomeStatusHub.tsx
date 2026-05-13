import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useVirtualWallet } from "@/hooks/useVirtualWallet";
import { useStreak } from "@/hooks/useStreak";
import {
  WalletValueIcon,
  AccuracyTargetIcon,
  StreakFlameIcon,
  InsightIcon,
  RefreshIcon,
  AlertPulseIcon,
} from "@/components/icons";
import { HomeHeroDecision } from "@/components/home/HomeHeroDecision";

interface HomeStatusHubProps {
  lastUpdate: Date | null;
}

const KpiCell = ({
  icon,
  label,
  value,
  to,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  to: string;
}) => (
  <Link
    to={to}
    aria-label={`Abrir ${label}`}
    className="flex flex-col items-center gap-1 py-2 first:rounded-l-xl last:rounded-r-xl transition-colors hover:bg-primary/[0.06] active:bg-primary/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
  >
    <div className="flex items-center gap-1.5 text-primary/70">
      {icon}
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground/80 font-medium">
        {label}
      </span>
    </div>
    <span className="text-sm sm:text-base font-bold text-primary tabular-nums leading-none">
      {value}
    </span>
  </Link>
);

export const HomeStatusHub = ({ lastUpdate }: HomeStatusHubProps) => {
  const { user } = useAuth();
  const { wallet } = useVirtualWallet();
  const { streak } = useStreak();

  const [todayWinRate, setTodayWinRate] = useState(0);
  const [scenarios, setScenarios] = useState(0);
  const [alerts, setAlerts] = useState(0);

  useEffect(() => {
    let alive = true;

    const fetchAll = async () => {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const queries: PromiseLike<any>[] = [
        supabase
          .from("predictions")
          .select("id", { count: "exact", head: true })
          .gte("created_at", startOfDay.toISOString()),
        supabase
          .from("predictions")
          .select("id", { count: "exact", head: true })
          .in("category", ["elite_value", "premium"])
          .gte("probability", 0.8)
          .or("is_filtered_out.is.null,is_filtered_out.eq.false"),
      ];

      if (user) {
        queries.push(
          supabase
            .from("virtual_bets")
            .select("result")
            .eq("user_id", user.id)
            .gte("created_at", startOfDay.toISOString()),
        );
      }

      const results = await Promise.all(queries);
      if (!alive) return;

      setScenarios(results[0]?.count ?? 0);
      setAlerts(results[1]?.count ?? 0);

      if (user && results[2]?.data) {
        const data = results[2].data as { result: string }[];
        const wins = data.filter((b) => b.result === "won").length;
        const total = data.length;
        setTodayWinRate(total > 0 ? (wins / total) * 100 : 0);
      }
    };

    fetchAll();
    const interval = setInterval(fetchAll, 60 * 1000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, [user]);

  const updatedLabel = lastUpdate
    ? (() => {
        const diff = Math.floor((Date.now() - lastUpdate.getTime()) / 1000);
        if (diff < 60) return "agora";
        if (diff < 3600) return `${Math.floor(diff / 60)}m`;
        return lastUpdate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      })()
    : "agora";

  const balance = wallet?.balance ?? 0;

  return (
    <Card className="overflow-hidden border-primary/15 bg-gradient-to-b from-primary/[0.04] to-transparent">
      {/* KPIs pessoais */}
      {user && (
        <div className="grid grid-cols-3 divide-x divide-border/40 border-b border-border/40">
          <KpiCell
            icon={<WalletValueIcon size={12} />}
            label="Carteira"
            value={`R$${balance.toFixed(0)}`}
            to="/profile"
          />
          <KpiCell
            icon={<AccuracyTargetIcon size={12} />}
            label="Hoje"
            value={`${todayWinRate.toFixed(0)}%`}
            to="/dashboard"
          />
          <KpiCell
            icon={<StreakFlameIcon size={12} />}
            label="Streak"
            value={`${streak}d`}
            to="/stats"
          />
        </div>
      )}

      {/* Hero da Decisão (ou banner slim) */}
      <div className="min-h-[80px]">
        <HomeHeroDecision embedded />
      </div>

      {/* Status IA */}
      <div className="flex items-center justify-around gap-2 px-3 py-2 border-t border-border/40 bg-primary/[0.02]">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <InsightIcon size={12} className="text-primary/70" />
          <span className="tabular-nums font-semibold text-foreground/80">
            {scenarios.toLocaleString("pt-BR")}
          </span>
          <span>cenários</span>
        </div>
        <span className="h-3 w-px bg-border/60" aria-hidden />
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <RefreshIcon size={12} className="text-primary/70" />
          <span className="font-semibold text-foreground/80">{updatedLabel}</span>
        </div>
        <span className="h-3 w-px bg-border/60" aria-hidden />
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <AlertPulseIcon size={12} className="text-primary/70" />
          <span className="tabular-nums font-semibold text-foreground/80">{alerts}</span>
          <span>alertas</span>
        </div>
      </div>
    </Card>
  );
};