import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useVirtualWallet } from "@/hooks/useVirtualWallet";
import { useStreak } from "@/hooks/useStreak";
import { 
  WalletValueIcon, 
  AccuracyTargetIcon, 
  StreakFlameIcon, 
} from "@/components/icons";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const DashboardHeader = () => {
  const { user } = useAuth();
  const { wallet } = useVirtualWallet();
  const { streak } = useStreak();
  const [todayStats, setTodayStats] = useState({ wins: 0, total: 0, winRate: 0 });

  useEffect(() => {
    const fetchTodayStats = async () => {
      if (!user) return;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data } = await supabase
        .from("virtual_bets")
        .select("result")
        .eq("user_id", user.id)
        .gte("created_at", today.toISOString());

      if (data) {
        const wins = data.filter((b) => b.result === "won").length;
        const total = data.length;
        const winRate = total > 0 ? (wins / total) * 100 : 0;
        setTodayStats({ wins, total, winRate });
      }
    };

    fetchTodayStats();

    const interval = setInterval(() => {
      fetchTodayStats();
    }, 30000);

    return () => clearInterval(interval);
  }, [user]);

  if (!user) return null;

  const balance = wallet?.balance || 0;

  return (
    <Card className="border-border/40 bg-card/80">
      <div className="p-2 sm:p-3">
        {/* Stats Grid — Carteira / Hoje / Streak */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
            {/* Wallet */}
            <div className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-1 sm:px-2.5 py-1 sm:py-1.5 rounded-md bg-primary/5">
              <WalletValueIcon size={14} className="text-primary shrink-0" />
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-[9px] sm:text-[10px] text-muted-foreground leading-none uppercase tracking-wide">Carteira</p>
                <p className="text-[10px] sm:text-xs font-bold text-primary truncate tabular-nums">R${balance.toFixed(0)}</p>
              </div>
            </div>

            {/* Win Rate */}
            <div className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-1 sm:px-2.5 py-1 sm:py-1.5 rounded-md bg-accent/5">
              <AccuracyTargetIcon size={14} className="text-accent shrink-0" />
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-[9px] sm:text-[10px] text-muted-foreground leading-none uppercase tracking-wide">Hoje</p>
                <p className="text-[10px] sm:text-xs font-bold text-accent tabular-nums">{todayStats.winRate.toFixed(0)}%</p>
              </div>
            </div>

            {/* Streak */}
            <div className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-1 sm:px-2.5 py-1 sm:py-1.5 rounded-md bg-accent/5">
              <StreakFlameIcon size={14} className="text-accent shrink-0" />
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-[9px] sm:text-[10px] text-muted-foreground leading-none uppercase tracking-wide">Streak</p>
                <p className="text-[10px] sm:text-xs font-bold text-accent tabular-nums">{streak}d</p>
              </div>
            </div>
        </div>
      </div>
    </Card>
  );
};
