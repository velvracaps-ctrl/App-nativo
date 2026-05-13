import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useWorldCupTeams } from "@/hooks/useWorldCup";
import { useAuth } from "@/hooks/useAuth";
import { useWorldCupMode } from "@/contexts/WorldCupModeContext";
import { WorldCupTrophyIcon, WCPinIcon, WCTargetIcon, WCMapIcon, WCCalendarIcon } from "@/components/icons/WorldCupIcons";

const STORAGE_KEY = "tipstermax-wc-onboarding-done";

interface WorldCupOnboardingProps {
  onComplete: (teamId?: string) => void;
}

const slides = [
  {
    icon: WorldCupTrophyIcon,
    title: "Bem-vindo ao Modo Copa 2026",
    description: "Acompanhe todos os 104 jogos, faça palpites, ganhe badges e dispute o ranking com a comunidade.",
    color: "text-amber-500",
    bg: "from-amber-500/10 to-amber-500/5",
  },
  {
    icon: WCTargetIcon,
    title: "Palpites com IA",
    description: "Nossa IA analisa cada jogo com probabilidades avançadas. Compare seus palpites com a inteligência artificial.",
    color: "text-primary",
    bg: "from-primary/10 to-primary/5",
  },
];

export const WorldCupOnboarding = ({ onComplete }: WorldCupOnboardingProps) => {
  const { user } = useAuth();
  const { setTravelerProfile } = useWorldCupMode();
  const { data: teams } = useWorldCupTeams();
  const [step, setStep] = useState(0);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  // Total steps: slides (0..1) + profile step (2) + team step (3)
  const PROFILE_STEP = slides.length;
  const TEAM_STEP = slides.length + 1;
  const totalDots = slides.length + 2;

  useEffect(() => {
    const key = user ? `${STORAGE_KEY}-${user.id}` : STORAGE_KEY;
    if (!localStorage.getItem(key)) {
      setVisible(true);
    }
  }, [user]);

  const handleFinish = () => {
    const key = user ? `${STORAGE_KEY}-${user.id}` : STORAGE_KEY;
    localStorage.setItem(key, "true");
    setVisible(false);
    onComplete(selectedTeam || undefined);
  };

  const handleNext = () => {
    if (step < TEAM_STEP) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const handleProfileChoice = (isTraveler: boolean) => {
    setTravelerProfile(isTraveler);
    setStep(TEAM_STEP);
  };

  if (!visible) return null;

  const isSlide = step < slides.length;
  const isProfileStep = step === PROFILE_STEP;
  const isTeamStep = step === TEAM_STEP;

  const groupedTeams = teams?.reduce((acc, team) => {
    const g = team.group_letter || "?";
    if (!acc[g]) acc[g] = [];
    acc[g].push(team);
    return acc;
  }, {} as Record<string, typeof teams>) || {};

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-sm"
        >
          {isSlide && (
            <div className="text-center space-y-6">
              <div className={`mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br ${slides[step].bg} flex items-center justify-center`}>
                {(() => {
                  const Icon = slides[step].icon;
                  return <Icon size={32} className={slides[step].color} />;
                })()}
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-foreground">{slides[step].title}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{slides[step].description}</p>
              </div>

              <div className="flex items-center justify-center gap-2">
                {Array.from({ length: totalDots }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === step ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/20"
                    }`}
                  />
                ))}
              </div>

              <div className="flex gap-3">
                <Button variant="ghost" className="flex-1" onClick={handleSkip}>Pular</Button>
                <Button className="flex-1" onClick={handleNext}>Próximo</Button>
              </div>
            </div>
          )}

          {isProfileStep && (
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-foreground">Como você vai acompanhar?</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Personalizamos sua experiência com base no seu perfil
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => handleProfileChoice(true)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border border-border/30 bg-card/50 hover:border-primary/40 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/15 to-blue-500/5 flex items-center justify-center shrink-0">
                    <WCMapIcon size={24} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Vou viajar ✈️</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Ferramentas de sobrevivência, transporte, moeda, tradução e mais
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => handleProfileChoice(false)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border border-border/30 bg-card/50 hover:border-primary/40 hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/15 to-amber-500/5 flex items-center justify-center shrink-0">
                    <WCCalendarIcon size={24} className="text-amber-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Vou acompanhar de casa 🏠</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Análises IA, palpites, bolão, ranking e chat ao vivo
                    </p>
                  </div>
                </button>
              </div>

              <div className="flex items-center justify-center gap-2">
                {Array.from({ length: totalDots }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === step ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/20"
                    }`}
                  />
                ))}
              </div>

              <Button variant="ghost" className="w-full" onClick={handleSkip}>Pular</Button>
            </div>
          )}

          {isTeamStep && (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <h2 className="text-lg font-bold text-foreground">Qual é a sua seleção?</h2>
                <p className="text-xs text-muted-foreground">Personalize sua experiência na Copa</p>
              </div>

              <div className="max-h-[50vh] overflow-y-auto space-y-3 pr-1">
                {Object.entries(groupedTeams).sort().map(([group, groupTeams]) => (
                  <div key={group}>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                      Grupo {group}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {groupTeams?.map(team => (
                        <button
                          key={team.id}
                          onClick={() => setSelectedTeam(team.id === selectedTeam ? null : team.id)}
                          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all text-sm ${
                            selectedTeam === team.id
                              ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                              : "border-border/30 bg-card/50 hover:border-border"
                          }`}
                        >
                          <span className="text-lg">{team.flag_emoji}</span>
                          <span className="font-medium text-xs text-foreground truncate">{team.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2">
                {Array.from({ length: totalDots }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === step ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/20"
                    }`}
                  />
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="ghost" className="flex-1" onClick={handleSkip}>Pular</Button>
                <Button className="flex-1" onClick={handleFinish}>
                  {selectedTeam ? "Confirmar" : "Continuar sem time"}
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
