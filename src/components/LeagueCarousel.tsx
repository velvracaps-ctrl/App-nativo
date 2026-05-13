import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { 
  TrophyIcon, 
  ZapIcon, 
  StarIcon, 
  CrownIcon, 
  FlameIcon, 
  AccuracyTargetIcon 
} from "@/components/icons";

// Custom Globe Icon
const GlobeIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
    <ellipse cx="12" cy="12" rx="4" ry="9" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M3 12H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Custom Award Icon
const AwardIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M8.5 14L7 21L12 18L17 21L15.5 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="8" r="2" fill="currentColor" opacity="0.5"/>
  </svg>
);

interface League {
  name: string;
  logo?: string;
  count: number;
}

interface LeagueCarouselProps {
  leagues: League[];
  selectedLeague: string | null;
  onSelectLeague: (league: string | null) => void;
}

// Função para obter gradiente e ícone específico da liga
const getLeagueStyle = (leagueName: string) => {
  const name = leagueName.toLowerCase();
  
  // Brasileiros
  if (name.includes('brasileirão') || name.includes('brasileiro') || name.includes('série a')) {
    return {
      gradient: 'from-green-500 via-yellow-500 to-green-600',
      Icon: CrownIcon,
      iconColor: 'text-yellow-300'
    };
  }
  if (name.includes('série b')) {
    return {
      gradient: 'from-green-400 via-emerald-500 to-green-500',
      Icon: TrophyIcon,
      iconColor: 'text-emerald-200'
    };
  }
  if (name.includes('copa do brasil')) {
    return {
      gradient: 'from-yellow-500 via-amber-500 to-yellow-600',
      Icon: AwardIcon,
      iconColor: 'text-yellow-200'
    };
  }
  
  // Europa - Top Tier
  if (name.includes('champions league') || name.includes('uefa')) {
    return {
      gradient: 'from-blue-600 via-indigo-600 to-purple-600',
      Icon: StarIcon,
      iconColor: 'text-blue-200'
    };
  }
  if (name.includes('premier league')) {
    return {
      gradient: 'from-purple-600 via-fuchsia-600 to-pink-600',
      Icon: CrownIcon,
      iconColor: 'text-purple-200'
    };
  }
  if (name.includes('la liga')) {
    return {
      gradient: 'from-red-600 via-orange-500 to-yellow-500',
      Icon: FlameIcon,
      iconColor: 'text-red-200'
    };
  }
  if (name.includes('serie a') && name.includes('italy')) {
    return {
      gradient: 'from-sky-600 via-blue-600 to-blue-700',
      Icon: TrophyIcon,
      iconColor: 'text-sky-200'
    };
  }
  if (name.includes('bundesliga')) {
    return {
      gradient: 'from-red-600 via-slate-700 to-slate-900',
      Icon: AccuracyTargetIcon,
      iconColor: 'text-red-300'
    };
  }
  if (name.includes('ligue 1')) {
    return {
      gradient: 'from-blue-500 via-blue-600 to-blue-700',
      Icon: StarIcon,
      iconColor: 'text-blue-200'
    };
  }
  
  // Sul-América
  if (name.includes('libertadores')) {
    return {
      gradient: 'from-orange-600 via-red-600 to-red-700',
      Icon: CrownIcon,
      iconColor: 'text-orange-200'
    };
  }
  if (name.includes('sul-americana')) {
    return {
      gradient: 'from-slate-600 via-slate-500 to-slate-400',
      Icon: AwardIcon,
      iconColor: 'text-slate-200'
    };
  }
  
  // Portugal
  if (name.includes('portugal') || name.includes('liga portugal')) {
    return {
      gradient: 'from-red-600 via-green-600 to-red-600',
      Icon: TrophyIcon,
      iconColor: 'text-green-200'
    };
  }
  
  // Argentina
  if (name.includes('argentina')) {
    return {
      gradient: 'from-sky-400 via-sky-300 to-sky-400',
      Icon: StarIcon,
      iconColor: 'text-sky-100'
    };
  }
  
  // Copa do Mundo
  if (name.includes('world cup') || name.includes('copa do mundo')) {
    return {
      gradient: 'from-yellow-500 via-green-500 to-blue-500',
      Icon: GlobeIcon,
      iconColor: 'text-yellow-200'
    };
  }
  
  // Default
  return {
    gradient: 'from-primary via-accent to-primary',
    Icon: ZapIcon,
    iconColor: 'text-primary-foreground'
  };
};

