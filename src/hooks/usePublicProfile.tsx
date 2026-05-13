import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PublicProfile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  favorite_team: string | null;
  show_real_name: boolean;
}

interface UserStats {
  totalBets: number;
  wonBets: number;
  lostBets: number;
  winRate: number;
  totalProfit: number;
  roi: number;
}

interface CommunityPost {
  id: string;
  prediction: string;
  confidence: string;
  reasoning: string | null;
  validation_status: string | null;
  created_at: string;
  match?: {
    home_team: string;
    away_team: string;
    home_score: number | null;
    away_score: number | null;
    status: string;
  };
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned_at: string;
}

export const usePublicProfile = (userId: string | undefined) => {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPublicProfile = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Busca dados públicos do perfil (sem expor email)
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, full_name, username, avatar_url, bio, favorite_team, show_stats, show_real_name')
          .eq('id', userId)
          .single();

        if (profileError) {
          if (profileError.code === 'PGRST116') {
            setError('Perfil não encontrado');
          } else {
            throw profileError;
          }
          return;
        }

        // Só retorna dados públicos (exclui email e dados sensíveis)
        setProfile({
          id: profileData.id,
          full_name: profileData.full_name,
          username: profileData.username,
          avatar_url: profileData.avatar_url,
          bio: profileData.bio,
          favorite_team: profileData.favorite_team,
          show_real_name: profileData.show_real_name || false
        });

        // Fetch user's community posts (public predictions)
        const { data: postsData } = await supabase
          .from('community_posts')
          .select(`
            id,
            prediction,
            confidence,
            reasoning,
            validation_status,
            created_at,
            matches:match_id (
              home_team,
              away_team,
              home_score,
              away_score,
              status
            )
          `)
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(20);

        if (postsData) {
          const formattedPosts = postsData.map(post => ({
            ...post,
            match: post.matches as any
          }));
          setPosts(formattedPosts);

          // Calculate stats from posts
          const totalPosts = postsData.length;
          const validatedPosts = postsData.filter(p => p.validation_status === 'correct' || p.validation_status === 'incorrect');
          const correctPosts = postsData.filter(p => p.validation_status === 'correct').length;
          const incorrectPosts = postsData.filter(p => p.validation_status === 'incorrect').length;
          
          setStats({
            totalBets: totalPosts,
            wonBets: correctPosts,
            lostBets: incorrectPosts,
            winRate: validatedPosts.length > 0 ? (correctPosts / validatedPosts.length) * 100 : 0,
            totalProfit: 0, // Would need virtual bets data
            roi: 0
          });
        }

        // Fetch badges
        const { data: badgesData } = await supabase
          .from('user_badges')
          .select(`
            earned_at,
            badges (
              id,
              name,
              description,
              icon
            )
          `)
          .eq('user_id', userId);

        if (badgesData) {
          const formattedBadges = badgesData.map(ub => ({
            id: (ub.badges as any).id,
            name: (ub.badges as any).name,
            description: (ub.badges as any).description,
            icon: (ub.badges as any).icon,
            earned_at: ub.earned_at
          }));
          setBadges(formattedBadges);
        }

      } catch (err) {
        console.error('Error fetching public profile:', err);
        setError('Erro ao carregar perfil');
      } finally {
        setLoading(false);
      }
    };

    fetchPublicProfile();
  }, [userId]);

  return {
    profile,
    stats,
    posts,
    badges,
    loading,
    error
  };
};