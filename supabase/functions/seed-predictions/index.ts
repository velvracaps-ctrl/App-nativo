import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Buscar todas as partidas sem predições
    const { data: matches, error: matchesError } = await supabaseClient
      .from('matches')
      .select('id, home_team, away_team, league');

    if (matchesError) throw matchesError;

    let totalGenerated = 0;

    for (const match of matches || []) {
      // Verificar se já tem predições
      const { data: existing } = await supabaseClient
        .from('predictions')
        .select('id')
        .eq('match_id', match.id)
        .limit(1);

      if (existing && existing.length > 0) continue;

      // Gerar predições usando a função generate-predictions
      const { error: genError } = await supabaseClient.functions.invoke('generate-predictions', {
        body: { 
          matchId: match.id,
          matchData: {
            homeTeam: match.home_team,
            awayTeam: match.away_team,
            league: match.league,
            matchDate: new Date().toISOString()
          }
        }
      });

      if (!genError) {
        totalGenerated++;
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Geradas predições para ${totalGenerated} partidas` 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
