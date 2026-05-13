import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Cache em memória (process lifetime)
const geoCache = new Map<string, { lat: number; lon: number } | null>();
const fixtureMetaCache = new Map<number, { venue: string; city: string } | null>();

// Cliente injetado pelo handler para acessar o cache persistente
let dbClient: any = null;
// TTL para negativos "definitivos" (API respondeu OK mas não achou o lugar)
const NEGATIVE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
// Backoff exponencial para falhas transitórias (rede / 5xx / timeout):
// 1m, 5m, 30m, 2h, 12h, 24h (cap)
const BACKOFF_STEPS_MS = [
  60 * 1000,
  5 * 60 * 1000,
  30 * 60 * 1000,
  2 * 60 * 60 * 1000,
  12 * 60 * 60 * 1000,
  24 * 60 * 60 * 1000,
];
function nextRetryDelay(attempts: number): number {
  const idx = Math.min(Math.max(attempts - 1, 0), BACKOFF_STEPS_MS.length - 1);
  return BACKOFF_STEPS_MS[idx];
}

async function fetchFixtureVenue(apiKey: string, fixtureId: number): Promise<{ venue: string; city: string } | null> {
  if (fixtureMetaCache.has(fixtureId)) return fixtureMetaCache.get(fixtureId)!;
  try {
    const res = await fetch(`https://v3.football.api-sports.io/fixtures?id=${fixtureId}`, {
      headers: { 'x-apisports-key': apiKey },
    });
    if (!res.ok) {
      console.error(`[WEATHER] fixture meta ${fixtureId} status=${res.status}`);
      fixtureMetaCache.set(fixtureId, null);
      return null;
    }
    const json = await res.json();
    const v = json?.response?.[0]?.fixture?.venue;
    const result = v ? { venue: v.name || '', city: v.city || '' } : null;
    console.log(`[WEATHER] fixture ${fixtureId} -> venue=${v?.name || '-'} city=${v?.city || '-'}`);
    fixtureMetaCache.set(fixtureId, result);
    return result;
  } catch (e) {
    console.error(`[WEATHER] fixture fetch error:`, e);
    fixtureMetaCache.set(fixtureId, null);
    return null;
  }
}

async function geocode(name: string): Promise<{ lat: number; lon: number } | null> {
  if (!name) return null;
  const key = name.toLowerCase().trim();
  if (geoCache.has(key)) return geoCache.get(key)!;

  // 1) Cache persistente (Postgres)
  let cachedAttempts = 0;
  if (dbClient) {
    try {
      const { data: cached } = await dbClient
        .from('geocoding_cache')
        .select('latitude, longitude, found, created_at, attempts, next_retry_at, last_error')
        .eq('query_key', key)
        .maybeSingle();
      if (cached) {
        if (cached.found && cached.latitude != null && cached.longitude != null) {
          const coords = { lat: cached.latitude, lon: cached.longitude };
          geoCache.set(key, coords);
          // touch last_used_at sem bloquear o pedido
          dbClient
            .from('geocoding_cache')
            .update({ last_used_at: new Date().toISOString() })
            .eq('query_key', key)
            .then(() => {}, () => {});
          return coords;
        }
        cachedAttempts = cached.attempts || 0;
        const isTransient = !!cached.next_retry_at;
        if (isTransient) {
          // Falha temporária: só recusar se ainda dentro da janela de backoff
          const retryAt = new Date(cached.next_retry_at).getTime();
          if (Date.now() < retryAt) {
            geoCache.set(key, null);
            return null;
          }
          // janela expirou → vai tentar de novo abaixo
        } else {
          // Negativo "definitivo": respeitar TTL longo
          const age = Date.now() - new Date(cached.created_at).getTime();
          if (age < NEGATIVE_TTL_MS) {
            geoCache.set(key, null);
            return null;
          }
        }
      }
    } catch (e) {
      console.error('[WEATHER] geocoding_cache read error:', e);
    }
  }

  try {
    // language=en é mais robusto para nomes de cidades/estádios internacionais
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) {
      geoCache.set(key, null);
      // 5xx/429 são transitórios; 4xx (exceto 404) também tratamos como transitório conservador
      const transient = res.status >= 500 || res.status === 429 || res.status === 408;
      await persistGeo(key, name, null, transient ? { transient: true, attempts: cachedAttempts + 1, error: `HTTP ${res.status}` } : { transient: false });
      return null;
    }
    const json = await res.json();
    const r = json?.results?.[0];
    if (!r) {
      geoCache.set(key, null);
      // API respondeu OK mas não achou — negativo definitivo
      await persistGeo(key, name, null, { transient: false });
      return null;
    }
    const coords = { lat: r.latitude, lon: r.longitude };
    geoCache.set(key, coords);
    await persistGeo(key, name, coords, { transient: false });
    return coords;
  } catch (e) {
    geoCache.set(key, null);
    // Exceção (rede/timeout) é sempre transitória
    await persistGeo(key, name, null, { transient: true, attempts: cachedAttempts + 1, error: e instanceof Error ? e.message : String(e) });
    return null;
  }
}

