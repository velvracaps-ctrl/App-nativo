import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { requireAdminOrService } from "../_shared/internal-auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Match {
  id: string;
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
}

interface CommunityPost {
  id: string;
  match_id: string;
  prediction: string;
  user_id: string;
}

// Analyze prediction text and determine if it matches the result
function validatePrediction(prediction: string, match: Match): boolean {
  const predLower = prediction.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const homeScore = match.home_score ?? 0;
  const awayScore = match.away_score ?? 0;
  const totalGoals = homeScore + awayScore;

  console.log(`[VALIDATE] Prediction: "${prediction}", Score: ${homeScore}-${awayScore}`);

  // Result predictions
  const homeWinKeywords = ['casa vence', 'casa ganha', 'vitoria casa', 'vitoria da casa', 'home win', '1x0', '2x0', '2x1', '3x0', '3x1', '3x2'];
  const awayWinKeywords = ['visitante vence', 'visitante ganha', 'fora vence', 'fora ganha', 'vitoria visitante', 'vitoria fora', 'away win', '0x1', '0x2', '1x2', '0x3', '1x3', '2x3'];
  const drawKeywords = ['empate', 'empata', 'draw', '0x0', '1x1', '2x2', '3x3'];

  // Check result type predictions
  if (homeWinKeywords.some(kw => predLower.includes(kw))) {
    const isCorrect = homeScore > awayScore;
    console.log(`[VALIDATE] Home win prediction: ${isCorrect}`);
    return isCorrect;
  }

  if (awayWinKeywords.some(kw => predLower.includes(kw))) {
    const isCorrect = awayScore > homeScore;
    console.log(`[VALIDATE] Away win prediction: ${isCorrect}`);
    return isCorrect;
  }

  if (drawKeywords.some(kw => predLower.includes(kw))) {
    const isCorrect = homeScore === awayScore;
    console.log(`[VALIDATE] Draw prediction: ${isCorrect}`);
    return isCorrect;
  }

  // Over/Under goals predictions
  const overMatch = predLower.match(/over\s*(\d+(?:[.,]\d+)?)/);
  if (overMatch) {
    const threshold = parseFloat(overMatch[1].replace(',', '.'));
    const isCorrect = totalGoals > threshold;
    console.log(`[VALIDATE] Over ${threshold} prediction: ${isCorrect} (total: ${totalGoals})`);
    return isCorrect;
  }

  const underMatch = predLower.match(/under\s*(\d+(?:[.,]\d+)?)/);
  if (underMatch) {
    const threshold = parseFloat(underMatch[1].replace(',', '.'));
    const isCorrect = totalGoals < threshold;
    console.log(`[VALIDATE] Under ${threshold} prediction: ${isCorrect} (total: ${totalGoals})`);
    return isCorrect;
  }

  // Both teams to score (BTTS)
  if (predLower.includes('ambas marcam') || predLower.includes('btts') || predLower.includes('both teams')) {
    const isCorrect = homeScore > 0 && awayScore > 0;
    console.log(`[VALIDATE] BTTS prediction: ${isCorrect}`);
    return isCorrect;
  }

  // Clean sheet predictions
  if (predLower.includes('clean sheet') || predLower.includes('sem sofrer')) {
    const isCorrect = homeScore === 0 || awayScore === 0;
    console.log(`[VALIDATE] Clean sheet prediction: ${isCorrect}`);
    return isCorrect;
  }

  // Team name in prediction (home team wins)
  const homeTeamLower = match.home_team.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const awayTeamLower = match.away_team.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (predLower.includes(homeTeamLower) && (predLower.includes('vence') || predLower.includes('ganha') || predLower.includes('vitoria'))) {
    const isCorrect = homeScore > awayScore;
    console.log(`[VALIDATE] ${match.home_team} wins prediction: ${isCorrect}`);
    return isCorrect;
  }

  if (predLower.includes(awayTeamLower) && (predLower.includes('vence') || predLower.includes('ganha') || predLower.includes('vitoria'))) {
    const isCorrect = awayScore > homeScore;
    console.log(`[VALIDATE] ${match.away_team} wins prediction: ${isCorrect}`);
    return isCorrect;
  }

  // Could not determine prediction type - mark as incorrect by default
  console.log(`[VALIDATE] Could not parse prediction, marking as incorrect`);
  return false;
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const authError = await requireAdminOrService(req);
  if (authError) return authError;

  try {
    console.log('[VALIDATE-POSTS] Starting validation process...');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get finished matches from the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: finishedMatches, error: matchesError } = await supabase
      .from('matches')
      .select('id, home_team, away_team, home_score, away_score, status')
      .eq('status', 'finished')
      .gte('match_date', sevenDaysAgo.toISOString())
      .not('home_score', 'is', null)
      .not('away_score', 'is', null);

    if (matchesError) {
      console.error('[VALIDATE-POSTS] Error fetching matches:', matchesError);
      throw matchesError;
    }

    console.log(`[VALIDATE-POSTS] Found ${finishedMatches?.length || 0} finished matches`);

    if (!finishedMatches?.length) {
      return new Response(
        JSON.stringify({ success: true, message: 'No finished matches to validate', validated: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const matchIds = finishedMatches.map(m => m.id);

    // Get pending community posts for these matches
    const { data: pendingPosts, error: postsError } = await supabase
      .from('community_posts')
      .select('id, match_id, prediction, user_id')
      .in('match_id', matchIds)
      .eq('validation_status', 'pending');

    if (postsError) {
      console.error('[VALIDATE-POSTS] Error fetching posts:', postsError);
      throw postsError;
    }

    console.log(`[VALIDATE-POSTS] Found ${pendingPosts?.length || 0} pending posts to validate`);

    if (!pendingPosts?.length) {
      return new Response(
        JSON.stringify({ success: true, message: 'No pending posts to validate', validated: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create match lookup
    const matchMap = new Map<string, Match>();
    finishedMatches.forEach(m => matchMap.set(m.id, m));

    let validatedCount = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    const errors: string[] = [];

    // Validate each post
    for (const post of pendingPosts) {
      try {
        if (!post?.match_id || !post?.prediction) {
          errors.push(`post ${post?.id}: dados incompletos`);
          continue;
        }
        const match = matchMap.get(post.match_id);
        if (!match) continue;

        const isCorrect = validatePrediction(post.prediction, match);
        const validationStatus = isCorrect ? 'correct' : 'incorrect';

        const { error: updateError } = await supabase
          .from('community_posts')
          .update({
            validation_status: validationStatus,
            validated_at: new Date().toISOString()
          })
          .eq('id', post.id);

        if (updateError) {
          console.error(`[VALIDATE-POSTS] Error updating post ${post.id}:`, updateError);
          errors.push(`post ${post.id}: ${updateError.message}`);
          continue;
        }

        validatedCount++;
        if (isCorrect) correctCount++; else incorrectCount++;
      } catch (postErr) {
        const msg = postErr instanceof Error ? postErr.message : String(postErr);
        console.error(`[VALIDATE-POSTS] Exception post ${post?.id}:`, msg);
        errors.push(`post ${post?.id}: ${msg}`);
      }
    }

    console.log(`[VALIDATE-POSTS] Validation complete. Total: ${validatedCount}, Correct: ${correctCount}, Incorrect: ${incorrectCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Validated ${validatedCount} posts`,
        validated: validatedCount,
        correct: correctCount,
        incorrect: incorrectCount,
        errors: errors.length > 0 ? errors.slice(0, 20) : undefined
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[VALIDATE-POSTS] Error:', errorMessage);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      // Retorna 200 com erro no payload para não quebrar o master-sync.
      // O master-sync trata um JSON com success=false como falha do step,
      // mas evita o ruído de HTTP 500 e permite continuar a orquestração.
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
