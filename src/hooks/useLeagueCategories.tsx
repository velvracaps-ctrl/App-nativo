import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface League {
  name: string;
  count: number;
  logo?: string | null;
}

export interface LeagueCategory {
  id: string;
  name: string;
  leagues: League[];
  totalCount: number;
}

export const useLeagueCategories = () => {
  return useQuery({
    queryKey: ['league-categories'],
    queryFn: async () => {
      // Buscar todas as ligas únicas com contagem + logo
      const { data: matches } = await supabase
        .from('matches')
        .select('league, league_logo')
        .not('league', 'is', null);

      if (!matches) return { categories: [], allLeagues: [] };

      // Contar ocorrências de cada liga e capturar primeiro logo disponível
      const leagueCounts: Record<string, number> = {};
      const leagueLogos: Record<string, string | null> = {};
      for (const match of matches) {
        const league = match.league as string;
        leagueCounts[league] = (leagueCounts[league] || 0) + 1;
        if (!leagueLogos[league] && (match as any).league_logo) {
          leagueLogos[league] = (match as any).league_logo as string;
        }
      }

      const allLeagueNames = Object.keys(leagueCounts);
      const buildLeague = (name: string): League => ({
        name,
        count: leagueCounts[name],
        logo: leagueLogos[name] ?? null,
      });

      // Categorização inteligente
      const categories: LeagueCategory[] = [];

      // 1. Copa do Mundo
      const worldCupLeagues = allLeagueNames
        .filter(league =>
          league.toLowerCase().includes('world cup') ||
          league.toLowerCase().includes('copa do mundo') ||
          league.toLowerCase().includes('fifa')
        )
        .map(buildLeague)
        .sort((a, b) => b.count - a.count);

      if (worldCupLeagues.length > 0) {
        categories.push({
          id: 'world-cup',
          name: '🏆 Copa do Mundo',
          leagues: worldCupLeagues,
          totalCount: worldCupLeagues.reduce((sum, l) => sum + l.count, 0)
        });
      }

      // 2. Competições Internacionais (UEFA e CONMEBOL)
      const internationalLeagues = allLeagueNames
        .filter(league => {
          const lower = league.toLowerCase();
          return (
            lower.includes('champions') ||
            lower.includes('uefa') ||
            lower.includes('libertadores') ||
            lower.includes('sul-americana') ||
            lower.includes('sudamericana') ||
            lower.includes('europa league') ||
            lower.includes('conference') ||
            lower.includes('supercopa')
          );
        })
        .map(buildLeague)
        .sort((a, b) => b.count - a.count);

      if (internationalLeagues.length > 0) {
        categories.push({
          id: 'international',
          name: '🌍 Competições Internacionais',
          leagues: internationalLeagues,
          totalCount: internationalLeagues.reduce((sum, l) => sum + l.count, 0)
        });
      }

      // 3. Top 5 Ligas Europeias
      const topEuropeLeagues = allLeagueNames
        .filter(league => {
          const lower = league.toLowerCase();
          return (
            lower.includes('premier league') ||
            lower.includes('la liga') ||
            (lower.includes('serie a') && lower.includes('italy')) ||
            lower.includes('bundesliga') ||
            lower.includes('ligue 1')
          );
        })
        .map(buildLeague)
        .sort((a, b) => b.count - a.count);

      if (topEuropeLeagues.length > 0) {
        categories.push({
          id: 'top-europe',
          name: '⭐ Top 5 Ligas Europeias',
          leagues: topEuropeLeagues,
          totalCount: topEuropeLeagues.reduce((sum, l) => sum + l.count, 0)
        });
      }

      // 4. Brasil
      const brazilLeagues = allLeagueNames
        .filter(league => {
          const lower = league.toLowerCase();
          return (
            lower.includes('brasileirão') ||
            lower.includes('brasileiro') ||
            lower.includes('série') ||
            lower.includes('serie') && (lower.includes('brazil') || lower.includes('brasil')) ||
            lower.includes('copa do brasil') ||
            lower.includes('paulista') ||
            lower.includes('carioca') ||
            lower.includes('mineiro') ||
            lower.includes('gaúcho') ||
            lower.includes('campeonato') && (lower.includes('brasil') || lower.includes('brazil'))
          );
        })
        .map(buildLeague)
        .sort((a, b) => b.count - a.count);

      if (brazilLeagues.length > 0) {
        categories.push({
          id: 'brazil',
          name: '🇧🇷 Brasil',
          leagues: brazilLeagues,
          totalCount: brazilLeagues.reduce((sum, l) => sum + l.count, 0)
        });
      }

      // 5. Outras Ligas Europeias
      const otherEuropeLeagues = allLeagueNames
        .filter(league => {
          const lower = league.toLowerCase();
          return (
            !worldCupLeagues.some(l => l.name === league) &&
            !internationalLeagues.some(l => l.name === league) &&
            !topEuropeLeagues.some(l => l.name === league) &&
            !brazilLeagues.some(l => l.name === league) &&
            (
              lower.includes('eredivisie') ||
              lower.includes('primeira liga') ||
              lower.includes('liga portugal') ||
              lower.includes('scottish') ||
              lower.includes('belgium') ||
              lower.includes('championship') ||
              lower.includes('fa cup') ||
              lower.includes('league cup') ||
              lower.includes('efl')
            )
          );
        })
        .map(buildLeague)
        .sort((a, b) => b.count - a.count);

      if (otherEuropeLeagues.length > 0) {
        categories.push({
          id: 'other-europe',
          name: '🇪🇺 Outras Ligas Europeias',
          leagues: otherEuropeLeagues,
          totalCount: otherEuropeLeagues.reduce((sum, l) => sum + l.count, 0)
        });
      }

      // 6. Américas (exceto Brasil)
      const americasLeagues = allLeagueNames
        .filter(league => {
          const lower = league.toLowerCase();
          return (
            !worldCupLeagues.some(l => l.name === league) &&
            !internationalLeagues.some(l => l.name === league) &&
            !brazilLeagues.some(l => l.name === league) &&
            (
              lower.includes('mls') ||
              lower.includes('liga mx') ||
              lower.includes('mexican') ||
              lower.includes('argentina') ||
              lower.includes('superliga') ||
              lower.includes('chile') ||
              lower.includes('colombia') ||
              lower.includes('peru')
            )
          );
        })
        .map(buildLeague)
        .sort((a, b) => b.count - a.count);

      if (americasLeagues.length > 0) {
        categories.push({
          id: 'americas',
          name: '🌎 Américas',
          leagues: americasLeagues,
          totalCount: americasLeagues.reduce((sum, l) => sum + l.count, 0)
        });
      }

      // 7. Outras Ligas (resto do mundo)
      const categorizedLeagues = [
        ...worldCupLeagues,
        ...internationalLeagues,
        ...topEuropeLeagues,
        ...brazilLeagues,
        ...otherEuropeLeagues,
        ...americasLeagues
      ];

      const otherLeagues = allLeagueNames
        .filter(league => !categorizedLeagues.some(l => l.name === league))
        .map(buildLeague)
        .sort((a, b) => b.count - a.count);

      if (otherLeagues.length > 0) {
        categories.push({
          id: 'other',
          name: '🌏 Outras Ligas',
          leagues: otherLeagues,
          totalCount: otherLeagues.reduce((sum, l) => sum + l.count, 0)
        });
      }

      return {
        categories,
        allLeagues: allLeagueNames
      };
    },
    staleTime: 5 * 60 * 1000, // Cache por 5 minutos
  });
};