async function persistGeo(
  key: string,
  name: string,
  coords: { lat: number; lon: number } | null,
  opts: { transient: boolean; attempts?: number; error?: string } = { transient: false },
) {
  if (!dbClient) return;
  try {
    const payload: any = {
      query_key: key,
      query_name: name,
      latitude: coords?.lat ?? null,
      longitude: coords?.lon ?? null,
      found: !!coords,
      last_used_at: new Date().toISOString(),
    };
    if (coords) {
      // Sucesso: limpa estado de retry
      payload.attempts = 0;
      payload.next_retry_at = null;
      payload.last_error = null;
    } else if (opts.transient) {
      const attempts = opts.attempts ?? 1;
      payload.attempts = attempts;
      payload.next_retry_at = new Date(Date.now() + nextRetryDelay(attempts)).toISOString();
      payload.last_error = opts.error ?? null;
    } else {
      // Negativo definitivo
      payload.attempts = 0;
      payload.next_retry_at = null;
      payload.last_error = null;
    }
    await dbClient.from('geocoding_cache').upsert(payload, { onConflict: 'query_key' });
  } catch (e) {
    console.error('[WEATHER] geocoding_cache write error:', e);
  }
}

function mapWeatherCode(code: number): 'sunny' | 'cloudy' | 'rainy' | 'windy' {
  // WMO codes
  if ([0, 1].includes(code)) return 'sunny';
  if ([2, 3, 45, 48].includes(code)) return 'cloudy';
  if (code >= 51 && code <= 99) return 'rainy';
  return 'cloudy';
}

