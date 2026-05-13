import { 
  CalendarBlank,
  MapPin,
  Trophy,
  Globe,
  SquaresFour,
  GlobeHemisphereWest,
  CaretRight,
  ListBullets
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useLeagueCategories } from "@/hooks/useLeagueCategories";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface CompetitionTabsProps {
  matches: any[];
  onCategoryChange: (leagues: string[] | null) => void;
  activeCategory: string;
}

// Ícones minimalistas outline - padrão profissional
const CATEGORY_CONFIG: Record<string, { icon: any; order: number }> = {
  'all': { icon: CalendarBlank, order: 0 },
  'brazil': { icon: MapPin, order: 1 },
  'top-europe': { icon: Trophy, order: 2 },
  'international': { icon: Globe, order: 3 },
  'other-europe': { icon: SquaresFour, order: 4 },
  'americas': { icon: GlobeHemisphereWest, order: 5 },
  'world-cup': { icon: Trophy, order: 6 },
};

// Nomes amigáveis das categorias
const DISPLAY_NAMES: Record<string, string> = {
  'all': 'Todas as partidas',
  'brazil': 'Brasil',
  'top-europe': 'Top 5 Ligas Europeias',
  'international': 'Competições Internacionais',
  'other-europe': 'Outras Ligas Europeias',
  'americas': 'Américas',
  'world-cup': 'Copa do Mundo',
};

