// Renders a branded TipsterMax match card as PNG (1200x630) for Telegram sendPhoto.
// SVG-based via resvg-wasm, with Inter font embedded so text renders correctly.

import { initWasm, Resvg } from "https://esm.sh/@resvg/resvg-wasm@2.6.2";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const WASM_URL = "https://esm.sh/@resvg/resvg-wasm@2.6.2/index_bg.wasm";
// Display font: Space Grotesk (geometric, premium). Body: Inter. via jsDelivr fontsource (TTF).
// Each entry is a list of equivalent URLs; first successful wins. Multi-CDN = robust against 404s.
const FONT_SOURCES: string[][] = [
  // Inter — variable TTF (covers 100–900 via fvar)
  [
    "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf",
    "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf",
    "https://cdn.jsdelivr.net/npm/@fontsource/inter@5.0.16/files/inter-latin-700-normal.woff2",
  ],
  // Space Grotesk — display (geometric)
  [
    "https://cdn.jsdelivr.net/gh/floriankarsten/space-grotesk/fonts/otf/SpaceGrotesk-Bold.otf",
    "https://raw.githubusercontent.com/floriankarsten/space-grotesk/master/fonts/otf/SpaceGrotesk-Bold.otf",
  ],
  [
    "https://cdn.jsdelivr.net/gh/floriankarsten/space-grotesk/fonts/otf/SpaceGrotesk-Medium.otf",
    "https://raw.githubusercontent.com/floriankarsten/space-grotesk/master/fonts/otf/SpaceGrotesk-Medium.otf",
  ],
  // DejaVu — last-resort fallback for Latin glyph coverage
  [
    "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Bold.ttf",
  ],
  [
    "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf",
  ],
];

let wasmReady: Promise<void> | null = null;
async function ensureWasm() {
  if (!wasmReady) {
    wasmReady = (async () => {
      const res = await fetch(WASM_URL);
      const bytes = await res.arrayBuffer();
      await initWasm(bytes);
    })();
  }
  return wasmReady;
}

let fontBuffers: Uint8Array[] | null = null;
async function getFontBuffers(): Promise<Uint8Array[]> {
  if (fontBuffers && fontBuffers.length > 0) return fontBuffers;
  const buffers: Uint8Array[] = [];
  await Promise.all(
    FONT_SOURCES.map(async (urls) => {
      for (const u of urls) {
        try {
          const r = await fetch(u, { signal: AbortSignal.timeout(10000) });
          if (r.ok) {
            buffers.push(new Uint8Array(await r.arrayBuffer()));
            return; // success for this source
          }
          console.warn("[card-renderer] font HTTP error:", r.status, u);
        } catch (e) {
          console.warn("[card-renderer] font fetch failed:", u, e);
        }
      }
    }),
  );
  if (buffers.length === 0) {
    console.error("[card-renderer] CRITICAL: no fonts loaded; text will be invisible");
  } else {
    fontBuffers = buffers;
  }
  return buffers;
}

const logoCache = new Map<string, string>();
async function fetchLogoDataUri(url?: string | null): Promise<string | null> {
  if (!url) return null;
  if (logoCache.has(url)) return logoCache.get(url)!;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") ?? "image/png";
    const buf = new Uint8Array(await res.arrayBuffer());
    let bin = "";
    const CHUNK = 8192;
    for (let i = 0; i < buf.length; i += CHUNK) {
      bin += String.fromCharCode.apply(
        null,
        Array.from(buf.subarray(i, Math.min(i + CHUNK, buf.length))),
      );
    }
    const uri = `data:${ct};base64,${btoa(bin)}`;
    if (logoCache.size > 200) logoCache.delete(logoCache.keys().next().value);
    logoCache.set(url, uri);
    return uri;
  } catch {
    return null;
  }
}

export type CardKind = "daily" | "elite" | "live" | "result_green" | "result_red";

export interface CardPayload {
  kind: CardKind;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  homeLogo?: string | null;
  awayLogo?: string | null;
  leagueLogo?: string | null;
  market: string;
  probability: number; // 0..100
  odds?: number | null;
  ev?: number | null; // 0..1
  kickoffLabel?: string;
  homeScore?: number | null;
  awayScore?: number | null;
  elapsed?: number | string | null;
  score?: number | null;          // 0..100 AI Score
  light?: "green" | "yellow" | "red" | null;
  confidenceLabel?: string | null; // "ALTA" | "MÉDIA" | "BAIXA"
  aiScoreHome?: number | null;     // 0..100
  aiScoreAway?: number | null;     // 0..100
  momentum?: string | null;        // e.g. "Extremely Aggressive"
  insights?: string[] | null;      // up to 4 short bullets
}

