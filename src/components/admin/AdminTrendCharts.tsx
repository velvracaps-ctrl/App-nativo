import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { RefObject } from "react";
import { cn } from "@/lib/utils";
import { 
  ChartBarsIcon, 
  UsersIcon, 
  DollarIcon, 
  CalendarIcon, 
  ZapIcon,
  TargetIcon 
} from "@/components/icons";

// Local icons
const ImageIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth={1.5} />
    <path d="M21 15L16 10L5 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FileTextIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 2v6h6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 13H8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M16 17H8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M10 9H8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

const LineChartIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M3 3v18h18" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7 14l4-4 4 4 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

type TrendPeriod = '7' | '14' | '30' | '60' | '90';

interface TrendDataPoint {
  date: string;
  dateLabel: string;
  users: number;
  mrr: number;
  predictions: number;
  accuracy: number;
}

interface AdminTrendChartsProps {
  trendData: TrendDataPoint[];
  trendsLoading: boolean;
  trendPeriod: TrendPeriod;
  exporting: boolean;
  chartsContainerRef: RefObject<HTMLDivElement>;
  onPeriodChange: (value: TrendPeriod) => void;
  onExportPng: () => void;
  onExportPdf: () => void;
}

export const AdminTrendCharts = ({
  trendData,
  trendsLoading,
  trendPeriod,
  exporting,
  chartsContainerRef,
  onPeriodChange,
  onExportPng,
  onExportPdf,
}: AdminTrendChartsProps) => {
  return (
    <>
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <ChartBarsIcon className="h-5 w-5 text-primary" />
          Gráficos de Evolução
        </h2>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            <Select value={trendPeriod} onValueChange={onPeriodChange}>
              <SelectTrigger className="w-[140px] h-8">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Últimos 7 dias</SelectItem>
                <SelectItem value="14">Últimos 14 dias</SelectItem>
                <SelectItem value="30">Últimos 30 dias</SelectItem>
                <SelectItem value="60">Últimos 60 dias</SelectItem>
                <SelectItem value="90">Últimos 90 dias</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onExportPng}
            disabled={exporting || trendsLoading}
            className="gap-2"
          >
            <ImageIcon className="h-4 w-4" />
            PNG
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onExportPdf}
            disabled={exporting || trendsLoading}
            className="gap-2"
          >
            <FileTextIcon className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      <div ref={chartsContainerRef} className="grid md:grid-cols-2 gap-6 mb-8 p-4 rounded-lg bg-background">
        {/* Users Growth Chart */}
        <Card className="p-6 border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <UsersIcon className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Crescimento de Usuários</h3>
            </div>
            <Badge variant="outline" className="text-xs">
              Últimos {trendPeriod} dias
            </Badge>
          </div>
          {trendsLoading ? (
            <Skeleton className="h-[200px] w-full" />
          ) : trendData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <LineChartIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Sem dados suficientes</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="dateLabel" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelFormatter={(label) => `Data: ${label}`}
                  formatter={(value: number) => [`${value} usuários`, "Total"]}
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="hsl(var(--primary))"
                  fill="url(#usersGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* MRR Evolution Chart */}
        <Card className="p-6 border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <DollarIcon className="h-5 w-5 text-accent" />
              <h3 className="font-semibold">Evolução do MRR</h3>
            </div>
            <Badge variant="outline" className="text-xs">
              Últimos {trendPeriod} dias
            </Badge>
          </div>
          {trendsLoading ? (
            <Skeleton className="h-[200px] w-full" />
          ) : trendData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <LineChartIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Sem dados suficientes</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="mrrGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="dateLabel" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" tickFormatter={(value) => `R$${value}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelFormatter={(label) => `Data: ${label}`}
                  formatter={(value: number) => [`R$ ${value.toFixed(2)}`, "MRR"]}
                />
                <Area
                  type="monotone"
                  dataKey="mrr"
                  stroke="hsl(var(--accent))"
                  fill="url(#mrrGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Predictions Volume Chart */}
        <Card className="p-6 border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ZapIcon className="h-5 w-5 text-secondary" />
              <h3 className="font-semibold">Volume de Predições</h3>
            </div>
            <Badge variant="outline" className="text-xs">
              Últimos {trendPeriod} dias
            </Badge>
          </div>
          {trendsLoading ? (
            <Skeleton className="h-[200px] w-full" />
          ) : trendData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <LineChartIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Sem dados suficientes</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="predictionsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="dateLabel" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelFormatter={(label) => `Data: ${label}`}
                  formatter={(value: number) => [`${value} predições`, "Total"]}
                />
                <Area
                  type="monotone"
                  dataKey="predictions"
                  stroke="hsl(var(--secondary))"
                  fill="url(#predictionsGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Accuracy Evolution Chart */}
        <Card className="p-6 border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TargetIcon className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Evolução da Acurácia</h3>
            </div>
            <Badge variant="outline" className="text-xs">
              Últimos {trendPeriod} dias
            </Badge>
          </div>
          {trendsLoading ? (
            <Skeleton className="h-[200px] w-full" />
          ) : trendData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <LineChartIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Sem dados suficientes</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <RechartsLineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="dateLabel" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis
                  tick={{ fontSize: 10 }}
                  stroke="hsl(var(--muted-foreground))"
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelFormatter={(label) => `Data: ${label}`}
                  formatter={(value: number) => [`${value}%`, "Acurácia"]}
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--primary))", strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
              </RechartsLineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </>
  );
};
