import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useWorldCupTeams, useSubmitChampionBet } from "@/hooks/useWorldCup";
import {
  WorldCupTrophyIcon,
  WCSearchIcon,
  WCCoinsIcon,
  WCChevronRightIcon,
  WCStarIcon,
} from "@/components/icons";

interface WorldCupChampionPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userCoins?: number;
}

// Sample odds - in production would come from database
const teamOdds: Record<string, number> = {
  BRA: 4.5,
  ARG: 5.0,
  FRA: 5.5,
  ENG: 6.0,
  GER: 8.0,
  ESP: 8.0,
  POR: 10.0,
  BEL: 12.0,
  NED: 12.0,
  ITA: 15.0,
  USA: 20.0,
  MEX: 25.0,
  URU: 25.0,
  COL: 30.0,
  JPN: 40.0,
  KOR: 50.0,
  CAN: 60.0,
  // Default for others
};

export const WorldCupChampionPicker = ({
  open,
  onOpenChange,
  userCoins = 1000,
}: WorldCupChampionPickerProps) => {
  const { data: teams, isLoading } = useWorldCupTeams();
  const submitChampionBet = useSubmitChampionBet();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [coinsWagered, setCoinsWagered] = useState(100);
  const [step, setStep] = useState<"select" | "confirm">("select");

  const filteredTeams = useMemo(() => {
    if (!teams) return [];
    if (!searchQuery) return teams;
    const query = searchQuery.toLowerCase();
    return teams.filter(
      (team) =>
        team.name.toLowerCase().includes(query) ||
        team.code.toLowerCase().includes(query)
    );
  }, [teams, searchQuery]);

  // Group teams by continent for better UX
  const groupedTeams = useMemo(() => {
    const groups: Record<string, typeof filteredTeams> = {};
    filteredTeams.forEach((team) => {
      const continent = team.continent || "Outros";
      if (!groups[continent]) groups[continent] = [];
      groups[continent].push(team);
    });
    return groups;
  }, [filteredTeams]);

  const selectedTeamData = teams?.find((t) => t.id === selectedTeam);
  const odds = selectedTeamData ? teamOdds[selectedTeamData.code] || 100.0 : 0;
  const potentialWin = Math.round(coinsWagered * odds);

  const handleConfirm = () => {
    if (!selectedTeam) return;

    submitChampionBet.mutate(
      {
        team_id: selectedTeam,
        coins_wagered: coinsWagered,
        odds_at_bet: odds,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setStep("select");
          setSelectedTeam(null);
          setCoinsWagered(100);
        },
      }
    );
  };

  const getFavoriteLevel = (teamCode: string): "top" | "mid" | "underdog" | null => {
    const o = teamOdds[teamCode];
    if (!o) return null;
    if (o <= 8) return "top";
    if (o <= 20) return "mid";
    return "underdog";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden bg-card border-border/50 max-h-[90vh]">
        {/* Header */}
        <div className="relative bg-gradient-to-br from-amber-500/20 via-amber-500/10 to-primary/20 p-6 border-b border-border/50">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl" />
          <DialogHeader className="relative z-10">
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <WorldCupTrophyIcon size={20} className="text-amber-500" />
              {step === "select" ? "Escolha seu Campeão" : "Confirmar Escolha"}
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {step === "select"
                ? "Quem vai levantar a taça em 2026?"
                : "Confirme sua aposta no campeão"}
            </p>
          </DialogHeader>
        </div>

        <AnimatePresence mode="wait">
          {step === "select" ? (
            <motion.div
              key="select"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col"
            >
              {/* Search */}
              <div className="p-4 border-b border-border/50">
                <div className="relative">
                  <WCSearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Buscar seleção..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Teams List */}
              <ScrollArea className="h-[400px]">
                <div className="p-4 space-y-4">
                  {Object.entries(groupedTeams).map(([continent, continentTeams]) => (
                    <div key={continent}>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                        {continent}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {continentTeams.map((team) => {
                          const isSelected = selectedTeam === team.id;
                          const favoriteLevel = getFavoriteLevel(team.code);
                          const teamOdd = teamOdds[team.code] || 100;

                          return (
                            <motion.button
                              key={team.id}
                              onClick={() => setSelectedTeam(team.id)}
                              className={`
                                relative p-3 rounded-xl border text-left transition-all
                                ${isSelected
                                  ? "border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/30"
                                  : "border-border/50 bg-card/50 hover:border-border hover:bg-card"}
                              `}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-2xl">{team.flag_emoji}</span>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-foreground text-sm truncate">
                                    {team.name}
                                  </p>
                                  <div className="flex items-center gap-1">
                                    <span className="text-xs text-amber-500 font-semibold">
                                      {teamOdd}x
                                    </span>
                                    {favoriteLevel === "top" && (
                                      <WCStarIcon size={12} className="text-amber-500" />
                                    )}
                                  </div>
                                </div>
                              </div>
                              {isSelected && (
                                <motion.div
                                  layoutId="selected-indicator"
                                  className="absolute top-1 right-1"
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                >
                                  <div className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center">
                                    <WorldCupTrophyIcon size={12} className="text-black" />
                                  </div>
                                </motion.div>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Footer */}
              <div className="p-4 border-t border-border/50">
                <Button
                  className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold"
                  disabled={!selectedTeam}
                  onClick={() => setStep("confirm")}
                >
                  Continuar
                  <WCChevronRightIcon size={16} className="ml-1" />
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6 space-y-6"
            >
              {/* Selected Team */}
              {selectedTeamData && (
                <motion.div
                  className="text-center p-6 rounded-xl bg-gradient-to-br from-amber-500/10 to-primary/10 border border-amber-500/30"
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                >
                  <motion.div
                    className="text-7xl mb-3"
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0]
                    }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  >
                    {selectedTeamData.flag_emoji}
                  </motion.div>
                  <h3 className="text-xl font-bold text-foreground">
                    {selectedTeamData.name}
                  </h3>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <Badge variant="secondary" className="bg-amber-500/20 text-amber-500">
                      Odds: {odds}x
                    </Badge>
                    {selectedTeamData.group_letter && (
                      <Badge variant="outline">
                        Grupo {selectedTeamData.group_letter}
                      </Badge>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Coins Wager */}
              <div className="space-y-3 p-4 rounded-xl bg-muted/30 border border-border/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <WCCoinsIcon size={16} className="text-amber-500" />
                    <span className="text-sm font-medium text-foreground">Moedas apostadas</span>
                  </div>
                  <span className="text-lg font-bold text-amber-500">{coinsWagered}</span>
                </div>
                <Slider
                  value={[coinsWagered]}
                  onValueChange={(value) => setCoinsWagered(value[0])}
                  min={50}
                  max={Math.min(userCoins, 1000)}
                  step={50}
                  className="py-2"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>50</span>
                  <span>Saldo: {userCoins.toLocaleString()}</span>
                  <span>{Math.min(userCoins, 1000)}</span>
                </div>
              </div>

              {/* Potential Win */}
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                <div className="flex items-center justify-between">
                  <span className="text-foreground font-medium">Ganho potencial</span>
                  <span className="text-2xl font-bold text-primary">
                    {potentialWin.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Se {selectedTeamData?.name} for campeão
                </p>
              </div>

              {/* Warning */}
              <p className="text-xs text-center text-muted-foreground">
                ⚠️ Você só pode escolher um campeão. Esta escolha é definitiva.
              </p>

              {/* Buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep("select")}
                >
                  Voltar
                </Button>
                <Button
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold"
                  onClick={handleConfirm}
                  disabled={submitChampionBet.isPending}
                >
                  {submitChampionBet.isPending ? "Salvando..." : "Confirmar"}
                  <WorldCupTrophyIcon size={16} className="ml-1" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};