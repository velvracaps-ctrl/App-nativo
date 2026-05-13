import { Badge } from "@/components/ui/badge";
import { 
  CrownIcon, 
  TrendUpIcon, 
  ActivityLineIcon, 
  ChartBarsIcon, 
  ZapIcon, 
  EyeIcon, 
  ClockIcon, 
  TargetIcon 
} from "@/components/icons";
import { cn } from "@/lib/utils";

interface PremiumMatchEnhancementsProps {
  isPremium: boolean;
  matchId: string;
  predictions?: Array<{
    market: string;
    probability: number;
    odds?: number;
  }>;
}

// Badge de acesso Premium no card
export const PremiumAccessBadge = ({ isPremium }: { isPremium: boolean }) => {
  if (!isPremium) return null;
  
  return (
    <Badge 
      variant="outline" 
      className="text-xs bg-accent/10 border-accent/30 text-accent gap-1"
    >
      <CrownIcon size={12} />
      Acesso Completo
    </Badge>
  );
};

// Indicador de dados extras disponíveis para Premium
export const PremiumDataIndicator = ({ 
  isPremium, 
  extraMarkets = 0,
  hasLiveOdds = false,
  hasHistorical = false 
}: { 
  isPremium: boolean;
  extraMarkets?: number;
  hasLiveOdds?: boolean;
  hasHistorical?: boolean;
}) => {
  if (!isPremium) {
    return (
      <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-muted-foreground/60">
        <EyeIcon size={10} />
        <span>3 mercados</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs">
      {extraMarkets > 0 && (
        <span className="flex items-center gap-0.5 sm:gap-1 text-primary">
          <ChartBarsIcon size={10} />
          {extraMarkets}
        </span>
      )}
      {hasLiveOdds && (
        <span className="flex items-center gap-0.5 sm:gap-1 text-accent">
          <ActivityLineIcon size={10} />
          <span className="hidden sm:inline">Odds</span>
        </span>
      )}
      {hasHistorical && (
        <span className="flex items-center gap-0.5 sm:gap-1 text-secondary hidden sm:flex">
          <ClockIcon size={10} />
          <span className="hidden md:inline">Histórico</span>
        </span>
      )}
    </div>
  );
};

// Stats adicionais visíveis apenas para Premium
export const PremiumExtraStats = ({ 
  isPremium,
  edgeValue,
  expectedValue,
  momentum 
}: { 
  isPremium: boolean;
  edgeValue?: number;
  expectedValue?: number;
  momentum?: 'high' | 'neutral' | 'low';
}) => {
  if (!isPremium) {
    return (
      <div className="flex items-center justify-between p-1.5 sm:p-2 rounded bg-muted/30 border border-dashed border-muted-foreground/20">
        <span className="text-[10px] sm:text-xs text-muted-foreground/60">Métricas avançadas</span>
        <CrownIcon size={10} className="text-muted-foreground/40" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded bg-primary/5 border border-primary/20">
      {edgeValue !== undefined && (
        <div className="text-center">
          <div className="text-[9px] sm:text-xs text-muted-foreground">Edge</div>
          <div className={cn(
            "text-xs sm:text-sm font-bold",
            edgeValue > 5 ? "text-primary" : edgeValue > 0 ? "text-secondary" : "text-muted-foreground"
          )}>
            {edgeValue > 0 ? '+' : ''}{edgeValue.toFixed(1)}%
          </div>
        </div>
      )}
      {expectedValue !== undefined && (
        <div className="text-center">
          <div className="text-[9px] sm:text-xs text-muted-foreground">EV</div>
          <div className={cn(
            "text-xs sm:text-sm font-bold",
            expectedValue > 0 ? "text-primary" : "text-destructive"
          )}>
            {expectedValue > 0 ? '+' : ''}{expectedValue.toFixed(2)}
          </div>
        </div>
      )}
      {momentum && (
        <div className="text-center">
          <div className="text-[9px] sm:text-xs text-muted-foreground">Mom.</div>
          <div className={cn(
            "text-xs sm:text-sm font-bold flex items-center justify-center gap-0.5",
            momentum === 'high' ? "text-primary" : 
            momentum === 'low' ? "text-destructive" : "text-secondary"
          )}>
            {momentum === 'high' && <TrendUpIcon size={10} />}
            {momentum === 'high' ? '↑' : momentum === 'low' ? '↓' : '—'}
          </div>
        </div>
      )}
    </div>
  );
};

// Controles extras para Premium (filtros, ordenação)
export const PremiumControlBar = ({ 
  isPremium,
  onSortChange,
  onFilterChange,
  currentSort = 'probability',
  currentFilter = 'all'
}: { 
  isPremium: boolean;
  onSortChange?: (sort: string) => void;
  onFilterChange?: (filter: string) => void;
  currentSort?: string;
  currentFilter?: string;
}) => {
  if (!isPremium) {
    return (
      <div className="flex items-center justify-between p-2 rounded bg-muted/20 border border-dashed border-muted-foreground/20">
        <span className="text-xs text-muted-foreground/60 flex items-center gap-1">
          <TargetIcon size={12} />
          Filtros avançados
        </span>
        <Badge variant="outline" className="text-xs opacity-50">Premium</Badge>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 p-2 rounded bg-card border border-border">
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground">Ordenar:</span>
        <div className="flex gap-1">
          {['probability', 'edge', 'odds'].map((sort) => (
            <button
              key={sort}
              onClick={() => onSortChange?.(sort)}
              className={cn(
                "px-2 py-0.5 text-xs rounded transition-colors",
                currentSort === sort 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted hover:bg-muted/80"
              )}
            >
              {sort === 'probability' ? '%' : sort === 'edge' ? 'Edge' : 'Odds'}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground">Filtrar:</span>
        <div className="flex gap-1">
          {['all', 'high', 'value'].map((filter) => (
            <button
              key={filter}
              onClick={() => onFilterChange?.(filter)}
              className={cn(
                "px-2 py-0.5 text-xs rounded transition-colors",
                currentFilter === filter 
                  ? "bg-accent text-accent-foreground" 
                  : "bg-muted hover:bg-muted/80"
              )}
            >
              {filter === 'all' ? 'Todos' : filter === 'high' ? 'Alta %' : 'Valor'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Indicador de contexto extra (justificativas, histórico)
export const PremiumContextIndicator = ({ 
  isPremium,
  hasJustification = false,
  hasH2H = false,
  hasForm = false
}: { 
  isPremium: boolean;
  hasJustification?: boolean;
  hasH2H?: boolean;
  hasForm?: boolean;
}) => {
  const contextCount = [hasJustification, hasH2H, hasForm].filter(Boolean).length;
  
  if (!isPremium) {
    return (
      <div className="text-xs text-muted-foreground/50 flex items-center gap-1">
        <ZapIcon size={12} />
        <span>+3 contextos disponíveis no Premium</span>
      </div>
    );
  }

  if (contextCount === 0) return null;

  return (
    <div className="flex items-center gap-2 text-xs">
      <ZapIcon size={12} className="text-accent" />
      <span className="text-muted-foreground">Contexto:</span>
      {hasJustification && (
        <Badge variant="outline" className="text-xs py-0">Análise IA</Badge>
      )}
      {hasH2H && (
        <Badge variant="outline" className="text-xs py-0">H2H</Badge>
      )}
      {hasForm && (
        <Badge variant="outline" className="text-xs py-0">Forma</Badge>
      )}
    </div>
  );
};