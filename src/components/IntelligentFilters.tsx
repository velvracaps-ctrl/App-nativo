import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  SearchIcon,
  HeartIcon,
  ChevronDownIcon,
  RefreshIcon,
  ZapIcon, 
  TrendUpIcon, 
  InsightIcon, 
  StarIcon 
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useSubscription } from "@/hooks/useSubscription";
import { UpgradeModal } from "@/components/UpgradeModal";
import type { Feature, PlanTier } from "@/config/featurePlans";

// Lock icon (proprietary monoline)
const LockIcon = ({ size = 12, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth={1.5} />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

// Local icon
const FilterIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface IntelligentFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  showOnlyFavorites: boolean;
  onToggleFavorites: () => void;
  favoritesCount: number;
  selectedLeague: string | null;
  onSelectLeague: (league: string | null) => void;
  availableLeagues: string[];
  onRefresh: () => void;
  isRefreshing: boolean;
  quickFilters: {
    highConfidence: boolean;
    hotOdds: boolean;
    valueBets: boolean;
    freeOnly: boolean;
  };
  onToggleQuickFilter: (filter: keyof IntelligentFiltersProps["quickFilters"]) => void;
}

export const IntelligentFilters = ({
  searchTerm,
  onSearchChange,
  showOnlyFavorites,
  onToggleFavorites,
  favoritesCount,
  selectedLeague,
  onSelectLeague,
  availableLeagues,
  onRefresh,
  isRefreshing,
  quickFilters,
  onToggleQuickFilter,
}: IntelligentFiltersProps) => {
  const activeFiltersCount =
    (showOnlyFavorites ? 1 : 0) +
    (selectedLeague ? 1 : 0) +
    Object.values(quickFilters).filter(Boolean).length;

  // Detectar plano do usuário
  const { subscriptionStatus, isAdmin } = useSubscription();
  const tierName = subscriptionStatus.tier?.name?.toLowerCase() ?? '';
  const userTier: PlanTier = isAdmin || tierName.includes('elite')
    ? 'elite'
    : tierName.includes('premium')
      ? 'premium'
      : 'free';

  const tierRank: Record<PlanTier, number> = { free: 0, premium: 1, elite: 2 };
  const canAccess = (required: PlanTier) => tierRank[userTier] >= tierRank[required];

  // Feature gating: 85%+ = Elite, Value = Premium, Hot/Free = livre
  type ChipKey = keyof typeof quickFilters;
  const chipFeatures: Record<ChipKey, Feature> = {
    highConfidence: {
      id: 'filter-high-confidence',
      name: 'Alta Confiança 85%+',
      icon: 'Zap',
      path: '/',
      requiredTier: 'elite',
      description: 'Filtre apenas palpites com 85% ou mais de confiança da IA Elite.',
      benefits: ['Palpites de máxima precisão', 'Curadoria Elite', 'Análise quantitativa de 4 camadas'],
      category: 'advanced',
    },
    valueBets: {
      id: 'filter-value-bets',
      name: 'Value Bets',
      icon: 'Insight',
      path: '/',
      requiredTier: 'premium',
      description: 'Detecte palpites com valor esperado positivo (EV+) — onde a probabilidade real supera as odds do mercado.',
      benefits: ['Detecção de EV+ automática', 'Edge percentual visível', 'Histórico de ROI'],
      category: 'premium',
    },
    hotOdds: {
      id: 'filter-hot-odds',
      name: 'Hot',
      icon: 'TrendUp',
      path: '/',
      requiredTier: 'free',
      description: 'Palpites em alta — odds entre 75% e 85% de probabilidade.',
      benefits: ['Acesso livre', 'Atualização em tempo real'],
      category: 'main',
    },
    freeOnly: {
      id: 'filter-free-only',
      name: 'Free',
      icon: 'Star',
      path: '/',
      requiredTier: 'free',
      description: 'Apenas palpites gratuitos.',
      benefits: ['Sempre disponível'],
      category: 'main',
    },
  };

  const [upgradeFeature, setUpgradeFeature] = useState<Feature | null>(null);

  const handleChipClick = (key: ChipKey) => {
    const feat = chipFeatures[key];
    if (!canAccess(feat.requiredTier)) {
      setUpgradeFeature(feat);
      return;
    }
    onToggleQuickFilter(key);
  };

  return (
    <div className="space-y-2 max-w-full">
      {/* Search + actions — single compact row */}
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1 min-w-0">
          <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Buscar times, ligas..."
            className="pl-8 h-9 text-xs bg-card/50 border-border/50"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-9 w-9 shrink-0 border-border/50"
        >
          <RefreshIcon className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
        </Button>

        <Button
          variant={showOnlyFavorites ? "default" : "outline"}
          size="icon"
          onClick={onToggleFavorites}
          className="h-9 w-9 shrink-0 relative border-border/50"
        >
          <HeartIcon className={showOnlyFavorites ? "h-3.5 w-3.5 fill-current" : "h-3.5 w-3.5"} />
          {favoritesCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-primary text-[9px] font-bold text-primary-foreground flex items-center justify-center">
              {favoritesCount}
            </span>
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="h-9 w-9 shrink-0 relative border-border/50">
              <FilterIcon className="h-3.5 w-3.5" size={14} />
              {activeFiltersCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-primary text-[9px] font-bold text-primary-foreground flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-background">
            <DropdownMenuLabel>Filtrar por Liga</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onSelectLeague(null)}>
              <span className={!selectedLeague ? "font-bold" : ""}>Todas as Ligas</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {availableLeagues.slice(0, 10).map((league) => (
              <DropdownMenuItem
                key={league}
                onClick={() => onSelectLeague(league === selectedLeague ? null : league)}
              >
                <span className={league === selectedLeague ? "font-bold" : ""}>
                  {league}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Compact chips — horizontal scroll */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide -mx-1 px-1">
        {[
          { key: "highConfidence" as const, label: "85%+", Icon: ZapIcon },
          { key: "hotOdds" as const, label: "Hot", Icon: TrendUpIcon },
          { key: "valueBets" as const, label: "Value", Icon: InsightIcon },
          { key: "freeOnly" as const, label: "Free", Icon: StarIcon },
        ].map(({ key, label, Icon }) => {
          const active = quickFilters[key];
          const required = chipFeatures[key].requiredTier;
          const locked = !canAccess(required);
          return (
            <button
              key={key}
              onClick={() => handleChipClick(key)}
              className={cn(
                "inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[11px] font-medium border transition-colors shrink-0 whitespace-nowrap",
                active && !locked && "bg-primary text-primary-foreground border-primary",
                !active && !locked && "bg-card/50 text-foreground border-border/50 hover:border-primary/40",
                locked && "bg-card/30 text-muted-foreground border-border/40 hover:border-primary/40 hover:text-primary/90"
              )}
              aria-label={locked ? `${label} — requer ${required}` : label}
            >
              <Icon size={12} />
              {label}
              {locked && <LockIcon size={10} className="ml-0.5 opacity-80" />}
            </button>
          );
        })}
      </div>

      {upgradeFeature && (
        <UpgradeModal
          open={!!upgradeFeature}
          onOpenChange={(open) => !open && setUpgradeFeature(null)}
          feature={upgradeFeature}
          currentTier={userTier}
        />
      )}
    </div>
  );
};
