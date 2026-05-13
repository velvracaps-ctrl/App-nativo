import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  WCHeartIcon,
  WCBellIcon,
  WCBellOffIcon,
  WCChevronRightIcon,
  WorldCupTrophyIcon,
  WCCalendarIcon,
  WCPinIcon
} from "@/components/icons/WorldCupIcons";
import { BellIcon } from "@/components/icons/UIIcons";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useWorldCupTeams, useWorldCupMatches } from "@/hooks/useWorldCup";

export const WorldCupMyTeam = () => {
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState(true);
  const { data: teams, isLoading: loadingTeams } = useWorldCupTeams();
  const { data: matches } = useWorldCupMatches();

  const selectedTeam = teams?.find((t) => t.id === selectedTeamId);

  // Get matches for selected team
  const teamMatches = useMemo(() => {
    if (!selectedTeamId || !matches) return [];
    return matches.filter(
      (m) => m.home_team_id === selectedTeamId || m.away_team_id === selectedTeamId
    );
  }, [selectedTeamId, matches]);

  // Group teams by continent
  const teamsByContinent = useMemo(() => {
    if (!teams) return {};
    return teams.reduce((acc, team) => {
      const continent = team.continent || "Outros";
      if (!acc[continent]) acc[continent] = [];
      acc[continent].push(team);
      return acc;
    }, {} as Record<string, typeof teams>);
  }, [teams]);

  const continentLabels: Record<string, string> = {
    "South America": "🌎 América do Sul",
    "Europe": "🇪🇺 Europa",
    "Africa": "🌍 África",
    "Asia": "🌏 Ásia",
    "North America": "🌎 América do Norte",
    "Oceania": "🌏 Oceania",
    "Outros": "🌐 Outros",
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-rose-500/10">
              <WCHeartIcon className="h-4 w-4 text-rose-500" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-sm">Minha Seleção</h3>
              <p className="text-[10px] text-muted-foreground">
                Acompanhe seu time do coração
              </p>
            </div>
          </div>

          {selectedTeam && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Notificações</span>
              <Switch
                checked={notifications}
                onCheckedChange={setNotifications}
                className="data-[state=checked]:bg-rose-500"
              />
            </div>
          )}
        </div>

        {selectedTeam ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            {/* Selected team card */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-rose-500/10 to-primary/10 border border-rose-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{selectedTeam.flag_emoji}</span>
                  <div>
                    <h4 className="font-bold text-foreground text-lg">{selectedTeam.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      {selectedTeam.group_letter && (
                        <Badge variant="secondary" className="text-xs">
                          Grupo {selectedTeam.group_letter}
                        </Badge>
                      )}
                      {selectedTeam.fifa_ranking && (
                        <span className="text-xs text-muted-foreground">
                          #{selectedTeam.fifa_ranking} FIFA
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedTeamId(null)}
                  className="text-muted-foreground"
                >
                  Trocar
                </Button>
              </div>
            </div>

            {/* Team matches */}
            {teamMatches.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  Próximos jogos
                </p>
                <div className="space-y-2">
                  {teamMatches.slice(0, 3).map((match) => {
                    const isHome = match.home_team_id === selectedTeamId;
                    const opponent = isHome ? match.away_team : match.home_team;
                    const matchDate = new Date(match.match_date);

                    return (
                      <div
                        key={match.id}
                        className="p-3 rounded-lg bg-background/50 border border-border/30"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span>{selectedTeam.flag_emoji}</span>
                            <span className="text-xs text-muted-foreground">vs</span>
                            <span>{opponent?.flag_emoji || "🏳️"}</span>
                            <span className="text-sm font-medium">{opponent?.name || "TBD"}</span>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-medium text-foreground">
                              {matchDate.toLocaleDateString("pt-BR", {
                                day: "2-digit",
                                month: "short",
                              })}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {matchDate.toLocaleTimeString("pt-BR", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                        {match.venue && (
                          <div className="flex items-center gap-1 mt-2">
                            <WCPinIcon className="h-3 w-3 text-muted-foreground" />
                            <span className="text-[10px] text-muted-foreground">
                              {match.venue}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {notifications && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                <div className="flex items-center gap-2">
                  <BellIcon className="h-4 w-4 text-emerald-500" />
                  <p className="text-xs text-muted-foreground">
                    Você receberá alertas de gols, início e resultado dos jogos de{" "}
                    <span className="font-medium text-foreground">{selectedTeam.name}</span>
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                className="w-full h-20 border-dashed border-2 hover:border-rose-500/50 hover:bg-rose-500/5"
              >
                <div className="flex flex-col items-center gap-1">
                  <WCHeartIcon className="h-6 w-6 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Escolha sua seleção favorita
                  </span>
                </div>
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[85vh] rounded-t-xl">
              <SheetHeader className="pb-4 border-b border-border/50">
                <SheetTitle>Escolha sua Seleção</SheetTitle>
              </SheetHeader>
              <ScrollArea className="h-[calc(85vh-80px)] mt-4">
                <div className="space-y-6 pr-4">
                  {Object.entries(teamsByContinent).map(([continent, continentTeams]) => (
                    <div key={continent}>
                      <p className="text-sm font-medium text-muted-foreground mb-3">
                        {continentLabels[continent] || continent}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {continentTeams.map((team) => (
                          <Button
                            key={team.id}
                            variant="outline"
                            className="h-auto py-3 px-3 justify-start gap-2 hover:border-rose-500/50 hover:bg-rose-500/5"
                            onClick={() => setSelectedTeamId(team.id)}
                          >
                            <span className="text-2xl">{team.flag_emoji}</span>
                            <div className="text-left">
                              <p className="font-medium text-sm">{team.name}</p>
                              {team.group_letter && (
                                <p className="text-[10px] text-muted-foreground">
                                  Grupo {team.group_letter}
                                </p>
                              )}
                            </div>
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        )}
      </CardContent>
    </Card>
  );
};
