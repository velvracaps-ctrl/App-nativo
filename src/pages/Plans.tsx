import { useState } from "react";
import Header from "@/components/Header";
import { PlanCard } from "@/components/PlanCard";
import { Button } from "@/components/ui/button";
import { 
  CrownIcon, 
  TrendUpIcon, 
  CheckIcon, 
  CloseIcon, 
  ShieldIcon, 
  UsersIcon, 
  BrainIcon,
  ZapIcon,
  ChartBarsIcon,
  BellIcon,
  SparkleIcon
} from "@/components/icons";
import { SUBSCRIPTION_TIERS } from "@/hooks/useSubscription";
import { useCurrency } from "@/hooks/useCurrency";
import { useSocialProof, SOCIAL_PROOF } from "@/hooks/useSocialProof";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

const Plans = () => {
  const { formatPrice } = useCurrency();
  const socialProof = useSocialProof();
  const navigate = useNavigate();
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');
  
  // Benefits-focused: intelligence, not gambling
  const transformations = [
    {
      before: "Visão parcial",
      after: "Análise completa",
      icon: BrainIcon,
    },
    {
      before: "Dados básicos",
      after: "Estatísticas avançadas",
      icon: ChartBarsIcon,
    },
    {
      before: "Reação tardia",
      after: "Insights em tempo real",
      icon: BellIcon,
    },
    {
      before: "Decisão por instinto",
      after: "Decisão com dados",
      icon: ZapIcon,
    },
  ];

  // Simplified comparison - intelligence-focused
  const comparison = [
    { benefit: "Análises por dia", free: "10", premium: "Ilimitadas" },
    { benefit: "Mercados analisados", free: "3", premium: "54+" },
    { benefit: "Modelos preditivos de IA", free: false, premium: true },
    { benefit: "Notificações inteligentes", free: false, premium: true },
    { benefit: "Histórico de análises", free: false, premium: true },
    { benefit: "Experiência focada", free: false, premium: true },
  ];

  const currentPrice = billingPeriod === 'monthly' 
    ? SOCIAL_PROOF.monthlyPrice 
    : SOCIAL_PROOF.annualPrice;
  
  const currentPriceId = billingPeriod === 'monthly'
    ? SUBSCRIPTION_TIERS.premium.priceId
    : SUBSCRIPTION_TIERS.premiumAnnual.priceId;

  const monthlyEquivalent = billingPeriod === 'annual' 
    ? (SOCIAL_PROOF.annualPrice / 12).toFixed(2) 
    : null;

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <Header />

      {/* 1. Clear Premium Value Headline */}
      <section className="container mx-auto px-4 pt-12 pb-8">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
            Análise inteligente para{" "}
            <span className="text-primary">decisões informadas</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Dados, estatísticas e modelos preditivos — você decide com mais clareza
          </p>
        </div>
      </section>

      {/* Billing Period Toggle */}
      <section className="container mx-auto px-4 pb-6">
        <div className="max-w-sm mx-auto">
          <div className="flex items-center justify-center p-1 bg-muted rounded-lg">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                billingPeriod === 'monthly'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Mensal
            </button>
            <button
              onClick={() => setBillingPeriod('annual')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all relative ${
                billingPeriod === 'annual'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Anual
              <Badge 
                variant="default" 
                className="absolute -top-2 -right-2 text-[10px] px-1.5 py-0.5 bg-green-500 hover:bg-green-500"
              >
                -17%
              </Badge>
            </button>
          </div>
          {billingPeriod === 'annual' && (
            <p className="text-center text-sm text-green-600 dark:text-green-400 mt-2 flex items-center justify-center gap-1">
              <SparkleIcon size={14} />
              Economize {formatPrice(SOCIAL_PROOF.annualSavings)} (2 meses grátis)
            </p>
          )}
        </div>
      </section>

      {/* 2. What Changes - Before/After */}
      <section className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-sm font-medium text-muted-foreground text-center mb-6">
            O QUE MUDA COM O PREMIUM
          </h2>
          <div className="grid gap-3">
            {transformations.map((item, idx) => (
              <div 
                key={idx} 
                className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border/50"
              >
                <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                  <item.icon size={20} className="text-primary" />
                </div>
                <div className="flex-1 flex items-center gap-3">
                  <span className="text-muted-foreground line-through text-sm">
                    {item.before}
                  </span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-medium text-sm">{item.after}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Simple Feature Comparison - Free vs Premium */}
      <section className="container mx-auto px-4 py-8">
        <div className="max-w-lg mx-auto">
          <div className="rounded-xl border border-border/50 overflow-hidden bg-card">
            {/* Header */}
            <div className="grid grid-cols-3 gap-4 p-4 border-b border-border/50 bg-muted/30">
              <div className="text-sm font-medium text-muted-foreground">Benefício</div>
              <div className="text-center text-sm text-muted-foreground">Free</div>
              <div className="text-center text-sm font-medium text-primary">Premium</div>
            </div>
            
            {/* Rows */}
            {comparison.map((row, idx) => (
              <div 
                key={idx} 
                className="grid grid-cols-3 gap-4 p-4 border-b border-border/30 last:border-0"
              >
                <div className="text-sm">{row.benefit}</div>
                <div className="text-center">
                  {typeof row.free === "boolean" ? (
                    row.free ? (
                      <CheckIcon size={16} className="text-muted-foreground mx-auto" />
                    ) : (
                      <CloseIcon size={16} className="text-muted-foreground/40 mx-auto" />
                    )
                  ) : (
                    <span className="text-sm text-muted-foreground">{row.free}</span>
                  )}
                </div>
                <div className="text-center">
                  {typeof row.premium === "boolean" ? (
                    row.premium ? (
                      <CheckIcon size={16} className="text-primary mx-auto" />
                    ) : (
                      <CloseIcon size={16} className="text-muted-foreground/40 mx-auto" />
                    )
                  ) : (
                    <span className="text-sm font-medium text-primary">{row.premium}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Trust Elements */}
      <section className="container mx-auto px-4 py-6">
        <div className="max-w-lg mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <BrainIcon size={16} className="text-primary" />
              <span>Modelos de IA validados</span>
            </div>
            <div className="flex items-center gap-2">
              <UsersIcon size={16} />
              <span>{socialProof.activeUsers.toLocaleString('pt-BR')} usuários</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldIcon size={16} />
              <span>Sem compromisso</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Simple Pricing + 6. Primary CTA */}
      <section className="container mx-auto px-4 py-8">
        <div className="max-w-sm mx-auto text-center space-y-6">
          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-4xl font-bold">{formatPrice(currentPrice)}</span>
              <span className="text-muted-foreground">/{billingPeriod === 'monthly' ? 'mês' : 'ano'}</span>
            </div>
            {billingPeriod === 'annual' && monthlyEquivalent && (
              <p className="text-sm text-muted-foreground">
                Equivalente a {formatPrice(parseFloat(monthlyEquivalent))}/mês
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              {SOCIAL_PROOF.trialDays} dias grátis para experimentar
            </p>
          </div>

          {/* Primary CTA */}
          <Button 
            onClick={() => navigate('/plans')}
            size="lg"
            className="w-full h-12 text-base bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <CrownIcon size={20} className="mr-2" />
            Evoluir para Premium {billingPeriod === 'annual' ? 'Anual' : ''}
          </Button>

          {/* Secondary trust */}
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <span>✓ Sem compromisso</span>
            <span>✓ Pagamento seguro</span>
          </div>
        </div>
      </section>

      {/* Optional: Elite tier for power users */}
      <section className="container mx-auto px-4 py-8 border-t border-border/30">
        <div className="max-w-lg mx-auto text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Precisa de ainda mais? Conheça o{" "}
            <button 
              onClick={() => {
                const eliteSection = document.getElementById('elite-section');
                eliteSection?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-primary hover:underline font-medium"
            >
              plano Elite
            </button>
            {" "}com briefings em áudio e suporte 24/7.
          </p>
        </div>
      </section>

      {/* All Plans - for users who want to compare */}
      <section id="elite-section" className="container mx-auto px-4 py-12 bg-muted/20">
        <h2 className="text-xl font-semibold text-center mb-8">Todos os planos</h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <PlanCard
            name="Free"
            price={formatPrice(0)}
            period="mês"
            features={[
              "10 previsões por dia",
              "Mercados básicos",
              "Histórico público",
            ]}
          />
          <PlanCard
            name={billingPeriod === 'annual' ? "Premium Anual" : "Premium"}
            price={formatPrice(currentPrice)}
            period={billingPeriod === 'monthly' ? 'mês' : 'ano'}
            highlighted={true}
            badge={billingPeriod === 'annual' ? "2 MESES GRÁTIS" : "RECOMENDADO"}
            priceId={currentPriceId}
            features={[
              "Previsões ilimitadas",
              "Todos os 54+ mercados",
              "Análise completa com IA",
              "Alertas em tempo real",
              "Sem anúncios",
              "Histórico completo",
            ]}
          />
          <PlanCard
            name="Elite"
            price={formatPrice(199.90)}
            period="mês"
            priceId={SUBSCRIPTION_TIERS.elite.priceId}
            features={[
              "Tudo do Premium",
              "Briefings diários em áudio",
              "Alertas de voz premium",
              "Suporte prioritário 24/7",
              "API para integração",
            ]}
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-xs text-muted-foreground">
            ℹ️ Análises estatísticas para fins educativos. Use com responsabilidade. 18+
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Plans;