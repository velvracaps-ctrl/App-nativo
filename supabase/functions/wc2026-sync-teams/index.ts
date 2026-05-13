import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/**
 * wc2026-sync-teams
 * Sincroniza informações e símbolos (logos oficiais) das 48 seleções da Copa 2026
 * a partir da API-Football. Atualiza:
 *   - logo_url        → escudo/símbolo oficial
 *   - api_team_id     → id da seleção na API
 *   - country_en      → nome em inglês (chave de busca)
 *   - founded         → ano de fundação
 *   - continent       → continente
 * Estratégia: por código FIFA → nome inglês → /teams?name=<en>&country=<en>
 * com fallback /teams?search=<en>. Filtra national=true.
 */

type MapEntry = { en: string; country: string; continent: string };

const TEAM_MAP: Record<string, MapEntry> = {
  // CONCACAF
  USA: { en: "USA", country: "USA", continent: "North America" },
  MEX: { en: "Mexico", country: "Mexico", continent: "North America" },
  CAN: { en: "Canada", country: "Canada", continent: "North America" },
  CRC: { en: "Costa Rica", country: "Costa-Rica", continent: "North America" },
  HON: { en: "Honduras", country: "Honduras", continent: "North America" },
  JAM: { en: "Jamaica", country: "Jamaica", continent: "North America" },
  PAN: { en: "Panama", country: "Panama", continent: "North America" },
  // CONMEBOL
  BRA: { en: "Brazil", country: "Brazil", continent: "South America" },
  ARG: { en: "Argentina", country: "Argentina", continent: "South America" },
  URU: { en: "Uruguay", country: "Uruguay", continent: "South America" },
  COL: { en: "Colombia", country: "Colombia", continent: "South America" },
  CHI: { en: "Chile", country: "Chile", continent: "South America" },
  PER: { en: "Peru", country: "Peru", continent: "South America" },
  PAR: { en: "Paraguay", country: "Paraguay", continent: "South America" },
  ECU: { en: "Ecuador", country: "Ecuador", continent: "South America" },
  VEN: { en: "Venezuela", country: "Venezuela", continent: "South America" },
  // UEFA
  FRA: { en: "France", country: "France", continent: "Europe" },
  GER: { en: "Germany", country: "Germany", continent: "Europe" },
  ESP: { en: "Spain", country: "Spain", continent: "Europe" },
  ENG: { en: "England", country: "England", continent: "Europe" },
  ITA: { en: "Italy", country: "Italy", continent: "Europe" },
  POR: { en: "Portugal", country: "Portugal", continent: "Europe" },
  NED: { en: "Netherlands", country: "Netherlands", continent: "Europe" },
  BEL: { en: "Belgium", country: "Belgium", continent: "Europe" },
  SUI: { en: "Switzerland", country: "Switzerland", continent: "Europe" },
  AUT: { en: "Austria", country: "Austria", continent: "Europe" },
  POL: { en: "Poland", country: "Poland", continent: "Europe" },
  CRO: { en: "Croatia", country: "Croatia", continent: "Europe" },
  DEN: { en: "Denmark", country: "Denmark", continent: "Europe" },
  SCO: { en: "Scotland", country: "Scotland", continent: "Europe" },
  SRB: { en: "Serbia", country: "Serbia", continent: "Europe" },
  UKR: { en: "Ukraine", country: "Ukraine", continent: "Europe" },
  // CAF
  MAR: { en: "Morocco", country: "Morocco", continent: "Africa" },
  SEN: { en: "Senegal", country: "Senegal", continent: "Africa" },
  NGA: { en: "Nigeria", country: "Nigeria", continent: "Africa" },
  EGY: { en: "Egypt", country: "Egypt", continent: "Africa" },
  GHA: { en: "Ghana", country: "Ghana", continent: "Africa" },
  CMR: { en: "Cameroon", country: "Cameroon", continent: "Africa" },
  CIV: { en: "Ivory Coast", country: "Ivory-Coast", continent: "Africa" },
  TUN: { en: "Tunisia", country: "Tunisia", continent: "Africa" },
  // AFC
  JPN: { en: "Japan", country: "Japan", continent: "Asia" },
  KOR: { en: "South Korea", country: "South-Korea", continent: "Asia" },
  AUS: { en: "Australia", country: "Australia", continent: "Asia" },
  IRN: { en: "Iran", country: "Iran", continent: "Asia" },
  KSA: { en: "Saudi Arabia", country: "Saudi-Arabia", continent: "Asia" },
  QAT: { en: "Qatar", country: "Qatar", continent: "Asia" },
  UAE: { en: "United Arab Emirates", country: "United-Arab-Emirates", continent: "Asia" },
  // OFC
  NZL: { en: "New Zealand", country: "New-Zealand", continent: "Oceania" },
};

