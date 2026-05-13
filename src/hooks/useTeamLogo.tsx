import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface TeamLogoResult {
  logoUrl: string | null;
  teamName: string | null;
  loading: boolean;
}

export const useTeamLogo = (teamName: string | null): TeamLogoResult => {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTeamLogo = async () => {
      if (!teamName) {
        setLogoUrl(null);
        return;
      }

      setLoading(true);
      try {
        // Search for the team in matches table (both home and away)
        const { data, error } = await supabase
          .from('matches')
          .select('home_team, home_team_logo, away_team, away_team_logo')
          .or(`home_team.ilike.%${teamName}%,away_team.ilike.%${teamName}%`)
          .limit(1)
          .single();

        if (error) {
          console.log('[TEAM_LOGO] No match found for team:', teamName);
          setLogoUrl(null);
          return;
        }

        if (data) {
          // Check if team name matches home or away
          if (data.home_team?.toLowerCase().includes(teamName.toLowerCase())) {
            setLogoUrl(data.home_team_logo);
          } else if (data.away_team?.toLowerCase().includes(teamName.toLowerCase())) {
            setLogoUrl(data.away_team_logo);
          }
        }
      } catch (error) {
        console.error('[TEAM_LOGO] Error fetching team logo:', error);
        setLogoUrl(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTeamLogo();
  }, [teamName]);

  return { logoUrl, teamName, loading };
};
