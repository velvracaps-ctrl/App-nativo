import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface WorldCupTeam {
  id: string;
  code: string;
  name: string;
  flag_emoji: string;
  group_letter: string | null;
  fifa_ranking: number | null;
  continent: string | null;
  is_host: boolean;
  logo_url: string | null;
  api_team_id: number | null;
  country_en: string | null;
  founded: number | null;
}

/**
 * Lista as 48 seleções da Copa 2026 com símbolos oficiais (logo_url) puxados
 * da API-Football pela edge function wc2026-sync-teams.
 */
export const useWorldCupTeams = () => {
  return useQuery({
    queryKey: ["worldcup-teams"],
    staleTime: 1000 * 60 * 60, // 1h
    queryFn: async (): Promise<WorldCupTeam[]> => {
      const { data, error } = await supabase
        .from("worldcup_teams")
        .select(
          "id, code, name, flag_emoji, group_letter, fifa_ranking, continent, is_host, logo_url, api_team_id, country_en, founded",
        )
        .order("group_letter", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as WorldCupTeam[];
    },
  });
};

/** Index helper: code (BRA) → team */
export const useWorldCupTeamMap = () => {
  const q = useWorldCupTeams();
  const map = new Map<string, WorldCupTeam>();
  (q.data ?? []).forEach((t) => map.set(t.code.toUpperCase(), t));
  return { ...q, map };
};
