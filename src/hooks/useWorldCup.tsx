import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

// Types
export interface WorldCupTeam {
  id: string;
  name: string;
  code: string;
  flag_emoji: string;
  group_letter: string | null;
  fifa_ranking: number | null;
  is_host: boolean;
  continent: string | null;
}

export interface WorldCupMatch {
  id: string;
  home_team_id: string | null;
  away_team_id: string | null;
  match_date: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
  venue: string | null;
  city: string | null;
  stage: string;
  group_letter: string | null;
  match_number: number | null;
  home_team?: WorldCupTeam;
  away_team?: WorldCupTeam;
}

export interface WorldCupPrediction {
  id: string;
  user_id: string;
  match_id: string;
  home_score: number;
  away_score: number;
  coins_wagered: number;
  points_earned: number | null;
  is_correct: boolean | null;
  is_exact: boolean | null;
  created_at: string;
}

export interface WorldCupRanking {
  id: string;
  user_id: string;
  total_points: number;
  correct_predictions: number;
  exact_predictions: number;
  total_predictions: number;
  current_rank: number | null;
  best_rank: number | null;
  accuracy_rate: number;
  coins_won: number;
  coins_lost: number;
}

export interface WorldCupBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: string;
  requirement_type: string;
  requirement_value: number;
  points_bonus: number | null;
}

export interface WorldCupUserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
  badge?: WorldCupBadge;
}

export interface WorldCupAIPrediction {
  id: string;
  match_id: string;
  home_win_probability: number;
  draw_probability: number;
  away_win_probability: number;
  over_15_probability: number | null;
  over_25_probability: number | null;
  under_25_probability: number | null;
  btts_yes_probability: number | null;
  btts_no_probability: number | null;
  recommended_bet: string;
  recommended_bet_probability: number;
  recommended_bet_odds: number | null;
  confidence_level: 'low' | 'medium' | 'high' | 'very_high';
  analysis_summary: string | null;
  key_factors: string[] | null;
  was_correct: boolean | null;
  validated_at: string | null;
  created_at: string;
}

export interface WorldCupChampionBet {
  id: string;
  user_id: string;
  team_id: string;
  coins_wagered: number;
  odds_at_bet: number;
  status: string;
  payout: number | null;
  placed_at: string;
  team?: WorldCupTeam;
}