function badgeFor(kind: CardKind) {
  switch (kind) {
    case "elite":         return { label: "ELITE VALUE", color: "#FBBF24" };
    case "live":          return { label: "● LIVE",      color: "#EF4444" };
    case "result_green":  return { label: "GREEN",       color: "#10B981" };
    case "result_red":    return { label: "RED",         color: "#EF4444" };
    case "daily":
    default:              return { label: "DAILY PICK",  color: "#10B981" };
  }
}

function lightColor(l?: "green" | "yellow" | "red" | null) {
  if (l === "green") return "#10B981";
  if (l === "yellow") return "#FBBF24";
  if (l === "red") return "#EF4444";
  return "#8B949E";
}
function lightLabel(l?: "green" | "yellow" | "red" | null) {
  if (l === "green") return "ALTA CONFIANÇA";
  if (l === "yellow") return "VALOR MODERADO";
  if (l === "red") return "RISCO ALTO";
  return "ANÁLISE";
}

function esc(s: string) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function truncate(s: string, n: number) {
  if (s.length <= n) return s;
  return s.slice(0, n - 1) + "…";
}

// ─── Auto-layout text helpers ───────────────────────────────
// Approximate text width (resvg has no measurement API).
// `factor` ≈ average glyph advance / font size for the family/weight.
function measureWidth(text: string, fontSize: number, factor = 0.56, letterSpacing = 0): number {
  return text.length * fontSize * factor + Math.max(0, text.length - 1) * letterSpacing;
}

// Shrink the font size until the text fits within maxWidth.
function fitFontSize(
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  factor = 0.56,
  letterSpacing = 0,
): number {
  let size = startSize;
  while (size > minSize && measureWidth(text, size, factor, letterSpacing) > maxWidth) {
    size -= 1;
  }
  return size;
}

