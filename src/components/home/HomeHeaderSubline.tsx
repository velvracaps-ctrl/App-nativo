import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ActivityLineIcon, TrendUpIcon } from "@/components/icons";

/**
 * Linha fina abaixo do Header global na Home.
 * Substitui o destaque de "precisão geral" por dois sinais discretos:
 *  - "IA analisando cenários em tempo real"
 *  - "Índice de Performance: XX/100"
 */
export const HomeHeaderSubline = () => {
  const [perfIndex, setPerfIndex] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    const fetchPerf = async () => {
      // Usa accuracy_metrics overall como proxy de Índice de Performance (0-100)
      const { data } = await supabase
        .from("accuracy_metrics")
        .select("accuracy_rate")
        .eq("metric_type", "overall")
        .maybeSingle();

      if (alive && data?.accuracy_rate != null) {
        setPerfIndex(Math.round(data.accuracy_rate));
      }
    };
    fetchPerf();
    const interval = setInterval(fetchPerf, 5 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="border-b border-border/40 bg-background/60 backdrop-blur-sm">
      <div className="container mx-auto px-3 sm:px-4 py-2">
        <div className="flex items-center justify-between gap-3 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0 text-muted-foreground">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            <ActivityLineIcon size={12} className="text-primary shrink-0 hidden sm:block" />
            <span className="truncate">IA analisando cenários em tempo real</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 text-muted-foreground">
            <TrendUpIcon size={12} className="text-primary" />
            <span className="hidden sm:inline">Índice de Performance:</span>
            <span className="sm:hidden">Performance:</span>
            <span className="font-semibold text-foreground tabular-nums">
              {perfIndex ?? "—"}/100
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};