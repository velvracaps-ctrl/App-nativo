import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useOnboarding, ONBOARDING_STEPS } from "@/hooks/useOnboarding";
import { 
  ZapIcon, 
  EyeIcon, 
  TargetIcon, 
  HeartIcon, 
  TrophyIcon, 
  ArrowRightIcon,
  CloseIcon
} from "@/components/icons";

const tutorialSteps = [
  {
    id: ONBOARDING_STEPS.WELCOME,
    title: "Análise inteligente de dados",
    description: "Esta plataforma usa IA para analisar estatísticas e identificar padrões. Você tomará decisões baseadas em dados.",
    icon: ZapIcon,
    highlightElement: null,
  },
  {
    id: ONBOARDING_STEPS.EXPLORE_MATCHES,
    title: "Explore as análises",
    description: "Cada partida inclui probabilidades calculadas, fatores considerados e níveis de confiança.",
    icon: EyeIcon,
    highlightElement: "#matches",
  },
  {
    id: ONBOARDING_STEPS.VIEW_PREDICTIONS,
    title: "Entenda a metodologia",
    description: "Veja os fundamentos por trás de cada análise. Transparência é prioridade.",
    icon: TargetIcon,
    highlightElement: null,
  },
  {
    id: ONBOARDING_STEPS.VIRTUAL_BET,
    title: "Pratique sem riscos",
    description: "Use o simulador com moeda virtual para testar estratégias e desenvolver disciplina.",
    icon: TrophyIcon,
    highlightElement: null,
  },
  {
    id: ONBOARDING_STEPS.FAVORITES,
    title: "Personalize sua experiência",
    description: "Acompanhe times e ligas específicos para análises mais relevantes.",
    icon: HeartIcon,
    highlightElement: null,
  },
];

export const InteractiveTutorial = () => {
  const { tutorialCompleted, completeStep, completeTutorial, loading } = useOnboarding();
  const [currentStep, setCurrentStep] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Só mostra o tutorial após carregar e verificar que não foi completado
    if (!loading && !tutorialCompleted) {
      setIsOpen(true);
    } else if (tutorialCompleted) {
      setIsOpen(false);
    }
  }, [tutorialCompleted, loading]);

  const handleNext = () => {
    const step = tutorialSteps[currentStep];
    completeStep(step.id);

    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
      
      // Scroll para o elemento destacado
      if (tutorialSteps[currentStep + 1].highlightElement) {
        setTimeout(() => {
          const element = document.querySelector(
            tutorialSteps[currentStep + 1].highlightElement!
          );
          element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
      }
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    completeTutorial();
    setIsOpen(false);
  };

  const handleSkip = () => {
    completeTutorial();
    setIsOpen(false);
  };

  const progress = ((currentStep + 1) / tutorialSteps.length) * 100;
  const step = tutorialSteps[currentStep];
  const Icon = step.icon;

  if (!isOpen) return null;

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center justify-between mb-2">
            <Badge variant="secondary">
              Passo {currentStep + 1} de {tutorialSteps.length}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSkip}
              className="h-6 w-6"
            >
              <CloseIcon className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-full">
              <Icon className="h-6 w-6 text-primary" />
            </div>
            <AlertDialogTitle className="text-left">
              {step.title}
            </AlertDialogTitle>
          </div>

          <Progress value={progress} className="mb-4" />

          <AlertDialogDescription className="text-left text-base">
            {step.description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="flex-row gap-2 sm:gap-2">
          <Button
            variant="outline"
            onClick={handleSkip}
            className="flex-1"
          >
            Pular Tutorial
          </Button>
          <Button
            variant="neon"
            onClick={handleNext}
            className="flex-1"
          >
            {currentStep === tutorialSteps.length - 1 ? (
              <>
                <TrophyIcon className="h-4 w-4 mr-2" />
                Concluir
              </>
            ) : (
              <>
                Próximo
                <ArrowRightIcon className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
