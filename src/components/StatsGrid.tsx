import { Card } from "./ui/card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { InfoDisclosure } from "@/components/native/InfoDisclosure";

interface StatItem {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: "primary" | "secondary" | "accent";
  /** Descrição exibida no Drawer/Dialog ao tocar a métrica */
  description?: string;
  /** Conteúdo extra (gráfico, lista) dentro do disclosure */
  details?: ReactNode;
  /** CTA opcional: link para página de detalhes (desktop navega direto) */
  ctaLabel?: string;
  ctaHref?: string;
}

interface StatsGridProps {
  stats: StatItem[];
  columns?: 2 | 3 | 4;
}

export const StatsGrid = ({ stats, columns = 3 }: StatsGridProps) => {
  const gridCols = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
  };

  return (
    <div className={cn("grid gap-3", gridCols[columns])}>
      {stats.map((stat, index) => {
        const card = (
          <Card className="p-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl font-bold tabular-nums">{stat.value}</p>
                  {stat.trend && (
                    <span className={cn(
                      "text-xs font-medium",
                      stat.trend.isPositive ? "text-primary" : "text-destructive"
                    )}>
                      {stat.trend.isPositive ? "+" : ""}{stat.trend.value}%
                    </span>
                  )}
                </div>
              </div>
              
              <div className="h-9 w-9 rounded-md bg-muted flex items-center justify-center shrink-0">
                {stat.icon}
              </div>
            </div>
          </Card>
        );

        return (
          <InfoDisclosure
            key={index}
            title={stat.label}
            description={stat.description ?? `Valor atual: ${stat.value}`}
            body={
              <div className="space-y-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold tabular-nums">{stat.value}</span>
                  {stat.trend && (
                    <span className={cn(
                      "text-sm font-medium",
                      stat.trend.isPositive ? "text-primary" : "text-destructive"
                    )}>
                      {stat.trend.isPositive ? "+" : ""}{stat.trend.value}%
                    </span>
                  )}
                </div>
                {stat.details}
              </div>
            }
            ctaLabel={stat.ctaLabel}
            ctaHref={stat.ctaHref}
          >
            {card}
          </InfoDisclosure>
        );
      })}
    </div>
  );
};
