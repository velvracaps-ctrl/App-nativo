import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Country {
  id: string;
  name: string;
  code: string;
  flag_emoji: string;
  continent: string;
}

export interface League {
  id: string;
  name: string;
  country_id: string;
  logo_url: string | null;
  tier: number;
  is_popular: boolean;
  country?: Country;
}

export const useCountries = () => {
  return useQuery({
    queryKey: ["countries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("countries")
        .select("*")
        .order("name");

      if (error) throw error;
      return data as Country[];
    },
  });
};

export const useLeagues = (countryId?: string) => {
  return useQuery({
    queryKey: ["leagues", countryId],
    queryFn: async () => {
      let query = supabase
        .from("leagues")
        .select(`
          *,
          country:countries(*)
        `)
        .order("tier")
        .order("name");

      if (countryId) {
        query = query.eq("country_id", countryId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as League[];
    },
  });
};

export const usePopularLeagues = () => {
  return useQuery({
    queryKey: ["popular-leagues"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leagues")
        .select(`
          *,
          country:countries(*)
        `)
        .eq("is_popular", true)
        .order("name");

      if (error) throw error;
      return data as League[];
    },
  });
};

export const useLeaguesByContinent = () => {
  return useQuery({
    queryKey: ["leagues-by-continent"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("countries")
        .select(`
          id,
          name,
          code,
          flag_emoji,
          continent,
          leagues:leagues(*)
        `)
        .order("continent")
        .order("name");

      if (error) throw error;
      
      // Group by continent
      const grouped = data.reduce((acc: any, country: any) => {
        if (!acc[country.continent]) {
          acc[country.continent] = [];
        }
        acc[country.continent].push(country);
        return acc;
      }, {});

      return grouped;
    },
  });
};
