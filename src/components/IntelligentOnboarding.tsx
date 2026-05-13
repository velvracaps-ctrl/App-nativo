import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { UpgradeButton } from "./UpgradeButton";
import { cn } from "@/lib/utils";
import { 
  BrainIcon, 
  TrendUpIcon, 
  ChartBarsIcon, 
  SparkleIcon, 
  ArrowRightIcon, 
  TargetIcon, 
  UsersIcon 
} from "@/components/icons";

// Local PieChart icon
const PieChartIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M22 12A10 10 0 0 0 12 2v10z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface OnboardingMetric {
  value: string;
  label: string;
  icon: React.ElementType;
}

interface OnboardingSlide {
  id: string;
  message: string;
  supporting: string;
  icon: React.ElementType;
  actionType: "next" | "upgrade";
  actionLabel: string;
  metrics?: OnboardingMetric[];
}

const slides: OnboardingSlide[] = [
  {
    id: "what",
    message: "O que fazemos",
    supporting: "Analisamos dados esportivos com inteligência artificial. Estatísticas, forma recente, confrontos diretos — tudo processado para gerar probabilidades claras.",
    icon: BrainIcon,
    actionType: "next",
    actionLabel: "Entendi, continuar",
  },
  {
    id: "difference",
    message: "Por que somos diferentes",
    supporting: "Transparência total. Você vê a metodologia, acompanha o histórico de acertos e erros, e decide com base em dados — não em palpites.",
    icon: ChartBarsIcon,
    actionType: "next",
    actionLabel: "Como funciona na prática?",
  },
  {
    id: "proof",
    message: "Resultados verificáveis",
    supporting: "Todas as análises são validadas após os jogos. Você sempre terá acesso ao desempenho real da plataforma.",
    icon: TargetIcon,
    actionType: "next",
    actionLabel: "Ver as opções",
    metrics: [
      { value: "78%", label: "precisão média", icon: TargetIcon },
      { value: "15k+", label: "usuários ativos", icon: UsersIcon },
      { value: "100+", label: "mercados cobertos", icon: PieChartIcon },
    ],
  },
  {
    id: "tiers",
    message: "Escolha seu nível de acesso",
    supporting: "Gratuito: análises diárias para você avaliar a qualidade. Premium: acesso completo a todos os mercados, alertas em tempo real e ferramentas avançadas.",
    icon: SparkleIcon,
    actionType: "upgrade",
    actionLabel: "Explorar Premium",
  },
];

export const IntelligentOnboarding = () => {
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const checkOnboarding = async () => {
      if (!user) return;

      const localKey = `onboarding_shown_${user.id}`;
      if (localStorage.getItem(localKey) === 'true') {
        return;
      }

      const { data } = await supabase
        .from("user_onboarding")
        .select("tutorial_completed")
        .eq("user_id", user.id)
        .maybeSingle();

      if (data?.tutorial_completed) {
        localStorage.setItem(localKey, 'true');
        return;
      }

      if (!data) {
        await supabase.from("user_onboarding").insert({
          user_id: user.id,
          tutorial_completed: false,
          completed_steps: []
        });
      }

      setTimeout(() => {
        setShow(true);
        setTimeout(() => setIsVisible(true), 50);
      }, 800);
    };

    checkOnboarding();
  }, [user]);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handleComplete = async () => {
    if (!user) return;
    
    localStorage.setItem(`onboarding_shown_${user.id}`, 'true');
    
    setIsVisible(false);
    setTimeout(async () => {
      await supabase.from("user_onboarding").upsert({
        user_id: user.id,
        tutorial_completed: true,
        completed_steps: slides.map(s => s.id),
      });
      setShow(false);
    }, 300);
  };

  const handleSkip = async () => {
    if (!user) return;
    
    localStorage.setItem(`onboarding_shown_${user.id}`, 'true');
    
    setIsVisible(false);
    setTimeout(async () => {
      await supabase.from("user_onboarding").upsert({
        user_id: user.id,
        tutorial_completed: true,
      });
      setShow(false);
    }, 300);
  };

  if (!show || !user) return null;

  const slide = slides[currentSlide];
  const Icon = slide.icon;

  return (
    <motion.div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="absolute inset-0 bg-background/90 backdrop-blur-sm" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ 
          opacity: isVisible ? 1 : 0, 
          scale: isVisible ? 1 : 0.96,
          y: isVisible ? 0 : 20
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      >
        <Card className="max-w-lg w-full overflow-hidden border-border/40 shadow-2xl relative bg-card/95 backdrop-blur-sm">
          <div className="px-8 pt-8 pb-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
              <span className="font-medium">{currentSlide + 1} / {slides.length}</span>
              {currentSlide < slides.length - 1 && (
                <button
                  onClick={handleSkip}
                  className="text-xs hover:text-foreground transition-colors opacity-60 hover:opacity-100"
                >
                  Pular introdução
                </button>
              )}
            </div>
            
            <div className="flex gap-2 justify-center">
              {slides.map((_, i) => (
                <motion.div 
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentSlide 
                      ? 'w-8 bg-primary' 
                      : i < currentSlide 
                        ? 'w-3 bg-primary/50' 
                        : 'w-3 bg-muted'
                  }`}
                  animate={{ scale: i === currentSlide ? 1 : 0.9 }}
                />
              ))}
            </div>
          </div>

          <div className="px-8 pb-10 pt-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="text-center"
              >
                <motion.div 
                  className="inline-flex p-5 bg-primary/8 rounded-2xl mb-8"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.08 }}
                >
                  <Icon className="h-10 w-10 text-primary" />
                </motion.div>

                <h2 className="text-2xl md:text-3xl font-semibold mb-5 leading-tight tracking-tight">
                  {slide.message}
                </h2>

                <p className="text-muted-foreground text-base leading-relaxed mb-8 max-w-md mx-auto">
                  {slide.supporting}
                </p>

                {slide.metrics && (
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    {slide.metrics.map((metric, i) => {
                      const MetricIcon = metric.icon;
                      return (
                        <motion.div 
                          key={metric.label}
                          className="p-4 bg-muted/30 rounded-xl border border-border/30"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: 0.12 + i * 0.08 }}
                        >
                          <MetricIcon className="h-5 w-5 text-primary/70 mx-auto mb-2" />
                          <div className="text-xl font-bold tracking-tight">{metric.value}</div>
                          <div className="text-xs text-muted-foreground mt-1">{metric.label}</div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {slide.actionType === "upgrade" ? (
                  <motion.div 
                    className="space-y-4 pt-2"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.2 }}
                  >
                    <UpgradeButton 
                      tier="premium" 
                      className="w-full gap-2 h-12"
                      variant="default"
                    >
                      {slide.actionLabel}
                      <ArrowRightIcon className="h-4 w-4" />
                    </UpgradeButton>
                    <button
                      onClick={handleComplete}
                      className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-3 font-medium"
                    >
                      Começar com a versão gratuita
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.2 }}
                    className="pt-2"
                  >
                    <Button
                      onClick={handleNext}
                      className="w-full gap-2 h-12"
                      size="lg"
                    >
                      {slide.actionLabel}
                      <ArrowRightIcon className="h-4 w-4" />
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};
