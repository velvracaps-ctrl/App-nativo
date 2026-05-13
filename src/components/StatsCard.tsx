import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { InfoDisclosure } from "@/components/native/InfoDisclosure";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  description?: string;
  details?: ReactNode;
  ctaLabel?: string;
  ctaHref?: string;
}

export const StatsCard = ({ 
  title, 
  value, 
  icon, 
  trend,
  className,
  description,
  details,
  ctaLabel,
  ctaHref,
}: StatsCardProps) => {
  const card = (
    <Card className={cn("p-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold tabular-nums">{value}</p>
          {trend && (
            <p className={cn(
              "text-xs font-medium",
              trend.isPositive ? "text-primary" : "text-destructive"
            )}>
              {trend.isPositive ? "+" : ""}{trend.value}%
            </p>
          )}
        </div>
        <div className="h-9 w-9 rounded-md bg-muted flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>
    </Card>
  );

  return (
    <InfoDisclosure
      title={title}
      description={description ?? `Valor atual: ${value}`}
      body={
        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums">{value}</span>
            {trend && (
              <span className={cn(
                "text-sm font-medium",
                trend.isPositive ? "text-primary" : "text-destructive"
              )}>
                {trend.isPositive ? "+" : ""}{trend.value}%
              </span>
            )}
          </div>
          {details}
        </div>
      }
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
    >
      {card}
    </InfoDisclosure>
  );
};
