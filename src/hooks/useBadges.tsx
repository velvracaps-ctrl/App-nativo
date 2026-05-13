import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement_type: string;
  requirement_value: number;
}

export interface UserBadge extends Badge {
  earned_at: string;
}

export const useBadges = () => {
  const { user } = useAuth();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        // Fetch all available badges
        const { data: allBadges, error: badgesError } = await supabase
          .from("badges")
          .select("*")
          .order("requirement_value");

        if (badgesError) throw badgesError;
        setBadges(allBadges || []);

        // Fetch user badges if logged in
        if (user) {
          const { data: earnedBadges, error: userBadgesError } = await supabase
            .from("user_badges")
            .select(`
              earned_at,
              badges:badge_id (*)
            `)
            .eq("user_id", user.id);

          if (userBadgesError) throw userBadgesError;

          const formattedUserBadges = earnedBadges?.map(ub => ({
            ...((ub.badges as any) || {}),
            earned_at: ub.earned_at
          })) || [];

          setUserBadges(formattedUserBadges);
        }
      } catch (error) {
        console.error("Error fetching badges:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBadges();
  }, [user]);

  const checkAndAwardBadge = async (requirementType: string, currentValue: number) => {
    if (!user) return;

    const eligibleBadges = badges.filter(
      b => b.requirement_type === requirementType && 
           b.requirement_value <= currentValue &&
           !userBadges.some(ub => ub.id === b.id)
    );

    for (const badge of eligibleBadges) {
      try {
        await supabase.from("user_badges").insert({
          user_id: user.id,
          badge_id: badge.id,
        });
      } catch (error) {
        console.error("Error awarding badge:", error);
      }
    }
  };

  return {
    badges,
    userBadges,
    loading,
    checkAndAwardBadge,
    hasBadge: (badgeId: string) => userBadges.some(b => b.id === badgeId),
  };
};
