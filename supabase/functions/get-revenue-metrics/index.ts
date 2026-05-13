import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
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

    // Verify admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseClient.auth.getUser(token);
    if (!userData.user) throw new Error("Not authenticated");

    // Check admin role
    const { data: roles } = await supabaseClient
      .from('user_roles')
      .select('role')
      .eq('user_id', userData.user.id);
    
    const isAdmin = roles?.some((r: { role: string }) => r.role === 'admin');
    if (!isAdmin) throw new Error("Not authorized");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not set");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Get active subscriptions
    const activeSubscriptions = await stripe.subscriptions.list({
      status: 'active',
      limit: 100,
    });

    // Get canceled subscriptions (last 30 days for churn)
    const thirtyDaysAgo = Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60);
    const canceledSubscriptions = await stripe.subscriptions.list({
      status: 'canceled',
      limit: 100,
    });
    const recentCanceled = canceledSubscriptions.data.filter(
      (s: Stripe.Subscription) => s.canceled_at && s.canceled_at > thirtyDaysAgo
    );

    // Get charges for last 6 months for historical data
    const sixMonthsAgo = Math.floor(Date.now() / 1000) - (180 * 24 * 60 * 60);
    const allCharges = await stripe.charges.list({
      created: { gte: sixMonthsAgo },
      limit: 100,
    });

    // Calculate metrics — product IDs sincronizados com SUBSCRIPTION_TIERS
    const premiumProductIds = [
      'prod_UUxedrUTebXD9k', // Premium mensal
      'prod_UUxfgM2qmSRIzJ', // Premium anual
    ];
    const eliteProductIds = [
      'prod_UUxfph6eFR9nBk', // Elite
    ];

    let premiumCount = 0;
    let eliteCount = 0;
    let monthlyRevenue = 0;

    activeSubscriptions.data.forEach((sub: Stripe.Subscription) => {
      const productId = sub.items.data[0]?.price?.product as string | undefined;
      if (productId && premiumProductIds.includes(productId)) premiumCount++;
      else if (productId && eliteProductIds.includes(productId)) eliteCount++;
      
      // Add to MRR
      const amount = sub.items.data[0]?.price?.unit_amount || 0;
      monthlyRevenue += amount / 100;
    });

    // Churn rate = canceled / (active + canceled) * 100
    const totalSubscribers = activeSubscriptions.data.length + recentCanceled.length;
    const churnRate = totalSubscribers > 0 
      ? (recentCanceled.length / totalSubscribers * 100).toFixed(1)
      : '0';

    // Group charges by month for historical data
    const monthlyHistory: Record<string, { revenue: number; transactions: number }> = {};
    
    allCharges.data
      .filter((c: Stripe.Charge) => c.paid && c.status === 'succeeded')
      .forEach((c: Stripe.Charge) => {
        const date = new Date(c.created * 1000);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyHistory[monthKey]) {
          monthlyHistory[monthKey] = { revenue: 0, transactions: 0 };
        }
        monthlyHistory[monthKey].revenue += c.amount / 100;
        monthlyHistory[monthKey].transactions += 1;
      });

    // Convert to sorted array (last 6 months)
    const monthLabels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const sortedMonths = Object.keys(monthlyHistory).sort();
    const last6Months = sortedMonths.slice(-6);
    
    const monthlyData = last6Months.map(monthKey => {
      const [year, month] = monthKey.split('-');
      const monthIndex = parseInt(month) - 1;
      return {
        month: monthKey,
        monthLabel: monthLabels[monthIndex],
        revenue: Math.round(monthlyHistory[monthKey].revenue),
        transactions: monthlyHistory[monthKey].transactions,
      };
    });

    // Get subscriber count history from subscriptions created dates
    const subscriberHistory: Record<string, number> = {};
    const allSubs = [...activeSubscriptions.data, ...canceledSubscriptions.data];
    
    // Count active subscribers at the end of each month
    last6Months.forEach(monthKey => {
      const [year, month] = monthKey.split('-');
      const endOfMonth = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      const endTimestamp = Math.floor(endOfMonth.getTime() / 1000);
      
      let count = 0;
      allSubs.forEach((sub: Stripe.Subscription) => {
        const createdAt = sub.created;
        const canceledAt = sub.canceled_at;
        
        // Was active at end of this month?
        if (createdAt <= endTimestamp) {
          if (!canceledAt || canceledAt > endTimestamp) {
            count++;
          }
        }
      });
      subscriberHistory[monthKey] = count;
    });

    // Merge subscriber data into monthlyData
    const monthlyDataWithSubs = monthlyData.map(m => ({
      ...m,
      subscribers: subscriberHistory[m.month] || 0,
    }));

    // Recent payments
    const recentPayments = allCharges.data
      .filter((c: Stripe.Charge) => c.paid && c.status === 'succeeded')
      .slice(0, 20)
      .map((c: Stripe.Charge) => ({
        id: c.id,
        amount: c.amount / 100,
        currency: c.currency.toUpperCase(),
        email: c.billing_details?.email || c.receipt_email || 'N/A',
        date: new Date(c.created * 1000).toISOString(),
        status: c.status,
      }));

    // Revenue this month
    const totalRevenue = allCharges.data
      .filter((c: Stripe.Charge) => {
        if (!c.paid || c.status !== 'succeeded') return false;
        const chargeDate = new Date(c.created * 1000);
        const now = new Date();
        return chargeDate.getMonth() === now.getMonth() && 
               chargeDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum: number, c: Stripe.Charge) => sum + c.amount, 0) / 100;

    return new Response(JSON.stringify({
      subscribers: {
        total: activeSubscriptions.data.length,
        premium: premiumCount,
        elite: eliteCount,
      },
      churnRate: parseFloat(churnRate),
      canceledLast30Days: recentCanceled.length,
      monthlyRevenue,
      totalRevenueLast30Days: totalRevenue,
      recentPayments,
      monthlyHistory: monthlyDataWithSubs,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Revenue metrics error:', message);
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
