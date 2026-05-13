import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export const useFavorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      setFavorites(data || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const isFavorite = (matchId?: string, teamName?: string, leagueName?: string) => {
    if (matchId) {
      return favorites.some(f => f.match_id === matchId);
    }
    if (teamName) {
      return favorites.some(f => f.team_name === teamName);
    }
    if (leagueName) {
      return favorites.some(f => f.league_name === leagueName);
    }
    return false;
  };

  const addFavorite = async (matchId?: string, teamName?: string, leagueName?: string) => {
    if (!user) {
      toast.error('Faça login para favoritar');
      return;
    }

    try {
      const { error } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          match_id: matchId || null,
          team_name: teamName || null,
          league_name: leagueName || null,
        });

      if (error) throw error;
      
      toast.success('Adicionado aos favoritos');
      await fetchFavorites();
    } catch (error: any) {
      if (error.code === '23505') {
        toast.error('Já está nos favoritos');
      } else {
        toast.error('Erro ao adicionar favorito');
      }
    }
  };

  const removeFavorite = async (matchId?: string, teamName?: string, leagueName?: string) => {
    if (!user) return;

    try {
      let query = supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id);

      if (matchId) query = query.eq('match_id', matchId);
      if (teamName) query = query.eq('team_name', teamName);
      if (leagueName) query = query.eq('league_name', leagueName);

      const { error } = await query;
      if (error) throw error;

      toast.success('Removido dos favoritos');
      await fetchFavorites();
    } catch (error) {
      toast.error('Erro ao remover favorito');
    }
  };

  const toggleFavorite = async (matchId?: string, teamName?: string, leagueName?: string) => {
    if (isFavorite(matchId, teamName, leagueName)) {
      await removeFavorite(matchId, teamName, leagueName);
    } else {
      await addFavorite(matchId, teamName, leagueName);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [user]);

  return {
    favorites,
    loading,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    refresh: fetchFavorites,
  };
};
