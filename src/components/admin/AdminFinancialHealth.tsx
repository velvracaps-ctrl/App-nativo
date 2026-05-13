import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { cn } from "@/lib/utils";

// ─── Constantes de custo (R$) ────────────────────────────────────────────────
const COSTS = {
  gpt5: 4140,          // ~$720/mês × 5.75
  apiFootball: 290,    // API-Football Pro
  lovableCloud: 290,   // Lovable Cloud
  stripe: 0,           // variável — calculado na hora
  newsApi: 2480,       // NewsAPI Enterprise (opcional)
};

// Preços por plano
const PRICES = {
  premiumMensal: 49.90,
  premiumAnual: 499 / 12,   // ~41.58/mês
  elite: 199.90,
};

// Taxa Stripe (~3%)
const STRIPE_FEE = 0.03;

interface Props {
  subscribers?: {
    premium: number;
    elite: number;
    total: number;
  };
  monthlyRevenue?: number;
  loading?: boolean;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const AdminFinancialHealth = ({ subscribers, monthlyRevenue = 0, loading }: Props) => {
  const premium = subscribers?.premium ?? 0;
  const elite = subscribers?.elite ?? 0;

  const analysis = useMemo(() => {
    // ── Receita real ──
    const revPremium = premium * PRICES.premiumMensal * (1 - STRIPE_FEE);
    const revElite = elite * PRICES.elite * (1 - STRIPE_FEE);
    const totalRevenue = monthlyRevenue > 0 ? monthlyRevenue : revPremium + revElite;

    // ── Custos ──
    const fixedCosts = COSTS.gpt5 + COSTS.apiFootball + COSTS.lovableCloud;
    const fixedWithNews = fixedCosts + COSTS.newsApi;
    const stripeFees = totalRevenue * STRIPE_FEE;
    const totalCostsMin = fixedCosts + stripeFees;
    const totalCostsMax = fixedWithNews + stripeFees;

    // ── Break-even ──
    const beOnlyElite = Math.ceil(fixedCosts / (PRICES.elite * (1 - STRIPE_FEE)));
    const beOnlyPremium = Math.ceil(fixedCosts / (PRICES.premiumMensal * (1 - STRIPE_FEE)));
    const beMixed = Math.ceil(fixedCosts / ((PRICES.elite * 0.5 + PRICES.premiumMensal * 0.5) * (1 - STRIPE_FEE)));

    // ── Lucro / Prejuízo ──
    const profitMin = totalRevenue - totalCostsMin;
    const profitMax = totalRevenue - totalCostsMax;
    const marginMin = totalRevenue > 0 ? (profitMin / totalRevenue) * 100 : -100;

    // ── % do break-even alcançado ──
    const breakEvenProgress = Math.min((totalRevenue / fixedCosts) * 100, 150);

    // ── Cenários ──
    const scenarios = [
      { name: "Só Elite", subs: beOnlyElite, label: `${beOnlyElite} Elite`, color: "#f59e0b" },
      { name: "Só Premium", subs: beOnlyPremium, label: `${beOnlyPremium} Premium`, color: "#6366f1" },
      { name: "Misto 50/50", subs: beMixed, label: `${beMixed} total`, color: "#22c55e" },
    ];

    // ── Projeção de crescimento ──
    const projections = [10, 20, 30, 50, 75, 100].map((e) => {
      const p = e * 2;
      const rev = e * PRICES.elite * (1 - STRIPE_FEE) + p * PRICES.premiumMensal * (1 - STRIPE_FEE);
      return {
        label: `${e}E+${p}P`,
        receita: Math.round(rev),
        custo: Math.round(fixedCosts),
        lucro: Math.round(rev - fixedCosts),
      };
    });

    return {
      totalRevenue,
      fixedCosts,
      fixedWithNews,
      stripeFees,
      totalCostsMin,
      totalCostsMax,
      profitMin,
      profitMax,
      marginMin,
      breakEvenProgress,
      beOnlyElite,
      beOnlyPremium,
      beMixed,
      scenarios,
      projections,
      isBreakEven: totalRevenue >= fixedCosts,
    };
  }, [premium, elite, monthlyRevenue]);

  const statusColor = analysis.profitMin > 0
    ? "text-green-500" : analysis.profitMin > -500
    ? "text-yellow-500" : "text-red-500";

  const statusBg = analysis.profitMin > 0
    ? "bg-green-500/10 border-green-500/30" : analysis.profitMin > -500
    ? "bg-yellow-500/10 border-yellow-500/30" : "bg-red-500/10 border-red-500/30";

  const statusLabel = analysis.profitMin > 0
    ? "✅ Lucrativo" : analysis.profitMin > -500
    ? "⚠️ Quase lá" : "🔴 Prejuízo";

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-muted/30 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Status geral ── */}
        <div className={cn("rounded-xl border p-5 flex flex-col md:flex-row items-start md:items-center gap-4", statusBg)}>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-2xl font-black tracking-tight">Saúde Financeira</span>
            <Badge className={cn("text-sm", analysis.profitMin > 0 ? "bg-[hsl(142,71%,45%)]" : "bg-destructive")}>
              {statusLabel}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Com {premium} Premium + {elite} Elite → Receita Líq. estimada:{" "}
            <strong className={statusColor}>{fmt(analysis.totalRevenue)}/mês</strong>
          </p>
        </div>
        <div className="text-right">
          <div className={cn("text-3xl font-black", statusColor)}>
            {analysis.profitMin >= 0 ? "+" : ""}{fmt(analysis.profitMin)}
          </div>
          <div className="text-xs text-muted-foreground">lucro/mês (cenário mínimo)</div>
        </div>
      </div>