const fetchWithTimeout = async (url: string, options: RequestInit, ms = 8000) => {
  const c = new AbortController();
  const id = setTimeout(() => c.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: c.signal });
  } finally {
    clearTimeout(id);
  }
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("API_FOOTBALL_KEY");
    if (!apiKey) throw new Error("API_FOOTBALL_KEY não configurada");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } },
    );

    const { data: teams, error } = await supabase
      .from("worldcup_teams")
      .select("id, code, name, logo_url, api_team_id");
    if (error) throw error;
    if (!teams) throw new Error("nenhuma seleção em worldcup_teams");

    const body = await req.json().catch(() => ({}));
    const force: boolean = Boolean(body?.force);
    const onlyCode: string | null = body?.code ?? null;

    const headers = { "x-apisports-key": apiKey };
    const BASE = "https://v3.football.api-sports.io";

    const results: any[] = [];
    for (const team of teams) {
      if (onlyCode && team.code !== onlyCode) continue;
      if (!force && team.logo_url && team.api_team_id) {
        results.push({ code: team.code, skipped: true });
        continue;
      }

      const map = TEAM_MAP[team.code];
      if (!map) {
        results.push({ code: team.code, error: "sem mapeamento PT→EN" });
        continue;
      }

      try {
        // 1) try by country (returns national + clubs); pick national:true
        let resp = await fetchWithTimeout(
          `${BASE}/teams?country=${encodeURIComponent(map.country)}`,
          { headers },
          10000,
        );
        let json = await resp.json();
        const isMensNational = (t: any) =>
          t?.national === true && !/\bW$/i.test(String(t?.name ?? "")) && !/women/i.test(String(t?.name ?? ""));
        let candidates: any[] = (json?.response ?? []).map((r: any) => r.team);
        let pick = candidates.find(isMensNational);

        // 2) fallback by name
        if (!pick) {
          resp = await fetchWithTimeout(
            `${BASE}/teams?name=${encodeURIComponent(map.en)}`,
            { headers },
            10000,
          );
          json = await resp.json();
          candidates = (json?.response ?? []).map((r: any) => r.team);
          pick = candidates.find(isMensNational) ?? candidates.find((t: any) => t?.national === true) ?? candidates[0];
        }

        if (!pick) {
          results.push({ code: team.code, error: "não encontrado" });
          continue;
        }

        const update = {
          logo_url: pick.logo ?? null,
          api_team_id: pick.id ?? null,
          country_en: map.en,
          founded: pick.founded ?? null,
          continent: map.continent,
          updated_at: new Date().toISOString(),
        };
        const { error: upErr } = await supabase
          .from("worldcup_teams")
          .update(update)
          .eq("id", team.id);
        if (upErr) throw upErr;

        results.push({
          code: team.code,
          name: pick.name,
          api_team_id: pick.id,
          logo: pick.logo,
        });
      } catch (e) {
        results.push({
          code: team.code,
          error: e instanceof Error ? e.message : String(e),
        });
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        total: results.length,
        updated: results.filter((r) => r.api_team_id).length,
        skipped: results.filter((r) => r.skipped).length,
        errors: results.filter((r) => r.error).length,
        results,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ ok: false, error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