export const CompetitionTabs = ({ matches, onCategoryChange, activeCategory }: CompetitionTabsProps) => {
  const { data: leagueData, isLoading } = useLeagueCategories();
  const [showAllCompetitions, setShowAllCompetitions] = useState(false);

  const categoryButtons = useMemo(() => {
    if (!leagueData?.categories) return [];
    
    const buttons = leagueData.categories
      .map(category => ({
        ...category,
        matchCount: matches.filter(m => category.leagues.some(l => l.name === m.league)).length
      }))
      .filter(cat => cat.matchCount > 0);

    const allCategories = [
      {
        id: 'all',
        name: 'Todas as partidas',
        matchCount: matches.length,
        leagues: [],
        totalCount: matches.length
      },
      ...buttons
    ];

    return allCategories.sort((a, b) => {
      const orderA = CATEGORY_CONFIG[a.id]?.order ?? 99;
      const orderB = CATEGORY_CONFIG[b.id]?.order ?? 99;
      return orderA - orderB;
    });
  }, [leagueData, matches]);

  const handleCategoryClick = (categoryId: string) => {
    if (categoryId === 'world-cup') {
      toast.info("Copa do Mundo 2026", {
        description: "A próxima Copa do Mundo será em 2026. Fique ligado para as melhores análises!",
        duration: 4000,
      });
      return;
    }
    
    if (categoryId === 'all') {
      onCategoryChange(null);
      return;
    }
    
    const category = categoryButtons.find(c => c.id === categoryId);
    if (category && category.leagues) {
      const allLeaguesInCategory = category.leagues.map((l: any) => l.name);
      onCategoryChange(allLeaguesInCategory);
    }
  };

  if (isLoading || !leagueData) {
    return (
      <div className="space-y-3 p-4">
        <div className="h-[72px] bg-card/50 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-[68px] bg-card/50 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Separar categorias por seção
  const heroCategory = categoryButtons.find(c => c.id === 'all');
  const mainCategories = categoryButtons.filter(c => ['brazil', 'top-europe'].includes(c.id));
  const internationalCategories = categoryButtons.filter(c => ['international', 'other-europe'].includes(c.id));
  const americasCategories = categoryButtons.filter(c => c.id === 'americas');
  const otherCategories = categoryButtons.filter(c => 
    !['all', 'brazil', 'top-europe', 'international', 'other-europe', 'americas'].includes(c.id)
  );

  return (
    <div className="space-y-5 px-1">
      {/* Hero Card - Todas as partidas */}
      {heroCategory && (
        <button
          onClick={() => handleCategoryClick('all')}
          className={cn(
            "w-full relative overflow-hidden rounded-2xl transition-all duration-200",
            "bg-card border",
            // Enhanced hover with scale + shadow
            "hover:scale-[1.01] hover:shadow-lg active:scale-[0.99]",
            activeCategory === 'all' 
              ? "border-primary/40 ring-1 ring-primary/20 shadow-md shadow-primary/5" 
              : "border-border/50 hover:border-primary/30"
          )}
        >
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              {/* Icon - outline style */}
              <div className={cn(
                "flex items-center justify-center w-11 h-11 rounded-xl",
                activeCategory === 'all' 
                  ? "bg-primary/10" 
                  : "bg-muted/50"
              )}>
                <CalendarBlank 
                  size={22} 
                  weight="regular"
                  className={cn(
                    "transition-colors",
                    activeCategory === 'all' ? "text-primary" : "text-muted-foreground"
                  )}
                />
              </div>
              
              {/* Text */}
              <div className="flex flex-col items-start text-left">
                <span className="text-[15px] font-semibold text-foreground">
                  Todas as partidas
                </span>
                <span className={cn(
                  "text-sm tabular-nums",
                  activeCategory === 'all' ? "text-primary" : "text-muted-foreground"
                )}>
                  {heroCategory.matchCount} jogos disponíveis
                </span>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center gap-2">
              <ListBullets size={18} className="text-muted-foreground" />
              <CaretRight size={16} className="text-muted-foreground" />
            </div>
          </div>
        </button>
      )}

      {/* Seção: Principais */}
      {mainCategories.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest px-1">
            Principais
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {mainCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                isActive={activeCategory === category.id}
                onClick={() => handleCategoryClick(category.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Seção: Internacional */}
      {internationalCategories.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest px-1">
            Internacional
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {internationalCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                isActive={activeCategory === category.id}
                onClick={() => handleCategoryClick(category.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Seção: Américas */}
      {americasCategories.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest px-1">
            Américas
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {americasCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                isActive={activeCategory === category.id}
                onClick={() => handleCategoryClick(category.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Outras categorias */}
      {otherCategories.length > 0 && showAllCompetitions && (
        <section className="space-y-2.5">
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest px-1">
            Outras
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {otherCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                isActive={activeCategory === category.id}
                onClick={() => handleCategoryClick(category.id)}
                disabled={category.id === 'world-cup'}
              />
            ))}
          </div>
        </section>
      )}

      {/* Expandir/Colapsar */}
      {otherCategories.length > 0 && (
        <button
          onClick={() => setShowAllCompetitions(!showAllCompetitions)}
          className="w-full flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors py-2"
        >
          <span>{showAllCompetitions ? 'Mostrar menos' : 'Ver todas as competições'}</span>
          <CaretRight 
            size={12} 
            weight="bold"
            className={cn(
              "transition-transform duration-200",
              showAllCompetitions ? "rotate-90" : "rotate-0"
            )} 
          />
        </button>
      )}
    </div>
  );
};

// Componente de Card de Categoria
interface CategoryCardProps {
  category: {
    id: string;
    name: string;
    matchCount: number;
  };
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}

const CategoryCard = ({ category, isActive, onClick, disabled }: CategoryCardProps) => {
  const config = CATEGORY_CONFIG[category.id] || { icon: CalendarBlank };
  const Icon = config.icon;
  const displayName = DISPLAY_NAMES[category.id] || category.name;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative flex items-center gap-3 p-3 rounded-xl transition-all duration-200",
        "bg-card border min-h-[68px]",
        // Enhanced hover states with scale + border glow
        "hover:scale-[1.02] hover:shadow-md active:scale-[0.98]",
        isActive 
          ? "border-primary/40 ring-1 ring-primary/20 shadow-sm shadow-primary/10" 
          : "border-border/50 hover:border-primary/30 hover:bg-card/90",
        disabled && "opacity-50 cursor-not-allowed hover:scale-100"
      )}
    >
      {/* Icon Container - estilo outline consistente */}
      <div className={cn(
        "flex items-center justify-center w-10 h-10 rounded-xl shrink-0 transition-all duration-200",
        isActive ? "bg-primary/10" : "bg-muted/50 group-hover:bg-muted"
      )}>
        <Icon 
          size={20} 
          weight="regular"
          className={cn(
            "transition-colors duration-200",
            isActive ? "text-primary" : "text-muted-foreground"
          )}
        />
      </div>

      {/* Text Content */}
      <div className="flex flex-col items-start min-w-0 gap-0.5 text-left">
        <span className={cn(
          "text-sm font-medium leading-tight line-clamp-2 transition-colors duration-200",
          isActive ? "text-foreground" : "text-foreground/90"
        )}>
          {displayName}
        </span>
        <span className={cn(
          "text-xs tabular-nums transition-colors duration-200",
          isActive ? "text-primary" : "text-muted-foreground"
        )}>
          {category.matchCount} {category.matchCount === 1 ? 'partida' : 'partidas'}
        </span>
      </div>

      {/* World Cup Badge */}
      {category.id === 'world-cup' && (
        <span className="absolute top-2 right-2 text-[10px] text-amber-500 font-semibold bg-amber-500/10 px-1.5 py-0.5 rounded">
          2026
        </span>
      )}
    </button>
  );
};