// Hook: Fetch all teams
export const useWorldCupTeams = () => {
  return useQuery({
    queryKey: ["worldcup-teams"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("worldcup_teams")
        .select("*")
        .order("group_letter", { ascending: true })
        .order("name", { ascending: true });

      if (error) throw error;
      return data as WorldCupTeam[];
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

// Hook: Fetch teams by group
export const useWorldCupTeamsByGroup = (groupLetter: string) => {
  return useQuery({
    queryKey: ["worldcup-teams", groupLetter],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("worldcup_teams")
        .select("*")
        .eq("group_letter", groupLetter)
        .order("name", { ascending: true });

      if (error) throw error;
      return data as WorldCupTeam[];
    },
    enabled: !!groupLetter,
  });
};

// Hook: Fetch matches with team details
export const useWorldCupMatches = (stage?: string, groupLetter?: string) => {
  return useQuery({
    queryKey: ["worldcup-matches", stage, groupLetter],
    queryFn: async () => {
      let query = supabase
        .from("worldcup_matches")
        .select(`
          *,
          home_team:home_team_id(id, name, code, flag_emoji, group_letter),
          away_team:away_team_id(id, name, code, flag_emoji, group_letter)
        `)
        .order("match_date", { ascending: true });

      if (stage) {
        query = query.eq("stage", stage);
      }
      if (groupLetter) {
        query = query.eq("group_letter", groupLetter);
      }

      const { data, error } = await query;
      if (error) throw error;

      return data.map((match) => ({
        ...match,
        home_team: match.home_team as unknown as WorldCupTeam,
        away_team: match.away_team as unknown as WorldCupTeam,
      })) as WorldCupMatch[];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Hook: Fetch user predictions
export const useWorldCupUserPredictions = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["worldcup-predictions", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from("worldcup_predictions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as WorldCupPrediction[];
    },
    enabled: !!user?.id,
  });
};

// Hook: Submit prediction
export const useSubmitPrediction = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (prediction: {
      match_id: string;
      home_score: number;
      away_score: number;
      coins_wagered: number;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("worldcup_predictions")
        .upsert(
          {
            user_id: user.id,
            ...prediction,
          },
          { onConflict: "user_id,match_id" }
        )
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worldcup-predictions"] });
      queryClient.invalidateQueries({ queryKey: ["worldcup-ranking"] });
      toast({
        title: "Palpite registrado!",
        description: "Seu palpite foi salvo com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao salvar palpite",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

// Hook: Fetch user ranking
export const useWorldCupUserRanking = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["worldcup-ranking", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from("worldcup_rankings")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as WorldCupRanking | null;
    },
    enabled: !!user?.id,
  });
};

// Hook: Fetch leaderboard
export const useWorldCupLeaderboard = (limit = 10) => {
  return useQuery({
    queryKey: ["worldcup-leaderboard", limit],
    queryFn: async () => {
      const { data: rankings, error } = await supabase
        .from("worldcup_rankings")
        .select("*")
        .order("total_points", { ascending: false })
        .limit(limit);

      if (error) throw error;
      if (!rankings || rankings.length === 0) return [] as (WorldCupRanking & { profile?: { full_name: string | null; avatar_url: string | null; username: string | null } })[];

      // Fetch profiles for these users
      const userIds = rankings.map(r => r.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, username")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

      return rankings.map(r => ({
        ...r,
        profile: profileMap.get(r.user_id) || undefined,
      }));
    },
    staleTime: 1000 * 60 * 2,
  });
};

// Hook: Fetch all badges
export const useWorldCupBadges = () => {
  return useQuery({
    queryKey: ["worldcup-badges"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("worldcup_badges")
        .select("*")
        .order("rarity", { ascending: true });

      if (error) throw error;
      return data as WorldCupBadge[];
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

// Hook: Fetch user badges
export const useWorldCupUserBadges = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["worldcup-user-badges", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from("worldcup_user_badges")
        .select(`
          *,
          badge:badge_id(*)
        `)
        .eq("user_id", user.id);

      if (error) throw error;
      return data.map((ub) => ({
        ...ub,
        badge: ub.badge as unknown as WorldCupBadge,
      })) as WorldCupUserBadge[];
    },
    enabled: !!user?.id,
  });
};

// Hook: Fetch champion bet
export const useWorldCupChampionBet = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["worldcup-champion-bet", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from("worldcup_champion_bets")
        .select(`
          *,
          team:team_id(id, name, code, flag_emoji)
        `)
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data
        ? {
            ...data,
            team: data.team as unknown as WorldCupTeam,
          }
        : null;
    },
    enabled: !!user?.id,
  });
};

// Hook: Submit champion bet
export const useSubmitChampionBet = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bet: {
      team_id: string;
      coins_wagered: number;
      odds_at_bet: number;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");

      // Check if user already has a bet
      const { data: existing } = await supabase
        .from("worldcup_champion_bets")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (existing) {
        throw new Error("Você já escolheu seu campeão!");
      }

      const { data, error } = await supabase
        .from("worldcup_champion_bets")
        .insert({
          user_id: user.id,
          ...bet,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worldcup-champion-bet"] });
      toast({
        title: "Campeão escolhido!",
        description: "Sua aposta no campeão foi registrada.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

// Hook: Get user stats summary
export const useWorldCupUserStats = () => {
  const { user } = useAuth();
  const { data: ranking } = useWorldCupUserRanking();
  const { data: badges } = useWorldCupUserBadges();
  const { data: allBadges } = useWorldCupBadges();
  const { data: leaderboard } = useWorldCupLeaderboard(1000);

  const userRank = leaderboard?.findIndex((r) => r.user_id === user?.id);

  return {
    ranking: userRank !== undefined && userRank >= 0 ? userRank + 1 : null,
    totalParticipants: leaderboard?.length || 0,
    accuracy:
      ranking && ranking.total_predictions > 0
        ? Math.round(
            (ranking.correct_predictions / ranking.total_predictions) * 100
          )
        : 0,
    predictions: ranking?.total_predictions || 0,
    badges: badges?.length || 0,
    totalBadges: allBadges?.length || 12,
    points: ranking?.total_points || 0,
    streak: 0, // Will be tracked separately if needed
  };
};

// Hook: Fetch AI predictions for World Cup matches
export const useWorldCupAIPredictions = (matchIds?: string[]) => {
  return useQuery({
    queryKey: ["worldcup-ai-predictions", matchIds],
    queryFn: async () => {
      let query = supabase
        .from("worldcup_ai_predictions")
        .select("*")
        .order("created_at", { ascending: false });

      if (matchIds && matchIds.length > 0) {
        query = query.in("match_id", matchIds);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as WorldCupAIPrediction[];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Hook: Fetch single AI prediction for a match
export const useWorldCupAIPrediction = (matchId: string | null) => {
  return useQuery({
    queryKey: ["worldcup-ai-prediction", matchId],
    queryFn: async () => {
      if (!matchId) return null;

      const { data, error } = await supabase
        .from("worldcup_ai_predictions")
        .select("*")
        .eq("match_id", matchId)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as WorldCupAIPrediction | null;
    },
    enabled: !!matchId,
    staleTime: 1000 * 60 * 5,
  });
};

// Hook: Trigger AI analysis for matches
export const useAnalyzeWorldCupMatches = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("analyze-worldcup-matches");
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worldcup-ai-predictions"] });
    },
  });
};

// Hook: Get AI accuracy stats
export const useWorldCupAIAccuracy = () => {
  return useQuery({
    queryKey: ["worldcup-ai-accuracy"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("worldcup_ai_predictions")
        .select("was_correct, confidence_level")
        .not("was_correct", "is", null);

      if (error) throw error;

      const total = data.length;
      const correct = data.filter((p) => p.was_correct).length;
      const accuracy = total > 0 ? (correct / total) * 100 : 0;

      const byConfidence = {
        very_high: data.filter((p) => p.confidence_level === "very_high"),
        high: data.filter((p) => p.confidence_level === "high"),
        medium: data.filter((p) => p.confidence_level === "medium"),
        low: data.filter((p) => p.confidence_level === "low"),
      };

      const accuracyByConfidence = Object.fromEntries(
        Object.entries(byConfidence).map(([level, preds]) => [
          level,
          preds.length > 0
            ? (preds.filter((p) => p.was_correct).length / preds.length) * 100
            : 0,
        ])
      );

      return {
        total,
        correct,
        accuracy,
        accuracyByConfidence,
      };
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};