async function fetchForecast(lat: number, lon: number, isoDate: string) {
  try {
    const date = isoDate.slice(0, 10);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&start_date=${date}&end_date=${date}&timezone=UTC`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const times: string[] = json?.hourly?.time || [];
    if (!times.length) return null;
    // pick hour closest to match
    const target = new Date(isoDate).getTime();
    let bestIdx = 0;
    let bestDiff = Infinity;
    times.forEach((t, i) => {
      const diff = Math.abs(new Date(t + 'Z').getTime() - target);
      if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
    });
    return {
      temperature: Math.round(json.hourly.temperature_2m?.[bestIdx] ?? 20),
      humidity: Math.round(json.hourly.relative_humidity_2m?.[bestIdx] ?? 60),
      windSpeed: Math.round(json.hourly.wind_speed_10m?.[bestIdx] ?? 10),
      condition: mapWeatherCode(json.hourly.weather_code?.[bestIdx] ?? 1),
    };
  } catch {
    return null;
  }
}

function impactFor(c: { temperature: number; humidity: number; windSpeed: number; condition: string }) {
  let impact = '';
  let recommendation = '';
  let impactLevel: 'positive' | 'negative' | 'neutral' = 'neutral';
  if (c.condition === 'rainy' || c.humidity > 80) {
    impact = 'Campo pesado pode reduzir número de gols';
    recommendation = 'Considere Under 2.5 gols';
    impactLevel = 'negative';
  } else if (c.windSpeed > 25) {
    impact = 'Vento forte afeta jogadas aéreas e chutes longos';
    recommendation = 'Evite mercados de escanteios';
    impactLevel = 'negative';
  } else if (c.temperature > 30) {
    impact = 'Calor intenso pode causar fadiga no 2º tempo';
    recommendation = 'Considere gols no 2º tempo';
    impactLevel = 'neutral';
  } else if (c.condition === 'sunny' && c.temperature >= 15 && c.temperature <= 26) {
    impact = 'Condições ideais para futebol';
    recommendation = 'Condições favorecem jogo técnico';
    impactLevel = 'positive';
  } else {
    impact = 'Clima neutro, sem impacto significativo';
    recommendation = 'Foque em estatísticas e forma';
    impactLevel = 'neutral';
  }
  return { impact, recommendation, impactLevel };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const apiKey = Deno.env.get("API_FOOTBALL_KEY") || '';
    console.log(`[WEATHER] apiKey present=${!!apiKey} len=${apiKey.length}`);
    const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
    dbClient = supabase;

    let body: any = {};
    try { body = await req.json(); } catch { /* empty */ }
    const limit: number = Math.min(Math.max(body.limit ?? 10, 1), 20);
    // Pool generoso para janelas horárias dominadas por ligas sem venue (U19 etc.)
    const poolSize = Math.min(Math.max(limit * 5, 25), 40);

    const { data: matches, error } = await supabase
      .from('matches')
      .select('id, fixture_id, home_team, away_team, venue, match_date, league')
      .gte('match_date', new Date().toISOString())
      .order('match_date', { ascending: true })
      .limit(poolSize);
    if (error) throw error;

    const out: any[] = [];
    for (const m of matches || []) {
      // Early-exit quando já temos `limit` previsões reais
      if (out.filter((o) => !o.unavailable).length >= limit) break;
      // Enriquecer venue+cidade via API-Football quando faltando
      let venueName: string = m.venue || '';
      let city = '';
      if ((!venueName || venueName.trim() === '') && m.fixture_id && apiKey) {
        const meta = await fetchFixtureVenue(apiKey, m.fixture_id);
        if (meta) {
          venueName = meta.venue;
          city = meta.city;
          // Persiste para evitar refetch
          if (venueName) {
            await supabase.from('matches').update({ venue: venueName }).eq('id', m.id);
          }
        }
      }
      // Geocoder: prioriza cidade (mais confiável) > venue > league
      const queries = [city, venueName, m.league].filter(q => q && String(q).trim().length > 2);
      let coords: { lat: number; lon: number } | null = null;
      for (const q of queries) {
        coords = await geocode(q as string);
        if (coords) break;
      }
      let weather: any = null;
      if (coords) {
        weather = await fetchForecast(coords.lat, coords.lon, m.match_date);
      }
      const unavailable = !weather;
      if (unavailable) {
        // marcador de indisponibilidade — front decide como exibir
        weather = { temperature: null, humidity: null, windSpeed: null, condition: 'unknown' as const };
      }
      const metaImpact = unavailable
        ? { impact: 'Previsão indisponível para este local', recommendation: 'Foque em estatísticas e forma', impactLevel: 'neutral' as const }
        : impactFor(weather);
      out.push({
        matchId: m.id,
        homeTeam: m.home_team,
        awayTeam: m.away_team,
        venue: venueName || 'Estádio',
        city: city || null,
        unavailable,
        ...weather,
        ...metaImpact,
      });
    }

    // Reais primeiro, indisponíveis depois
    out.sort((a, b) => Number(!!a.unavailable) - Number(!!b.unavailable));
    const trimmed = out.slice(0, limit);

    return new Response(JSON.stringify({ success: true, data: trimmed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[WEATHER] Fatal:', msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});