      {/* ── Break-even progress ── */}
      <Card className="p-5 border-border">
        <h3 className="font-bold mb-3 flex items-center gap-2">
          🎯 Progress até o Break-Even
        </h3>
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-muted-foreground">
            Receita atual: <strong>{fmt(analysis.totalRevenue)}</strong>
          </span>
          <span className="text-muted-foreground">
            Meta: <strong>{fmt(analysis.fixedCosts)}</strong>
          </span>
        </div>
        <Progress
          value={Math.min(analysis.breakEvenProgress, 100)}
          className="h-4 mb-1"
        />
        <div className="text-xs text-muted-foreground text-right">
          {analysis.breakEvenProgress.toFixed(0)}% do break-even alcançado
        </div>
      </Card>

      {/* ── Custos detalhados ── */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5 border-border">
          <h3 className="font-bold mb-4 text-sm">📊 Breakdown de Custos/Mês</h3>
          <div className="space-y-3">
            {[
              { label: "GPT-5 (IA Análises)", value: COSTS.gpt5, pct: (COSTS.gpt5 / analysis.fixedWithNews) * 100, color: "bg-red-500" },
              { label: "API-Football Pro", value: COSTS.apiFootball, pct: (COSTS.apiFootball / analysis.fixedWithNews) * 100, color: "bg-orange-500" },
              { label: "Lovable Cloud", value: COSTS.lovableCloud, pct: (COSTS.lovableCloud / analysis.fixedWithNews) * 100, color: "bg-blue-500" },
              { label: "Taxas Stripe (~3%)", value: analysis.stripeFees, pct: (analysis.stripeFees / (analysis.fixedWithNews + analysis.stripeFees)) * 100, color: "bg-purple-500" },
              { label: "NewsAPI Enterprise (opt.)", value: COSTS.newsApi, pct: (COSTS.newsApi / analysis.fixedWithNews) * 100, color: "bg-gray-500", optional: true },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className={cn("text-muted-foreground", item.optional && "opacity-60")}>
                    {item.label} {item.optional && <Badge variant="outline" className="text-xs py-0">opcional</Badge>}
                  </span>
                  <span className={cn("font-medium", item.optional && "opacity-60")}>{fmt(item.value)}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn("h-full rounded-full", item.color, item.optional && "opacity-40")}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="pt-2 border-t border-border flex justify-between font-bold">
              <span>Total (sem NewsAPI)</span>
              <span className="text-destructive">{fmt(analysis.totalCostsMin)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Total (com NewsAPI)</span>
              <span>{fmt(analysis.totalCostsMax)}</span>
            </div>
          </div>
        </Card>

        {/* Cenários de break-even */}
        <Card className="p-5 border-border">
          <h3 className="font-bold mb-4 text-sm">🏁 Cenários de Break-Even</h3>
          <div className="space-y-4">
            {analysis.scenarios.map((s) => {
              const current = s.name === "Só Elite" ? elite
                : s.name === "Só Premium" ? premium
                : elite + premium;
              const pct = Math.min((current / s.subs) * 100, 100);
              return (
                <div key={s.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-muted-foreground">
                      <strong style={{ color: s.color }}>{current}</strong> / {s.subs} necessários
                    </span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: s.color }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground text-right">{pct.toFixed(0)}%</div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-border">
            <h4 className="text-xs font-semibold text-muted-foreground mb-3">META SUGERIDA (50% margem)</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: "Só Elite", value: `${Math.ceil(analysis.beOnlyElite * 2)} assinantes` },
                { label: "Só Premium", value: `${Math.ceil(analysis.beOnlyPremium * 2)} assinantes` },
                { label: "Elite (meta)", value: fmt(199.90 * 1.25) + "/mês" },
                { label: "Premium (meta)", value: fmt(49.90) + "/mês ✅" },
              ].map((item) => (
                <div key={item.label} className="bg-muted/30 rounded p-2">
                  <div className="text-muted-foreground">{item.label}</div>
                  <div className="font-bold">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* ── Projeção receita vs custo ── */}
      <Card className="p-5 border-border">
        <h3 className="font-bold mb-4 text-sm">📈 Projeção: Receita vs Custo por Mix de Assinantes</h3>
        <p className="text-xs text-muted-foreground mb-4">Cenário: 1 Elite para cada 2 Premium</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={analysis.projections} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
            <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis
              tick={{ fontSize: 10 }}
              stroke="hsl(var(--muted-foreground))"
              tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                fontSize: 12,
              }}
              formatter={(value: number, name: string) => [
                fmt(value),
                name === "receita" ? "Receita" : name === "custo" ? "Custo fixo" : "Lucro",
              ]}
            />
            <ReferenceLine y={analysis.fixedCosts} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "Break-even", fill: "#ef4444", fontSize: 11 }} />
            <Bar dataKey="receita" fill="#22c55e" radius={[4, 4, 0, 0]} name="receita" />
            <Bar dataKey="custo" fill="#ef444450" radius={[4, 4, 0, 0]} name="custo" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* ── Alerta estratégico ── */}
      <div className="grid md:grid-cols-3 gap-3">
        {[
          {
            icon: "🚀",
            title: "Foco no Elite",
            desc: `Apenas ${analysis.beOnlyElite} assinantes Elite cobrem todos os custos fixos`,
            color: "border-yellow-500/30 bg-yellow-500/5",
          },
          {
            icon: "⚙️",
            title: "Custo Dominante",
            desc: `GPT-5 representa ${((COSTS.gpt5 / analysis.fixedCosts) * 100).toFixed(0)}% dos custos fixos — considere monitorar uso`,
            color: "border-red-500/30 bg-red-500/5",
          },
          {
            icon: "📊",
            title: "Ticket Médio Ideal",
            desc: `Com mix 50/50, ticket médio é R$ ${((PRICES.elite + PRICES.premiumMensal) / 2).toFixed(2)} — meta de ${analysis.beMixed} assinantes`,
            color: "border-green-500/30 bg-green-500/5",
          },
        ].map((item) => (
          <div key={item.title} className={cn("rounded-xl border p-4", item.color)}>
            <div className="text-2xl mb-2">{item.icon}</div>
            <div className="font-bold text-sm mb-1">{item.title}</div>
            <div className="text-xs text-muted-foreground">{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminFinancialHealth;
