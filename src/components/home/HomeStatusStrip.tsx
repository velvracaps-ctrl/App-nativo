import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { InsightIcon, RefreshIcon, BellIcon } from "@/components/icons";

interface StatusPillProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: "live" | "neutral" | "primary" | "accent";
}

const StatusPill = ({ icon, label, value, accent = "neutral" }: StatusPillProps) => {
  const tone =
    accent === "live"
      ? "bg-destructive/5 border-destructive/20"
      : accent === "primary"
      ? "bg-primary/5 border-primary/20"
      : accent === "accent"
      ? "bg-accent/5 border-accent/20"
      : "bg-muted/30 border-border/50";

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-full border ${tone} min-w-0`}>
      <div className="shrink-0">{icon}</div>
      <div className="min-w-0 flex flex-col leading-tight">
        <span className="text-[9px] uppercase tracking-wide text-muted-foreground truncate">{label}</span>
        <span className="text-xs font-semibold truncate tabular-nums">{value}</span>
      </div>
    </div>
  );
};

interface HomeStatusStripProps {
  lastUpdate: Date | null;
}

export const HomeStatusStrip = ({ lastUpdate }: HomeStatusStripProps) => {
  const [scenarios, setScenarios] = useState<number>(0);
  const [alerts, setAlerts] = useState<number>(0);

  useEffect(() => {
    const fetchCounts = async () => {
      // Cenários analisados hoje
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const { count: predCount } = await supabase
        .from("predictions")
        .select("id", { count: "exact", head: true })
        .gte("created_at", startOfDay.toISOString());

      setScenarios(predCount ?? 0);

      // Alertas ativos: predições elite_value ou alta probabilidade upcoming/live
      const { count: alertCount } = await supabase
        .from("predictions")
        .select("id", { count: "exact", head: true })
        .in("category", ["elite_value", "premium"])
        .gte("probability", 0.8)
        .or("is_filtered_out.is.null,is_filtered_out.eq.false");

      setAlerts(alertCount ?? 0);
    };

    fetchCounts();
    const interval = setInterval(fetchCounts, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const updatedLabel = lastUpdate
    ? (() => {
        const diff = Math.floor((Date.now() - lastUpdate.getTime()) / 1000);
        if (diff < 60) return "agora";
        if (diff < 3600) return `${Math.floor(diff / 60)} min`;
        return lastUpdate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      })()
    : "agora";

  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 pb-1">
      <StatusPill
        icon={<InsightIcon size={14} className="text-primary" />}
        label="Cenários"
        value={scenarios.toLocaleString("pt-BR")}
        accent="primary"
      />
      <StatusPill
        icon={<RefreshIcon size={14} className="text-accent" />}
        label="Atualizado"
        value={updatedLabel}
        accent="accent"
      />
      <StatusPill
        icon={<BellIcon size={14} className="text-primary" />}
        label="Alertas"
        value={String(alerts)}
        accent="primary"
      />
    </div>
  );
};