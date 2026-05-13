import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CRITICAL_THRESHOLD = 90;

interface ResourceMetrics {
  dbConnections: { current: number; max: number };
  realtimeConnections: { current: number; max: number };
  storage: { current: number; max: number };
  aiCredits: { used: number; limit: number; remaining: number };
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('[monitor-resources] Starting resource check...');

    // Get current date for daily metrics
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fetch metrics in parallel
    const [
      profilesResult,
      virtualBetsResult,
      predictionsResult,
      aiAssistantLogsResult,
      storageResult,
    ] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('virtual_bets').select('id', { count: 'exact', head: true }).gte('created_at', today.toISOString()),
      supabase.from('predictions').select('id', { count: 'exact', head: true }).gte('created_at', today.toISOString()),
      // Count AI assistant calls today (estimate from predictions + any AI features)
      supabase.from('predictions').select('id', { count: 'exact', head: true })
        .gte('created_at', today.toISOString())
        .not('justification', 'is', null),
      supabase.storage.from('avatars').list('', { limit: 1000 }),
    ]);

    // Calculate storage usage
    const storageFiles = storageResult.data || [];
    const storageUsedMB = storageFiles.reduce((acc, file) => {
      const metadata = file.metadata as { size?: number } | undefined;
      return acc + (metadata?.size || 0);
    }, 0) / (1024 * 1024);

    // Estimate DB connections based on active users
    const estimatedDbConnections = Math.min(
      Math.floor((profilesResult.count || 0) * 0.05) + 5,
      200
    );

    // Estimate realtime connections (active users)
    const estimatedRealtimeConnections = Math.min(
      Math.floor((virtualBetsResult.count || 0) * 0.1) + 2,
      500
    );

    // AI Credits estimation (based on Lovable AI usage)
    // Lovable AI has generous limits, but we track for visibility
    const aiCallsToday = (aiAssistantLogsResult.count || 0) + (predictionsResult.count || 0);
    const dailyAILimit = 10000; // Generous daily limit estimate

    const metrics: ResourceMetrics = {
      dbConnections: { current: estimatedDbConnections, max: 200 },
      realtimeConnections: { current: estimatedRealtimeConnections, max: 500 },
      storage: { current: Math.round(storageUsedMB * 100) / 100, max: 1024 },
      aiCredits: { 
        used: aiCallsToday, 
        limit: dailyAILimit, 
        remaining: dailyAILimit - aiCallsToday 
      },
    };

    console.log('[monitor-resources] Metrics:', JSON.stringify(metrics));

    // Check for critical thresholds and send notifications to admins
    const criticalAlerts: string[] = [];

    const checkResource = (name: string, current: number, max: number) => {
      const percentage = (current / max) * 100;
      if (percentage >= CRITICAL_THRESHOLD) {
        criticalAlerts.push(`${name}: ${Math.round(percentage)}% (${current}/${max})`);
      }
    };

    checkResource('Conexões DB', metrics.dbConnections.current, metrics.dbConnections.max);
    checkResource('Conexões Realtime', metrics.realtimeConnections.current, metrics.realtimeConnections.max);
    checkResource('Armazenamento', metrics.storage.current, metrics.storage.max);
    checkResource('Créditos IA', metrics.aiCredits.used, metrics.aiCredits.limit);

    // If there are critical alerts, notify all admins
    if (criticalAlerts.length > 0) {
      console.log('[monitor-resources] CRITICAL ALERTS:', criticalAlerts);

      // Get all admin user IDs
      const { data: adminRoles, error: adminError } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'admin');

      if (adminError) {
        console.error('[monitor-resources] Error fetching admins:', adminError);
      } else if (adminRoles && adminRoles.length > 0) {
        const alertMessage = criticalAlerts.join('\n• ');
        
        // Insert notification for each admin
        const notifications = adminRoles.map(admin => ({
          user_id: admin.user_id,
          title: '🚨 Alerta Crítico de Recursos',
          message: `Recursos em nível crítico (>90%):\n• ${alertMessage}`,
          type: 'system_alert',
          is_read: false,
        }));

        const { error: notifyError } = await supabase
          .from('user_notifications')
          .insert(notifications);

        if (notifyError) {
          console.error('[monitor-resources] Error sending notifications:', notifyError);
        } else {
          console.log(`[monitor-resources] Sent ${notifications.length} admin notifications`);
        }
      }
    }

    return new Response(JSON.stringify({
      success: true,
      metrics,
      criticalAlerts,
      timestamp: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[monitor-resources] Error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: errorMessage 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