export const LeagueCarousel = ({ leagues, selectedLeague, onSelectLeague }: LeagueCarouselProps) => {
  return (
    <div className="w-full bg-gradient-to-b from-background via-muted/30 to-background border-y border-border/50 backdrop-blur-sm overflow-hidden">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-2 sm:gap-4 px-3 sm:px-6 py-4 sm:py-5">
          {/* Botão "Todas" - Design Premium */}
          <button
            onClick={() => onSelectLeague(null)}
            className={cn(
              "group relative flex flex-col items-center justify-center min-w-[80px] sm:min-w-[100px] p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-500 shrink-0 overflow-hidden",
              selectedLeague === null
                ? "bg-gradient-to-br from-primary via-accent to-primary shadow-2xl shadow-primary/50 scale-105 sm:scale-110"
                : "bg-gradient-to-br from-card to-muted hover:shadow-xl hover:scale-105"
            )}
          >
            {/* Efeito de brilho animado */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
            
            <div className={cn(
              "relative w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center mb-2 sm:mb-2.5 shadow-lg transition-transform duration-300 group-hover:rotate-12",
              selectedLeague === null 
                ? "bg-gradient-to-br from-white/20 to-white/5" 
                : "bg-gradient-to-br from-primary/20 to-accent/20"
            )}>
              <ZapIcon className={cn(
                "w-5 h-5 sm:w-7 sm:h-7 transition-all duration-300",
                selectedLeague === null ? "text-white" : "text-primary"
              )} />
            </div>
            
            <span className={cn(
              "text-[11px] font-bold text-center tracking-wide",
              selectedLeague === null ? "text-white" : "text-foreground"
            )}>
              TODAS
            </span>
            <span className={cn(
              "text-xs font-semibold mt-1 px-2 py-0.5 rounded-full",
              selectedLeague === null 
                ? "bg-white/20 text-white" 
                : "bg-primary/10 text-primary"
            )}>
              {leagues.reduce((acc, l) => acc + l.count, 0)}
            </span>
          </button>

          {/* Ligas - Design Premium */}
          {leagues.map((league) => {
            const { gradient, Icon, iconColor } = getLeagueStyle(league.name);
            const isSelected = selectedLeague === league.name;
            
            return (
              <button
                key={league.name}
                onClick={() => onSelectLeague(league.name)}
                className={cn(
                  "group relative flex flex-col items-center justify-center min-w-[80px] sm:min-w-[100px] p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-500 shrink-0 overflow-hidden",
                  isSelected
                    ? `bg-gradient-to-br ${gradient} shadow-2xl shadow-primary/50 scale-105 sm:scale-110`
                    : "bg-gradient-to-br from-card to-muted hover:shadow-xl hover:scale-105"
                )}
              >
                {/* Efeito de brilho animado */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                
                <div className={cn(
                  "relative w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center mb-2 sm:mb-2.5 shadow-lg transition-transform duration-300 group-hover:rotate-12",
                  isSelected 
                    ? "bg-white/20 backdrop-blur-sm" 
                    : `bg-gradient-to-br ${gradient} bg-opacity-10 border-2 border-border`
                )}>
                  {league.logo ? (
                    <>
                      <img
                        src={league.logo}
                        alt={league.name}
                        className="w-8 h-8 sm:w-11 sm:h-11 object-contain transition-transform duration-300 group-hover:scale-110"
                        onError={(e) => {
                          e.currentTarget.classList.add('hidden');
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                      <Icon className={cn(
                        "hidden w-5 h-5 sm:w-7 sm:h-7 transition-all duration-300",
                        isSelected ? "text-white drop-shadow-md" : "text-white drop-shadow-md"
                      )} />
                    </>
                  ) : (
                    <Icon className={cn(
                      "w-5 h-5 sm:w-7 sm:h-7 transition-all duration-300",
                      isSelected ? "text-white drop-shadow-md" : "text-white drop-shadow-md"
                    )} />
                  )}
                </div>
                
                <span className={cn(
                  "text-[9px] sm:text-[10px] font-bold text-center line-clamp-2 max-w-[70px] sm:max-w-[90px] leading-tight tracking-wide",
                  isSelected ? "text-white drop-shadow-md" : "text-foreground"
                )}>
                  {league.name.toUpperCase()}
                </span>
                <span className={cn(
                  "text-xs font-semibold mt-1 px-2 py-0.5 rounded-full",
                  isSelected 
                    ? "bg-white/20 text-white" 
                    : "bg-primary/10 text-primary"
                )}>
                  {league.count}
                </span>
              </button>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" className="h-2 bg-muted" />
      </ScrollArea>
    </div>
  );
};