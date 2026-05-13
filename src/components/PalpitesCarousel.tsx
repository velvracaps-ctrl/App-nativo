import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { TrendUpIcon, LockIcon, FlameIcon, ClockIcon, ZapIcon, StarIcon } from "@/components/icons";
import { Link } from "react-router-dom";
import { useSubscription } from "@/hooks/useSubscription";
import { motion } from "framer-motion";

interface PalpiteItem {
  match: {
    id: string;
    home_team: string;
    away_team: string;
    home_team_logo: string;
    away_team_logo: string;
    league: string;
    status?: string;
    match_date?: string;
  };
  prediction: {
    market_name: string;
    probability: number;
    confidence_level: string;
    justification: string;
    is_premium?: boolean;
  };
}

interface PalpitesCarouselProps {
  palpites: PalpiteItem[];
}

export const PalpitesCarousel = ({ palpites }: PalpitesCarouselProps) => {
  const { subscriptionStatus } = useSubscription();

  if (!palpites || palpites.length === 0) return null;

  const formatMatchTime = (match: PalpiteItem['match']) => {
    if (!match.match_date) return '';
    
    const matchDate = new Date(match.match_date);
    const now = new Date();
    const diffMs = matchDate.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (match.status === 'live') {
      return 'AO VIVO';
    } else if (diffMins <= 0) {
      return 'Em breve';
    } else if (diffMins < 60) {
      return `${diffMins} min`;
    } else if (diffMins < 1440) {
      const hours = Math.floor(diffMins / 60);
      return `${hours}h`;
    } else {
      return matchDate.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit'
      });
    }
  };

  const getConfidenceColor = (prob: number) => {
    if (prob >= 0.85) return 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30';
    if (prob >= 0.75) return 'from-primary/20 to-primary/10 border-primary/30';
    return 'from-amber-500/20 to-amber-600/10 border-amber-500/30';
  };

  const getConfidenceIcon = (prob: number) => {
    if (prob >= 0.85) return <FlameIcon className="h-4 w-4 text-emerald-500" />;
    if (prob >= 0.75) return <ZapIcon className="h-4 w-4 text-primary" />;
    return <StarIcon className="h-4 w-4 text-amber-500" />;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <TrendUpIcon className="h-5 w-5 text-primary" strokeWidth={1.75} />
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full animate-pulse" />
          </div>
          <h2 className="text-lg font-semibold">Palpites do Dia</h2>
          <Badge variant="secondary" className="text-xs font-medium">
            {palpites.length} análises
          </Badge>
        </div>
        <Link to="/premium-bets" className="text-sm text-primary hover:underline">
          Ver todas →
        </Link>
      </div>

      {/* Carousel */}
      <Carousel
        opts={{
          align: "start",
          loop: palpites.length > 2,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {palpites.map((palpite, index) => {
            const hasAccess = !palpite.prediction.is_premium || subscriptionStatus.subscribed;
            const probPercent = Math.round(palpite.prediction.probability * 100);
            const isLive = palpite.match.status === 'live';

            return (
              <CarouselItem key={palpite.match.id} className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`relative overflow-hidden h-full border bg-gradient-to-br ${getConfidenceColor(palpite.prediction.probability)}`}>
                    {/* Live indicator */}
                    {isLive && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-500 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-full">
                        <span className="w-1 h-1 bg-white rounded-full animate-pulse" />
                        LIVE
                      </div>
                    )}

                    <div className="p-3 space-y-2">
                      {/* Match header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {getConfidenceIcon(palpite.prediction.probability)}
                          <span className="text-[10px] text-muted-foreground font-medium truncate max-w-[120px]">
                            {palpite.match.league}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <ClockIcon className="h-2.5 w-2.5" />
                          {formatMatchTime(palpite.match)}
                        </div>
                      </div>

                      {/* Teams */}
                      <div className="flex items-center justify-between py-1">
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <img 
                            src={palpite.match.home_team_logo} 
                            alt={palpite.match.home_team} 
                            className="w-6 h-6 object-contain flex-shrink-0" 
                          />
                          <span className="text-xs font-medium truncate">
                            {palpite.match.home_team}
                          </span>
                        </div>
                        <span className="text-[10px] text-muted-foreground px-1.5 flex-shrink-0">vs</span>
                        <div className="flex items-center gap-1.5 flex-1 min-w-0 justify-end">
                          <span className="text-xs font-medium truncate text-right">
                            {palpite.match.away_team}
                          </span>
                          <img 
                            src={palpite.match.away_team_logo} 
                            alt={palpite.match.away_team} 
                            className="w-6 h-6 object-contain flex-shrink-0" 
                          />
                        </div>
                      </div>

                      {/* Prediction */}
                      {hasAccess ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              {palpite.prediction.market_name}
                            </Badge>
                            <span className="text-sm font-bold text-primary">
                              {probPercent}%
                            </span>
                          </div>
                          
                          {/* Progress bar */}
                          <div className="w-full h-1 bg-muted/50 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${probPercent}%` }}
                              transition={{ duration: 1, delay: 0.2 }}
                              className="h-full bg-primary rounded-full"
                            />
                          </div>

                          <p className="text-[10px] text-muted-foreground line-clamp-2">
                            {palpite.prediction.justification}
                          </p>

                          <Link to={`/match/${palpite.match.id}`}>
                            <Button variant="secondary" size="sm" className="w-full text-[10px] h-7">
                              Ver análise completa
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <div className="space-y-1.5 text-center py-1">
                          <div className="flex items-center justify-center gap-1.5">
                            <LockIcon className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs font-medium">Premium</span>
                          </div>
                          <Link to="/plans">
                            <Button variant="outline" size="sm" className="w-full text-[10px] h-7 border-primary/30 text-primary hover:bg-primary/5">
                              Desbloquear
                            </Button>
                          </Link>
                        </div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        
        {palpites.length > 2 && (
          <>
            <CarouselPrevious className="hidden sm:flex -left-4 bg-background/80 backdrop-blur-sm" />
            <CarouselNext className="hidden sm:flex -right-4 bg-background/80 backdrop-blur-sm" />
          </>
        )}
      </Carousel>
    </div>
  );
};