// Wrap text into up to `maxLines` lines that fit within maxWidth at the given fontSize.
// Returns lines; the last line is ellipsized if it would still overflow.
function wrapLines(
  text: string,
  maxWidth: number,
  fontSize: number,
  maxLines = 2,
  factor = 0.56,
  letterSpacing = 0,
): string[] {
  const words = String(text).trim().split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    if (measureWidth(candidate, fontSize, factor, letterSpacing) <= maxWidth) {
      cur = candidate;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  // Ellipsize last line if it still overflows (single long word, etc.)
  if (lines.length) {
    let last = lines[lines.length - 1];
    while (last.length > 1 && measureWidth(last + "…", fontSize, factor, letterSpacing) > maxWidth) {
      last = last.slice(0, -1);
    }
    if (measureWidth(lines[lines.length - 1], fontSize, factor, letterSpacing) > maxWidth) {
      lines[lines.length - 1] = last + "…";
    }
  }
  return lines.length ? lines : [""];
}

// Auto-fit: try to fit in one line by shrinking; if at minSize still doesn't fit, wrap.
// Returns { lines, fontSize }.
function autoFitText(
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  maxLines = 2,
  factor = 0.56,
  letterSpacing = 0,
): { lines: string[]; fontSize: number } {
  const s = String(text ?? "").trim();
  if (!s) return { lines: [""], fontSize: startSize };
  // 1) try single-line shrink
  const fitted = fitFontSize(s, maxWidth, startSize, minSize, factor, letterSpacing);
  if (measureWidth(s, fitted, factor, letterSpacing) <= maxWidth) {
    return { lines: [s], fontSize: fitted };
  }
  // 2) wrap at minSize
  const lines = wrapLines(s, maxWidth, minSize, maxLines, factor, letterSpacing);
  return { lines, fontSize: minSize };
}

function buildSvg(p: CardPayload, homeUri: string | null, awayUri: string | null): string {
  return buildSvgFull(p, homeUri, awayUri, null);
}

function buildSvgFull(p: CardPayload, homeUri: string | null, awayUri: string | null, leagueUri: string | null): string {
  // ─────────────────────────────────────────────────────────────
  // TIPSTERMAX · STORY EDITION (v8) — 1080×1920 vertical
  // Massive typography · AI recommendation hero · zero collisions
  // ─────────────────────────────────────────────────────────────
  const W = 1080, H = 1920;
  const PRIMARY = "#10B981";
  const PRIMARY_SOFT = "#34D399";
  const PRIMARY_DEEP = "#047857";
  const BG_0 = "#06090D";
  const BG_1 = "#0B1218";
  const PANEL = "#0E151C";
  const PANEL_2 = "#11191F";
  const HAIRLINE = "rgba(255,255,255,0.06)";
  const HAIRLINE_2 = "rgba(255,255,255,0.10)";
  const MUTED = "#6E7A88";
  const MUTED_2 = "#A3B0BF";
  const FG = "#F4F6F8";
  const RED = "#F43F5E";
  const AMBER = "#F59E0B";
  const DISPLAY = "'Space Grotesk', Inter, system-ui, sans-serif";
  const BODY = "Inter, 'Space Grotesk', system-ui, sans-serif";

  const probInt = Math.round(p.probability > 1 ? p.probability : p.probability * 100);
  const probClamped = Math.max(0, Math.min(100, probInt));
  const evPct = p.ev != null ? (p.ev * 100).toFixed(1) : null;
  const evSign = p.ev != null && p.ev >= 0 ? "+" : "";
  const evColor = p.ev != null && p.ev >= 0 ? PRIMARY : RED;
  const badge = badgeFor(p.kind);
  const isResult = p.kind === "result_green" || p.kind === "result_red";
  const isLive = p.kind === "live";
  const hasInsights = Array.isArray(p.insights) && p.insights.length > 0;
  const insightsList = hasInsights ? p.insights!.slice(0, 3) : [];
  const scoreVal = p.score != null
    ? Math.max(0, Math.min(100, Math.round(p.score)))
    : probClamped;
  const lColor = lightColor(p.light);
  const confLabel = p.light === "green" ? "ALTA CONFIANÇA"
                  : p.light === "yellow" ? "MODERADO"
                  : p.light === "red"    ? "ALTO RISCO"
                  : (p.confidenceLabel ?? "ANÁLISE");

  const rawHome = String(p.homeTeam ?? "").trim();
  const rawAway = String(p.awayTeam ?? "").trim();
  const rawComp = String(p.competition ?? "").trim();
  const rawMarket = String(p.market ?? "").trim();
  const momentumLabel = p.momentum ?? (probClamped >= 75 ? "Pressão alta"
                                       : probClamped >= 60 ? "Forte"
                                       : "Equilibrado");

  // Auto-layout — factors tuned for Space Grotesk Bold (display) and Inter (body).
  const DISPLAY_F = 0.58;
  const BODY_F = 0.52;

  // Team names (centered on crest column; ~380px available between crest and VS divider).
  const teamMaxW = 380;
  const homeFit = autoFitText(rawHome, teamMaxW, 44, 26, 2, DISPLAY_F, -1);
  const awayFit = autoFitText(rawAway, teamMaxW, 44, 26, 2, DISPLAY_F, -1);

  // Competition (uppercase, tracked) — full width minus margins.
  const compUpper = rawComp.toUpperCase();
  const compMaxW = W - 120;
  const compFit = autoFitText(compUpper, compMaxW, 20, 14, 1, BODY_F, 3.5);

  // Market hero — wide budget inside hero card (x=108 .. W-60).
  const marketMaxW = W - 60 - 108;
  const marketFit = autoFitText(rawMarket, marketMaxW, 76, 44, 2, DISPLAY_F, -2);

  // Result-mode market (centered, no accent bar) — wider budget.
  const marketCenterFit = autoFitText(rawMarket, W - 160, 58, 36, 2, DISPLAY_F, -1.5);

  // ── AI ring (massive, vertical center) ──────────────────────
  const ringCx = W / 2, ringCy = 1050, ringR = 168;
  const ringCirc = 2 * Math.PI * ringR;
  const ringFill = (ringCirc * scoreVal) / 100;
  const ringDash = `${ringFill} ${ringCirc - ringFill}`;

  // ── Header status pill (top-right) ──────────────────────────
  const statusRight = isLive && p.elapsed != null
    ? `<g>
         <rect x="${W - 320}" y="80" rx="26" ry="26" width="240" height="56" fill="rgba(244,63,94,0.12)"/>
         <rect x="${W - 320}" y="80" rx="26" ry="26" width="240" height="56" fill="none" stroke="${RED}" stroke-opacity="0.6" stroke-width="1.5"/>
         <circle cx="${W - 290}" cy="108" r="7" fill="${RED}"/>
         <text x="${W - 272}" y="116" font-family="${BODY}" font-size="22" font-weight="800" fill="${RED}" letter-spacing="3">LIVE · ${esc(String(p.elapsed))}'</text>
       </g>`
    : !isResult && p.kickoffLabel
    ? `<g>
         <rect x="${W - 340}" y="80" rx="26" ry="26" width="260" height="56" fill="${PANEL_2}"/>
         <rect x="${W - 340}" y="80" rx="26" ry="26" width="260" height="56" fill="none" stroke="${HAIRLINE_2}"/>
         <text x="${W - 210}" y="116" text-anchor="middle" font-family="${BODY}" font-size="20" font-weight="700" fill="${MUTED_2}" letter-spacing="3">${esc(p.kickoffLabel.toUpperCase())}</text>
       </g>`
    : "";

  // ── Crest (clean, no overlap with labels) ───────────────────
  // Fallback: gradient orb with up-to-2-letter initials (premium, no broken icon look).
  const crest = (cx: number, cy: number, r: number, uri: string | null, name: string, gradId: string) => {
    const halo = `
      <circle cx="${cx}" cy="${cy}" r="${r + 22}" fill="${PANEL_2}"/>
      <circle cx="${cx}" cy="${cy}" r="${r + 22}" fill="none" stroke="${HAIRLINE_2}" stroke-width="1.5"/>
      <circle cx="${cx}" cy="${cy}" r="${r + 44}" fill="${PRIMARY}" opacity="0.05"/>`;
    if (uri) {
      return halo + `<image href="${uri}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    const initials = name.replace(/[^A-Za-zÀ-ÿ ]/g, "").split(/\s+/).filter(Boolean).slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";
    const fSize = initials.length > 1 ? r * 0.78 : r * 1.05;
    return halo + `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${gradId})"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
      <text x="${cx}" y="${cy + fSize * 0.34}" text-anchor="middle" font-family="${DISPLAY}" font-size="${fSize}" font-weight="700" fill="${FG}" letter-spacing="-2">${esc(initials)}</text>`;
  };

  // ── Stat tile (large vertical) ──────────────────────────────
  const tile = (x: number, y: number, w: number, h: number, label: string, value: string, accent: string, sub?: string) => `
  <g>
    <rect x="${x}" y="${y}" rx="24" ry="24" width="${w}" height="${h}" fill="${PANEL}"/>
    <rect x="${x}" y="${y}" rx="24" ry="24" width="${w}" height="${h}" fill="none" stroke="${HAIRLINE_2}" stroke-width="1.5"/>
    <rect x="${x + 28}" y="${y + 28}" width="44" height="4" rx="2" fill="${accent}"/>
    <text x="${x + 28}" y="${y + 66}" font-family="${BODY}" font-size="18" font-weight="800" fill="${MUTED_2}" letter-spacing="3.5">${esc(label)}</text>
    <text x="${x + 28}" y="${y + 138}" font-family="${DISPLAY}" font-size="60" font-weight="700" fill="${FG}" letter-spacing="-1.5">${esc(value)}</text>
    ${sub ? `<text x="${x + 28}" y="${y + h - 22}" font-family="${BODY}" font-size="14" font-weight="700" fill="${MUTED}" letter-spacing="2.5">${esc(sub)}</text>` : ""}
  </g>`;

  // ── HERO recommendation block (gigante) ─────────────────────
  const heroY = 1280;
  const heroH = 280;
  // Render market text with auto line-height
  const marketLineH = Math.round(marketFit.fontSize * 1.05);
  const marketLines = marketFit.lines;
  const marketTotalH = marketLineH * marketLines.length;
  // Vertical anchor for the market block (centered between label and sub line)
  // Label baseline ≈ heroY+76, sub baseline ≈ heroY+226. Center band ≈ heroY+150.
  const marketCenterY = heroY + 156;
  const marketStartY = marketCenterY - (marketTotalH / 2) + marketFit.fontSize * 0.78;
  const marketTspans = marketLines
    .map((ln, i) => `<tspan x="108" y="${Math.round(marketStartY + i * marketLineH)}">${esc(ln)}</tspan>`)
    .join("");

  const marketCenterLineH = Math.round(marketCenterFit.fontSize * 1.05);
  const marketCenterLines = marketCenterFit.lines;
  const marketCenterTotalH = marketCenterLineH * marketCenterLines.length;
  const marketCenterAnchorY = heroY + 160;
  const marketCenterStartY = marketCenterAnchorY - (marketCenterTotalH / 2) + marketCenterFit.fontSize * 0.78;
  const marketCenterTspans = marketCenterLines
    .map((ln, i) => `<tspan x="${W / 2}" y="${Math.round(marketCenterStartY + i * marketCenterLineH)}">${esc(ln)}</tspan>`)
    .join("");

  // ── Result block: profit + ACERTOU/ERROU ─────────────────────
  const isGreen = p.kind === "result_green";
  const profitUnits = p.odds && isGreen ? (p.odds - 1) : (isGreen ? 1 : -1);
  const profitText = isGreen ? `+${profitUnits.toFixed(2)}u` : `-1.00u`;

  const heroBlock = isResult
    ? `
    <g>
      <rect x="60" y="${heroY}" rx="32" ry="32" width="${W - 120}" height="${heroH}" fill="${badge.color}" opacity="0.10"/>
      <rect x="60" y="${heroY}" rx="32" ry="32" width="${W - 120}" height="${heroH}" fill="none" stroke="${badge.color}" stroke-width="2.5"/>
      <text x="${W / 2}" y="${heroY + 70}" text-anchor="middle" font-family="${BODY}" font-size="20" font-weight="800" fill="${badge.color}" letter-spacing="6">${isGreen ? "✓ ACERTOU" : "✗ ERROU"}</text>
      <text text-anchor="middle" font-family="${DISPLAY}" font-size="${marketCenterFit.fontSize}" font-weight="700" fill="${FG}" letter-spacing="-1.5">${marketCenterTspans}</text>
      <g>
        <rect x="${W/2 - 220}" y="${heroY + heroH - 92}" rx="22" ry="22" width="440" height="68" fill="${badge.color}" opacity="0.18"/>
        <rect x="${W/2 - 220}" y="${heroY + heroH - 92}" rx="22" ry="22" width="440" height="68" fill="none" stroke="${badge.color}" stroke-width="1.5"/>
        <text x="${W/2 - 200}" y="${heroY + heroH - 50}" font-family="${BODY}" font-size="18" font-weight="800" fill="${MUTED_2}" letter-spacing="3.5">LUCRO</text>
        <text x="${W/2 + 200}" y="${heroY + heroH - 48}" text-anchor="end" font-family="${DISPLAY}" font-size="40" font-weight="700" fill="${badge.color}" letter-spacing="-1">${profitText}${p.odds ? ` · @${p.odds.toFixed(2)}` : ""}</text>
      </g>
    </g>`
    : `
    <g>
      <!-- Glow halo -->
      <rect x="48" y="${heroY - 12}" rx="38" ry="38" width="${W - 96}" height="${heroH + 24}" fill="${PRIMARY}" opacity="0.08"/>
      <!-- Card -->
      <rect x="60" y="${heroY}" rx="32" ry="32" width="${W - 120}" height="${heroH}" fill="${PANEL_2}"/>
      <rect x="60" y="${heroY}" rx="32" ry="32" width="${W - 120}" height="${heroH}" fill="none" stroke="${PRIMARY}" stroke-opacity="0.55" stroke-width="2.5"/>
      <!-- Accent bar -->
      <rect x="60" y="${heroY}" width="8" height="${heroH}" rx="4" fill="${PRIMARY}"/>
      <!-- Label -->
      <g>
        <circle cx="108" cy="${heroY + 68}" r="8" fill="${PRIMARY}"/>
        <text x="128" y="${heroY + 76}" font-family="${BODY}" font-size="24" font-weight="800" fill="${PRIMARY}" letter-spacing="6">RECOMENDAÇÃO DA IA</text>
      </g>
      <!-- Market (auto-fit + wrap) -->
      <text font-family="${DISPLAY}" font-size="${marketFit.fontSize}" font-weight="700" fill="${FG}" letter-spacing="-2">${marketTspans}</text>
      <!-- Sub line -->
      <text x="108" y="${heroY + 226}" font-family="${BODY}" font-size="22" font-weight="700" fill="${MUTED_2}" letter-spacing="2">${probClamped}% PROBABILIDADE${p.odds ? ` · ODDS ${p.odds.toFixed(2)}` : ""}${evPct ? ` · EV ${evSign}${evPct}%` : ""}</text>
    </g>`;

  // ── Insights block (IA): up to 3 bullets, sits between hero and footer
  // Replaces tiles when present (avoids vertical overflow).
  const insightsBlock = hasInsights ? (() => {
    const blockY = 1600;
    const blockH = 200;
    const lineH = 56;
    const items = insightsList.map((ins, i) => {
      const text = truncate(String(ins).trim(), 78);
      const y = blockY + 76 + i * lineH;
      return `
        <circle cx="92" cy="${y - 8}" r="6" fill="${PRIMARY}"/>
        <text x="120" y="${y}" font-family="${BODY}" font-size="24" font-weight="700" fill="${FG}" letter-spacing="-0.2">${esc(text)}</text>`;
    }).join("");
    return `
    <g>
      <rect x="60" y="${blockY}" rx="24" ry="24" width="${W - 120}" height="${blockH}" fill="${PANEL}"/>
      <rect x="60" y="${blockY}" rx="24" ry="24" width="${W - 120}" height="${blockH}" fill="none" stroke="${HAIRLINE_2}"/>
      <rect x="60" y="${blockY}" width="6" height="${blockH}" rx="3" fill="${PRIMARY}"/>
      <text x="92" y="${blockY + 40}" font-family="${BODY}" font-size="16" font-weight="800" fill="${PRIMARY}" letter-spacing="4">INSIGHTS DA IA</text>
      ${items}
    </g>`;
  })() : "";

  // ── League logo badge (top-right of header area, below status pill if present)
  const leagueLogoBlock = leagueUri ? `
    <g>
      <rect x="${W - 140}" y="252" width="80" height="80" rx="20" fill="${PANEL_2}"/>
      <rect x="${W - 140}" y="252" width="80" height="80" rx="20" fill="none" stroke="${HAIRLINE_2}" stroke-width="1.5"/>
      <image href="${leagueUri}" x="${W - 130}" y="262" width="60" height="60" preserveAspectRatio="xMidYMid meet"/>
    </g>` : "";

  // ── Live giant scoreboard pill (top-center, when live, replaces ring score duplication is fine)
  const liveBigScore = isLive ? `
    <g>
      <rect x="${W/2 - 280}" y="370" rx="32" ry="32" width="560" height="84" fill="rgba(244,63,94,0.08)"/>
      <rect x="${W/2 - 280}" y="370" rx="32" ry="32" width="560" height="84" fill="none" stroke="${RED}" stroke-opacity="0.45" stroke-width="2"/>
      <circle cx="${W/2 - 240}" cy="412" r="9" fill="${RED}"/>
      <text x="${W/2 - 218}" y="421" font-family="${BODY}" font-size="22" font-weight="800" fill="${RED}" letter-spacing="5">AO VIVO · ${esc(String(p.elapsed ?? "?"))}'</text>
      <text x="${W/2 + 220}" y="424" text-anchor="end" font-family="${DISPLAY}" font-size="56" font-weight="700" fill="${FG}" letter-spacing="-2">${p.homeScore ?? 0} : ${p.awayScore ?? 0}</text>
    </g>` : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bgRadial" cx="0.5" cy="0.35" r="0.8">
      <stop offset="0%" stop-color="#0E2421" stop-opacity="0.55"/>
      <stop offset="60%" stop-color="${BG_1}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${BG_0}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bgLinear" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${BG_1}"/>
      <stop offset="100%" stop-color="${BG_0}"/>
    </linearGradient>
    <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${PRIMARY_SOFT}"/>
      <stop offset="100%" stop-color="${PRIMARY_DEEP}"/>
    </linearGradient>
    <linearGradient id="hairlineGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${PRIMARY}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${PRIMARY}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${PRIMARY}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="vsDivider" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${HAIRLINE_2}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${HAIRLINE_2}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${HAIRLINE_2}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="crestGradHome" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1F3D34"/>
      <stop offset="100%" stop-color="#0B1F1A"/>
    </linearGradient>
    <linearGradient id="crestGradAway" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2A2540"/>
      <stop offset="100%" stop-color="#171327"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="${W}" height="${H}" fill="url(#bgLinear)"/>
  <rect width="${W}" height="${H}" fill="url(#bgRadial)"/>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="none" stroke="${HAIRLINE}"/>

  <!-- Watermark (subtle diagonal brand text) -->
  <g opacity="0.035" transform="rotate(-22 ${W/2} ${H/2})">
    <text x="${W/2}" y="${H/2}" text-anchor="middle" font-family="${DISPLAY}" font-size="280" font-weight="700" fill="${PRIMARY}" letter-spacing="-8">TIPSTERMAX</text>
  </g>

  <!-- ───────────────── HEADER ───────────────── -->
  <g>
    <rect x="60" y="80" width="84" height="84" rx="22" fill="${PANEL_2}"/>
    <rect x="60" y="80" width="84" height="84" rx="22" fill="none" stroke="${PRIMARY}" stroke-opacity="0.5" stroke-width="1.5"/>
    <text x="102" y="138" text-anchor="middle" font-family="${DISPLAY}" font-size="40" font-weight="700" fill="${PRIMARY}">TM</text>

    <text x="166" y="124" font-family="${DISPLAY}" font-size="42" font-weight="700" fill="${FG}" letter-spacing="-0.5">TIPSTERMAX</text>
    <text x="166" y="156" font-family="${BODY}" font-size="18" font-weight="700" fill="${MUTED}" letter-spacing="3.5">REAL-TIME MATCH INTELLIGENCE</text>

    ${statusRight}
  </g>

  <!-- Header hairline -->
  <rect x="60" y="200" width="${W - 120}" height="1.5" fill="url(#hairlineGrad)"/>

  <!-- Competition + confidence row (auto-fit) -->
  <g>
    <text font-family="${BODY}" font-size="${compFit.fontSize}" font-weight="700" fill="${MUTED_2}" letter-spacing="3.5">${
      compFit.lines.map((ln, i) => `<tspan x="60" y="${252 + i * Math.round(compFit.fontSize * 1.25)}">${esc(ln)}</tspan>`).join("")
    }</text>
    <rect x="60" y="276" rx="22" ry="22" width="360" height="48" fill="${PANEL}"/>
    <rect x="60" y="276" rx="22" ry="22" width="360" height="48" fill="none" stroke="${lColor}" stroke-opacity="0.55" stroke-width="1.5"/>
    <circle cx="92" cy="300" r="7" fill="${lColor}"/>
    <text x="112" y="308" font-family="${BODY}" font-size="20" font-weight="800" fill="${lColor}" letter-spacing="3.5">${esc(confLabel)}</text>
  </g>
  ${leagueLogoBlock}
  ${liveBigScore}

  <!-- ─────────── TEAMS ─────────── -->
  <!-- HOME -->
  <g>
    ${crest(260, 500, 120, homeUri, rawHome, "crestGradHome")}
    <text text-anchor="middle" font-family="${DISPLAY}" font-size="${homeFit.fontSize}" font-weight="700" fill="${FG}" letter-spacing="-1">${
      homeFit.lines.map((ln, i) => `<tspan x="260" y="${690 + i * Math.round(homeFit.fontSize * 1.05)}">${esc(ln)}</tspan>`).join("")
    }</text>
    <text x="260" y="${690 + homeFit.lines.length * Math.round(homeFit.fontSize * 1.05) + 14}" text-anchor="middle" font-family="${BODY}" font-size="18" font-weight="800" fill="${MUTED}" letter-spacing="4">CASA</text>
  </g>
  <!-- VS -->
  <g>
    <rect x="${W / 2 - 1}" y="420" width="2" height="280" fill="url(#vsDivider)"/>
    <text x="${W / 2}" y="540" text-anchor="middle" font-family="${DISPLAY}" font-size="48" font-weight="700" fill="${MUTED}" letter-spacing="2">VS</text>
  </g>
  <!-- AWAY -->
  <g>
    ${crest(820, 500, 120, awayUri, rawAway, "crestGradAway")}
    <text text-anchor="middle" font-family="${DISPLAY}" font-size="${awayFit.fontSize}" font-weight="700" fill="${FG}" letter-spacing="-1">${
      awayFit.lines.map((ln, i) => `<tspan x="820" y="${690 + i * Math.round(awayFit.fontSize * 1.05)}">${esc(ln)}</tspan>`).join("")
    }</text>
    <text x="820" y="${690 + awayFit.lines.length * Math.round(awayFit.fontSize * 1.05) + 14}" text-anchor="middle" font-family="${BODY}" font-size="18" font-weight="800" fill="${MUTED}" letter-spacing="4">FORA</text>
  </g>

  <!-- Hairline -->
  <rect x="60" y="790" width="${W - 120}" height="1" fill="${HAIRLINE}"/>

  <!-- ─────────── AI SCORE RING (massive) ─────────── -->
  <g>
    <text x="${ringCx}" y="824" text-anchor="middle" font-family="${BODY}" font-size="20" font-weight="800" fill="${PRIMARY}" letter-spacing="6">TIPSTERMAX AI SCORE™</text>
    <text x="${ringCx}" y="852" text-anchor="middle" font-family="${BODY}" font-size="14" font-weight="700" fill="${MUTED}" letter-spacing="3.5">PROPRIETARY MODEL · v2.0</text>

    <circle cx="${ringCx}" cy="${ringCy}" r="${ringR + 36}" fill="${PRIMARY}" opacity="0.05"/>
    <circle cx="${ringCx}" cy="${ringCy}" r="${ringR}" fill="${PANEL}"/>
    <circle cx="${ringCx}" cy="${ringCy}" r="${ringR}" fill="none" stroke="#1A2330" stroke-width="18"/>
    <circle cx="${ringCx}" cy="${ringCy}" r="${ringR}" fill="none" stroke="url(#ringGrad)" stroke-width="18" stroke-linecap="round" stroke-dasharray="${ringDash}" transform="rotate(-90 ${ringCx} ${ringCy})"/>
    ${showScoreboard(p)
      ? `<text x="${ringCx}" y="${ringCy + 18}" text-anchor="middle" font-family="${DISPLAY}" font-size="100" font-weight="700" fill="${FG}" letter-spacing="-3">${p.homeScore ?? 0} : ${p.awayScore ?? 0}</text>
         <text x="${ringCx}" y="${ringCy + 64}" text-anchor="middle" font-family="${BODY}" font-size="18" font-weight="800" fill="${PRIMARY}" letter-spacing="6">${isLive ? "AO VIVO" : "FINAL"}</text>`
      : `<text x="${ringCx}" y="${ringCy + 6}" text-anchor="middle" font-family="${DISPLAY}" font-size="130" font-weight="700" fill="${FG}" letter-spacing="-5">${scoreVal}</text>
         <text x="${ringCx}" y="${ringCy + 56}" text-anchor="middle" font-family="${BODY}" font-size="18" font-weight="800" fill="${PRIMARY}" letter-spacing="6">AI SCORE · /100</text>`
    }
  </g>

  <!-- ─────────── HERO RECOMMENDATION ─────────── -->
  ${heroBlock}

  <!-- ─────────── INSIGHTS or STAT TILES ─────────── -->
  ${!isResult && hasInsights ? insightsBlock : ""}
  ${!isResult && !hasInsights ? `
    ${tile(60, 1610, 480, 180, "PROBABILIDADE", probClamped + "%", PRIMARY,
      `${probClamped >= 70 ? "ALTO SINAL" : probClamped >= 55 ? "SINAL CONFIRMADO" : "EM ANÁLISE"}`
    )}
    ${p.odds
      ? tile(560, 1610, 460, 180, "ODDS", p.odds.toFixed(2), PRIMARY_SOFT, "DECIMAL · MERCADO")
      : tile(560, 1610, 460, 180, "MOMENTUM", truncate(momentumLabel, 14), AMBER, "ANÁLISE TÁTICA")}
  ` : ""}

  <!-- ─────────── FOOTER ─────────── -->
  <rect x="0" y="${H - 90}" width="${W}" height="1.5" fill="url(#hairlineGrad)"/>
  <g>
    <text x="60" y="${H - 38}" font-family="${BODY}" font-size="22" font-weight="800" fill="${FG}" letter-spacing="3.5">@TIPSTERMAX</text>
    <circle cx="320" cy="${H - 45}" r="3" fill="${MUTED}"/>
    <text x="340" y="${H - 38}" font-family="${BODY}" font-size="18" font-weight="700" fill="${MUTED_2}" letter-spacing="3">POWERED BY AI</text>
  </g>
  <text x="${W - 60}" y="${H - 38}" text-anchor="end" font-family="${BODY}" font-size="22" font-weight="800" fill="${PRIMARY}" letter-spacing="4">${esc(badge.label)}</text>
</svg>`;
}

function showScoreboard(p: CardPayload): boolean {
  return p.kind === "live" || p.kind === "result_green" || p.kind === "result_red";
}

export async function renderMatchCardPNG(payload: CardPayload): Promise<Uint8Array> {
  await ensureWasm();
  const [homeUri, awayUri, leagueUri, fonts] = await Promise.all([
    fetchLogoDataUri(payload.homeLogo ?? undefined),
    fetchLogoDataUri(payload.awayLogo ?? undefined),
    fetchLogoDataUri(payload.leagueLogo ?? undefined),
    getFontBuffers(),
  ]);
  const svg = buildSvgFull(payload, homeUri, awayUri, leagueUri);
  const resvg = new Resvg(svg, {
    // Render at 1.5× the design viewport (1080×1920 → 1620×2880) — crisp, fits CPU budget
    fitTo: { mode: "width", value: 1620 },
    font: {
      fontBuffers: fonts,
      defaultFontFamily: "Inter",
      loadSystemFonts: false,
    },
  });
  return resvg.render().asPng();
}

// Stable cache key from payload
async function sha256Hex(s: string): Promise<string> {
  const data = new TextEncoder().encode(s);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export interface UploadedCard {
  url: string;
  path: string;
  cached: boolean;
}

/** Renders (or reuses cached) card PNG and uploads to telegram-cards bucket, returns public URL */
export async function getOrCreateCardUrl(
  supabase: ReturnType<typeof createClient>,
  payload: CardPayload,
): Promise<UploadedCard> {
  // bump prefix when renderer changes to invalidate cache
  const key = await sha256Hex("v9.0-wave1-insights-league-watermark:" + JSON.stringify(payload));
  const path = `${payload.kind}/${key}.png`;
  const bucket = supabase.storage.from("telegram-cards");

  // Check cache
  const { data: existing } = await bucket.list(payload.kind, {
    search: `${key}.png`,
    limit: 1,
  });
  if (existing && existing.some((f) => f.name === `${key}.png`)) {
    const { data: pub } = bucket.getPublicUrl(path);
    return { url: pub.publicUrl, path, cached: true };
  }

  const png = await renderMatchCardPNG(payload);
  const { error: upErr } = await bucket.upload(path, png, {
    contentType: "image/png",
    upsert: true,
    cacheControl: "86400",
  });
  if (upErr) throw upErr;

  const { data: pub } = bucket.getPublicUrl(path);
  return { url: pub.publicUrl, path, cached: false };
}
