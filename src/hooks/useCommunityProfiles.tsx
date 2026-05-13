import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  username: string | null;
  show_real_name: boolean | null;
  is_verified: boolean;
}

interface ProfilesMap {
  [userId: string]: Profile;
}

export const useCommunityProfiles = (userIds: string[]) => {
  const [profiles, setProfiles] = useState<ProfilesMap>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfiles = async () => {
      if (userIds.length === 0) return;

      // Filtrar IDs únicos que ainda não temos
      const uniqueIds = [...new Set(userIds)].filter(id => !profiles[id]);
      if (uniqueIds.length === 0) return;

      setLoading(true);
      try {
        // Busca perfis com username, privacidade e verificação
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, username, show_real_name, is_verified')
          .in('id', uniqueIds);

        if (error) {
          console.error('[PROFILES] Erro ao buscar perfis:', error);
          return;
        }

        if (data) {
          const newProfiles: ProfilesMap = {};
          data.forEach(profile => {
            newProfiles[profile.id] = profile;
          });
          setProfiles(prev => ({ ...prev, ...newProfiles }));
        }
      } catch (error) {
        console.error('[PROFILES] Erro:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, [userIds.join(',')]); // Atualiza quando os IDs mudam

  const getProfile = (userId: string): Profile | null => {
    return profiles[userId] || null;
  };

  const getDisplayName = (userId: string): string => {
    const profile = profiles[userId];
    // Prioriza username, só mostra nome real se configurado
    if (profile?.username) return `@${profile.username}`;
    if (profile?.show_real_name && profile?.full_name) return profile.full_name;
    return `Usuário`;
  };

  const getInitials = (userId: string): string => {
    const name = getDisplayName(userId);
    return name.slice(0, 2).toUpperCase();
  };

  const isVerified = (userId: string): boolean => {
    return profiles[userId]?.is_verified ?? false;
  };

  return { profiles, loading, getProfile, getDisplayName, getInitials, isVerified };
};
