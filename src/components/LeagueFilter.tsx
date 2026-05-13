import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { StarIcon } from "@/components/icons";
import {
  useCountries,
  useLeagues,
  usePopularLeagues,
  useLeaguesByContinent,
} from "@/hooks/useCountriesAndLeagues";
import { cn } from "@/lib/utils";

// Custom Filter Icon
const FilterIcon = ({ className }: { className?: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Custom Globe Icon
const GlobeIcon = ({ className }: { className?: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="currentColor" strokeWidth="1.5"/>
  </svg>
);

interface LeagueFilterProps {
  selectedLeagueId?: string;
  onLeagueSelect: (leagueId: string | undefined) => void;
}

export const LeagueFilter = ({ selectedLeagueId, onLeagueSelect }: LeagueFilterProps) => {
  const [selectedCountryId, setSelectedCountryId] = useState<string>();
  const [open, setOpen] = useState(false);

  const { data: countries } = useCountries();
  const { data: leagues } = useLeagues(selectedCountryId);
  const { data: popularLeagues } = usePopularLeagues();
  const { data: leaguesByContinent } = useLeaguesByContinent();

  const handleLeagueClick = (leagueId: string) => {
    onLeagueSelect(leagueId === selectedLeagueId ? undefined : leagueId);
    setOpen(false);
  };

  const continents = leaguesByContinent
    ? Object.keys(leaguesByContinent).sort()
    : [];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <FilterIcon className="h-4 w-4" />
          Filtrar por Liga
          {selectedLeagueId && (
            <Badge variant="secondary" className="ml-1">
              1
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="font-display">Filtrar por Liga</SheetTitle>
          <SheetDescription>
            Selecione uma liga para ver apenas as partidas dessa competição
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="popular" className="mt-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="popular" className="gap-1">
              <StarIcon className="h-3 w-3" />
              <span className="hidden sm:inline">Populares</span>
            </TabsTrigger>
            <TabsTrigger value="country" className="gap-1">
              <GlobeIcon className="h-3 w-3" />
              <span className="hidden sm:inline">Por País</span>
            </TabsTrigger>
            <TabsTrigger value="continent" className="gap-1">
              🌍
              <span className="hidden sm:inline">Continente</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="popular" className="mt-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display text-sm font-medium">Ligas Populares</h3>
              {selectedLeagueId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLeagueSelect(undefined)}
                >
                  Limpar
                </Button>
              )}
            </div>
            <ScrollArea className="h-[500px]">
              <div className="space-y-2">
                {popularLeagues?.map((league) => (
                  <Button
                    key={league.id}
                    variant={selectedLeagueId === league.id ? "default" : "outline"}
                    className="w-full justify-start gap-2 h-auto py-3"
                    onClick={() => handleLeagueClick(league.id)}
                  >
                    <span className="text-xl">
                      {league.country?.flag_emoji || "🏆"}
                    </span>
                    <div className="text-left flex-1">
                      <div className="font-medium">{league.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {league.country?.name}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="country" className="mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="font-display text-sm font-medium mb-3">Países</h3>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-1">
                    {countries?.map((country) => (
                      <Button
                        key={country.id}
                        variant={
                          selectedCountryId === country.id ? "default" : "ghost"
                        }
                        className="w-full justify-start gap-2"
                        onClick={() => setSelectedCountryId(country.id)}
                      >
                        <span>{country.flag_emoji}</span>
                        <span className="text-sm">{country.name}</span>
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-display text-sm font-medium">Ligas</h3>
                  {selectedLeagueId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onLeagueSelect(undefined)}
                    >
                      Limpar
                    </Button>
                  )}
                </div>
                <ScrollArea className="h-[500px]">
                  {selectedCountryId ? (
                    <div className="space-y-2">
                      {leagues?.map((league) => (
                        <Button
                          key={league.id}
                          variant={
                            selectedLeagueId === league.id ? "default" : "outline"
                          }
                          className="w-full justify-start text-left h-auto py-2"
                          onClick={() => handleLeagueClick(league.id)}
                        >
                          <div>
                            <div className="font-medium text-sm">{league.name}</div>
                            <div className="text-xs text-muted-foreground">
                              Divisão {league.tier}
                            </div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-sm text-muted-foreground py-8">
                      Selecione um país
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="continent" className="mt-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display text-sm font-medium">Por Continente</h3>
              {selectedLeagueId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onLeagueSelect(undefined)}
                >
                  Limpar
                </Button>
              )}
            </div>
            <ScrollArea className="h-[500px]">
              <div className="space-y-6">
                {continents.map((continent) => (
                  <div key={continent}>
                    <h4 className="font-display font-semibold mb-3 sticky top-0 bg-background py-2">
                      {continent}
                    </h4>
                    <div className="space-y-4">
                      {leaguesByContinent[continent].map((country: any) => (
                        <div key={country.id} className="space-y-2">
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <span>{country.flag_emoji}</span>
                            <span>{country.name}</span>
                          </div>
                          <div className="ml-6 space-y-1">
                            {country.leagues.map((league: any) => (
                              <Button
                                key={league.id}
                                variant={
                                  selectedLeagueId === league.id
                                    ? "default"
                                    : "ghost"
                                }
                                size="sm"
                                className="w-full justify-start text-xs h-auto py-2"
                                onClick={() => handleLeagueClick(league.id)}
                              >
                                {league.name}
                                {league.is_popular && (
                                  <StarIcon className="h-3 w-3 ml-1 fill-current" />
                                )}
                              </Button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};