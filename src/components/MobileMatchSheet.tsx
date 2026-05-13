import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartBarsIcon, TrendUpIcon, ClockIcon, ExternalLinkIcon } from "@/components/icons";
import { useNavigate } from "react-router-dom";
import { filterActivePredictions } from "@/utils/predictionResolved";

interface MobileMatchSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  match: {
    id: string;
    homeTeam: string;
    awayTeam: string;
    homeTeamLogo: string;
    awayTeamLogo: string;
    league: string;
    time: string;
    status: "live" | "upcoming" | "finished";
    predictions: Array<{
      market: string;
      probability: number;
      trend: "up" | "down";
    }>;
    homeScore?: number;
    awayScore?: number;
    elapsed?: number | null;
    homeTeamName?: string;
    awayTeamName?: string;
  };
}

export const MobileMatchSheet = ({
  open,
  onOpenChange,
  match,
}: MobileMatchSheetProps) => {
  const navigate = useNavigate();
  const visiblePredictions = filterActivePredictions(match.predictions, {
    status: match.status,
    homeScore: match.homeScore,
    awayScore: match.awayScore,
    elapsed: match.elapsed ?? null,
    homeTeamName: match.homeTeamName ?? match.homeTeam,
    awayTeamName: match.awayTeamName ?? match.awayTeam,
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl p-0">
        <div className="h-full flex flex-col">
          {/* Header Fixo */}
          <SheetHeader className="p-6 pb-4 border-b sticky top-0 bg-background z-10">
            <div className="flex items-center justify-between mb-4">
              <Badge 
                variant={match.status === "live" ? "default" : "secondary"}
                className={match.status === "live" ? "animate-pulse" : ""}
              >
                {match.status === "live" ? "AO VIVO" : match.time}
              </Badge>
              <span className="text-xs text-muted-foreground">{match.league}</span>
            </div>
            
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 flex-1">
                <img 
                  src={match.homeTeamLogo} 
                  alt={match.homeTeam}
                  className="w-8 h-8 object-contain"
                />
                <span className="font-semibold text-sm truncate">{match.homeTeam}</span>
              </div>
              
              <div className="text-xs text-muted-foreground px-2">VS</div>
              
              <div className="flex items-center gap-2 flex-1 justify-end">
                <span className="font-semibold text-sm truncate">{match.awayTeam}</span>
                <img 
                  src={match.awayTeamLogo} 
                  alt={match.awayTeam}
                  className="w-8 h-8 object-contain"
                />
              </div>
            </div>
          </SheetHeader>

          {/* Content Scrollável */}
          <div className="flex-1 overflow-y-auto">
            <Tabs defaultValue="predictions" className="w-full">
              <TabsList className="w-full grid grid-cols-3 sticky top-0 bg-background z-10 rounded-none border-b">
                <TabsTrigger value="predictions">
                  <TrendUpIcon size={16} className="mr-1" />
                  Palpites
                </TabsTrigger>
                <TabsTrigger value="stats">
                  <ChartBarsIcon size={16} className="mr-1" />
                  Stats
                </TabsTrigger>
                <TabsTrigger value="odds">
                  <ClockIcon size={16} className="mr-1" />
                  Odds
                </TabsTrigger>
              </TabsList>

              <TabsContent value="predictions" className="p-4 space-y-3">
                {visiblePredictions.map((pred, idx) => (
                  <div 
                    key={idx}
                    className="p-4 rounded-lg border bg-card"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm">{pred.market}</span>
                      <Badge variant="secondary" className="text-xs">
                        {Math.round(pred.probability * 100)}%
                      </Badge>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                        style={{ width: `${pred.probability * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="stats" className="p-4">
                <div className="text-center text-muted-foreground py-8">
                  <ChartBarsIcon size={48} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Estatísticas completas disponíveis na página do jogo</p>
                </div>
              </TabsContent>

              <TabsContent value="odds" className="p-4">
                <div className="text-center text-muted-foreground py-8">
                  <ClockIcon size={48} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Histórico de odds disponível na página do jogo</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Footer Fixo */}
          <div className="p-4 border-t bg-background sticky bottom-0">
            <Button 
              variant="neon" 
              className="w-full"
              onClick={() => {
                navigate(`/match/${match.id}`);
                onOpenChange(false);
              }}
            >
              <ExternalLinkIcon size={16} className="mr-2" />
              Ver Análise Completa
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
