import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Análise estatística avançada OTIMIZADA para mercados de gols
function calculateAdvancedStats(stats: any, match: any) {
  if (!stats) return null;

  const homeForm = stats.home_recent_form || '';
  const awayForm = stats.away_recent_form || '';
  
  // Calcular momentum (últimos 5 jogos)
  const homeFormScore = homeForm.split('').reduce((acc: number, r: string, i: number) => {
    const weight = (5 - i) / 5; // Jogos mais recentes pesam mais
    if (r === 'W') return acc + (3 * weight);
    if (r === 'D') return acc + (1 * weight);
    return acc;
  }, 0);
  
  const awayFormScore = awayForm.split('').reduce((acc: number, r: string, i: number) => {
    const weight = (5 - i) / 5;
    if (r === 'W') return acc + (3 * weight);
    if (r === 'D') return acc + (1 * weight);
    return acc;
  }, 0);

  // Tendências de gols com valores mínimos realistas
  const homeGoalsAvg = Math.max(stats.home_goals_scored_avg || 1.2, 0.5);
  const awayGoalsAvg = Math.max(stats.away_goals_scored_avg || 1.0, 0.4);
  const homeConcededAvg = Math.max(stats.home_goals_conceded_avg || 1.0, 0.4);
  const awayConcededAvg = Math.max(stats.away_goals_conceded_avg || 1.2, 0.5);
  
  // Expected goals com fator casa (+0.3 para mandante)
  const expectedHomeGoals = (homeGoalsAvg + awayConcededAvg) / 2 + 0.15;
  const expectedAwayGoals = (awayGoalsAvg + homeConcededAvg) / 2 - 0.1;
  const expectedTotalGoals = Math.max(expectedHomeGoals + expectedAwayGoals, 1.8);

  // Probabilidades Poisson CORRIGIDAS para Over/Under
  // P(k) = (λ^k * e^-λ) / k!
  const lambda = expectedTotalGoals;
  const poissonProb = (k: number) => Math.pow(lambda, k) * Math.exp(-lambda) / factorial(k);
  
  // Over 0.5 = 1 - P(0) → típico ~93-97%
  const poissonOver05 = Math.min(1 - poissonProb(0), 0.97);
  
  // Over 1.5 = 1 - P(0) - P(1) → típico ~70-85%
  const poissonOver15 = Math.min(1 - poissonProb(0) - poissonProb(1), 0.88);
  
  // Over 2.5 = 1 - P(0) - P(1) - P(2) → típico ~45-65%
  const poissonOver25 = Math.min(1 - poissonProb(0) - poissonProb(1) - poissonProb(2), 0.75);
  
  // Over 3.5 = 1 - P(0) - P(1) - P(2) - P(3) → típico ~25-45%
  const poissonOver35 = Math.min(1 - poissonProb(0) - poissonProb(1) - poissonProb(2) - poissonProb(3), 0.55);

  // BTTS: P(casa>0) × P(fora>0)
  const poissonBTTS = (1 - Math.exp(-expectedHomeGoals)) * (1 - Math.exp(-expectedAwayGoals));

  // ⚽ ESCANTEIOS - modelagem por Poisson ancorada no xG total
  // Heurística profissional: escanteios ≈ 4.8 + 1.6 × xG_total (ligas top tem média ~10)
  // Ajustamos +0.4 quando há forte assimetria de forma (jogo mais aberto = mais cantos)
  const formAsymmetry = Math.abs((homeForm ? homeFormScore : 0) - (awayForm ? awayFormScore : 0));
  const expectedCorners = Math.max(4.5 + expectedTotalGoals * 1.6 + (formAsymmetry > 3 ? 0.4 : 0), 7.5);
  const poissonCornerProb = (k: number) =>
    Math.pow(expectedCorners, k) * Math.exp(-expectedCorners) / factorial(k);
  // P(>n.5) = 1 - sum_{k=0..n} P(k)
  const poissonOverCorners = (threshold: number) => {
    let cum = 0;
    for (let k = 0; k <= threshold; k++) cum += poissonCornerProb(k);
    return Math.min(Math.max(1 - cum, 0.02), 0.95);
  };
  const poissonCorners85 = poissonOverCorners(8);   // Mais de 8.5
  const poissonCorners95 = poissonOverCorners(9);   // Mais de 9.5
  const poissonCorners105 = poissonOverCorners(10); // Mais de 10.5
  const poissonCorners115 = poissonOverCorners(11); // Mais de 11.5

  // H2H strength
  const totalH2H = (stats.home_wins || 0) + (stats.draws || 0) + (stats.away_wins || 0);
  const homeH2HAdvantage = totalH2H > 0 ? ((stats.home_wins || 0) - (stats.away_wins || 0)) / totalH2H : 0;

  return {
    homeFormScore,
    awayFormScore,
    formDiff: homeFormScore - awayFormScore,
    expectedHomeGoals: Math.round(expectedHomeGoals * 100) / 100,
    expectedAwayGoals: Math.round(expectedAwayGoals * 100) / 100,
    expectedTotalGoals: Math.round(expectedTotalGoals * 100) / 100,
    poissonOver05: Math.round(poissonOver05 * 100) / 100,
    poissonOver15: Math.round(poissonOver15 * 100) / 100,
    poissonOver25: Math.round(poissonOver25 * 100) / 100,
    poissonOver35: Math.round(poissonOver35 * 100) / 100,
    poissonBTTS: Math.round(poissonBTTS * 100) / 100,
    expectedCorners: Math.round(expectedCorners * 100) / 100,
    poissonCorners85: Math.round(poissonCorners85 * 100) / 100,
    poissonCorners95: Math.round(poissonCorners95 * 100) / 100,
    poissonCorners105: Math.round(poissonCorners105 * 100) / 100,
    poissonCorners115: Math.round(poissonCorners115 * 100) / 100,
    homeH2HAdvantage: Math.round(homeH2HAdvantage * 100) / 100,
    homeAttackStrength: homeGoalsAvg / 1.5,
    awayAttackStrength: awayGoalsAvg / 1.5,
    homeDefenseStrength: 1 - (homeConcededAvg / 1.5),
    awayDefenseStrength: 1 - (awayConcededAvg / 1.5),
  };
}

// Helper para factorial
function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

// CAP de probabilidade - garante valores entre 5% e 95% para realismo estatístico
const MIN_PROBABILITY = 0.05; // 5%
const MAX_PROBABILITY = 0.95; // 95%

// THRESHOLD para exibição - só mostrar previsões com alta probabilidade de acerto
// Meta: 78% de precisão - focar em mercados com prob > 65%
const ACCURACY_TARGET = 0.78;
const HIGH_CONFIDENCE_THRESHOLD = 0.65; // Prob mínima para previsões de alta confiança
const DISPLAY_THRESHOLD = 0.55; // Prob mínima para exibir qualquer previsão

function clampProbability(probability: number): number {
  return Math.max(MIN_PROBABILITY, Math.min(MAX_PROBABILITY, probability));
}

// Hash determinístico (string -> número 0..1) para gerar variação por jogo
// Mesmo jogo sempre gera o mesmo número, mas jogos diferentes geram diferentes
function matchSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  // Normalizar para [0, 1)
  return ((hash >>> 0) % 10000) / 10000;
}

// Aplica jitter determinístico de ±maxDelta em torno do valor base, usando seed
function jitter(base: number, seed: string, maxDelta = 0.05): number {
  const r = matchSeed(seed); // 0..1
  const delta = (r - 0.5) * 2 * maxDelta; // -maxDelta..+maxDelta
  return base + delta;
}

// ═══════════════════════════════════════════════════════════════
// 🧬 AJUSTE INTELIGENTE DE PROBABILIDADE (anti-padrão / anti-robô)
// Inspirado em modelos profissionais: peso + valor + risco + ruído
// ═══════════════════════════════════════════════════════════════
// Pesos: estatística 40%, contexto 25%, mercado 20%, momento 15%
function applySmartProbability(opts: {
  baseProbability: number;          // 0..1 — probabilidade real da IA/Poisson
  marketOdds?: number;              // odd atual de mercado
  impliedProbability?: number;      // 1 / odd
  confidenceLevel?: string;         // 'Alta' | 'Média' | 'Baixa'
  riskLevel?: string;               // 'baixo' | 'médio' | 'alto'
  expectedValue?: number;           // EV calculado
  hasRealStats: boolean;            // usamos stats reais ou fallback?
  hasOddsShift: boolean;            // temos histórico de odds?
  seed: string;                     // jogo+mercado para jitter determinístico
}) {
  const {
    baseProbability, impliedProbability = 0, confidenceLevel,
    riskLevel, expectedValue = 0, hasRealStats, hasOddsShift, seed,
  } = opts;

  // 1) Fator de Confiança (+0 a +0.08)
  let confidenceBoost = 0;
  if (confidenceLevel === 'Alta') confidenceBoost = 0.05;
  else if (confidenceLevel === 'Média') confidenceBoost = 0.02;

  // 2) Fator de Valor (+0 a +0.10) — diferença entre prob real e implícita
  let valueBoost = 0;
  const edge = baseProbability - impliedProbability;
  if (edge >= 0.10) valueBoost = 0.08;
  else if (edge >= 0.05) valueBoost = 0.04;
  else if (edge >= 0.02) valueBoost = 0.02;

  // 3) Fator de Risco (-0 a -0.10)
  let riskPenalty = 0;
  if (riskLevel === 'alto') riskPenalty = -0.07;
  else if (riskLevel === 'médio') riskPenalty = -0.03;

  // 4) Penalidade de qualidade de dados (até -0.04)
  let dataPenalty = 0;
  if (!hasRealStats) dataPenalty -= 0.025;
  if (!hasOddsShift) dataPenalty -= 0.015;

  // 5) Bônus EV adicional (premium real é raro)
  let evBoost = 0;
  if (expectedValue >= 0.20) evBoost = 0.03;
  else if (expectedValue >= 0.10) evBoost = 0.015;

  // 6) Ruído inteligente determinístico ±0.5%–2% (anti-robô)
  const noiseRange = 0.015; // até 1.5%
  const noise = (matchSeed(seed) - 0.5) * 2 * noiseRange;

  const adjusted = baseProbability + confidenceBoost + valueBoost
                 + riskPenalty + dataPenalty + evBoost + noise;

  // Clamp final para faixa realista
  const finalProb = Math.max(0.10, Math.min(0.88, adjusted));

  // Tier de percepção
  let tier: 'leve' | 'bom' | 'forte' | 'elite';
  if (finalProb >= 0.73) tier = 'elite';
  else if (finalProb >= 0.66) tier = 'forte';
  else if (finalProb >= 0.59) tier = 'bom';
  else tier = 'leve';

  return {
    finalProbability: Math.round(finalProb * 10000) / 10000,
    adjustments: {
      confidence: Math.round(confidenceBoost * 10000) / 100,
      value: Math.round(valueBoost * 10000) / 100,
      risk: Math.round(riskPenalty * 10000) / 100,
      data: Math.round(dataPenalty * 10000) / 100,
      ev: Math.round(evBoost * 10000) / 100,
      noise: Math.round(noise * 10000) / 100,
    },
    tier,
  };
}

// 🧱 EVIDÊNCIAS NUMÉRICAS - monta 3 bullets padronizados (xG, Form Streak, Odds Shift)
// Quando algum dado estiver ausente, marca explicitamente como [N/A] para transparência.
function buildEvidenceBullets(opts: {
  match: any;
  stats: any;
  advancedStats: any;
  oddsShift?: { previous: number; current: number } | null;
  marketName?: string;
}): { bullets: string[]; missing: string[] } {
  const { match, stats, advancedStats, oddsShift } = opts;
  const missing: string[] = [];

  // Bullet 1 - xG / gols esperados
  let xgLine: string;
  if (advancedStats?.expectedHomeGoals != null && advancedStats?.expectedAwayGoals != null) {
    xgLine = `• xG: ${match.home_team} ${advancedStats.expectedHomeGoals.toFixed(2)} vs ${match.away_team} ${advancedStats.expectedAwayGoals.toFixed(2)} (total ${advancedStats.expectedTotalGoals.toFixed(2)})`;
  } else {
    xgLine = `• xG: [N/A — sem média de gols histórica]`;
    missing.push('xG');
  }

  // Bullet 2 - Form streak (últimos 5)
  let formLine: string;
  const homeForm = stats?.home_recent_form;
  const awayForm = stats?.away_recent_form;
  if (homeForm && awayForm) {
    const homeScore = advancedStats?.homeFormScore?.toFixed(1) ?? '?';
    const awayScore = advancedStats?.awayFormScore?.toFixed(1) ?? '?';
    formLine = `• Form streak (últ. 5): ${match.home_team} ${homeForm} (${homeScore}pts) | ${match.away_team} ${awayForm} (${awayScore}pts)`;
  } else if (homeForm || awayForm) {
    formLine = `• Form streak: ${match.home_team} ${homeForm || '[N/A]'} | ${match.away_team} ${awayForm || '[N/A]'}`;
    missing.push('form streak parcial');
  } else {
    formLine = `• Form streak: [N/A — forma recente indisponível]`;
    missing.push('form streak');
  }

  // Bullet 3 - Odds shift
  let oddsLine: string;
  if (oddsShift && oddsShift.previous && oddsShift.current) {
    const delta = oddsShift.current - oddsShift.previous;
    const pct = ((delta / oddsShift.previous) * 100).toFixed(1);
    const arrow = delta > 0 ? '↑' : delta < 0 ? '↓' : '→';
    oddsLine = `• Odds shift: ${oddsShift.previous.toFixed(2)} → ${oddsShift.current.toFixed(2)} ${arrow} (${delta >= 0 ? '+' : ''}${pct}%)`;
  } else {
    oddsLine = `• Odds shift: [N/A — sem histórico de movimento]`;
    missing.push('odds shift');
  }

  return { bullets: [xgLine, formLine, oddsLine], missing };
}

// Combina headline + bullets numéricos em uma justificativa estruturada
function formatJustificationWithEvidence(headline: string, bullets: string[], missing: string[]): string {
  const flag = missing.length > 0 ? `\n⚠️ Dados ausentes: ${missing.join(', ')}` : '';
  return `${headline.trim()}\n${bullets.join('\n')}${flag}`;
}

// Filtro de qualidade RECALIBRADO baseado em acurácia real do sistema
// Dados reais: Over 0.5=85%, Menos 3.5=71.8%, 1X=71%, Over 1.5=69.9%
// Problemáticos: Over 2.5=48.9%, BTTS=49.8%, Cartões 3.5=28.1%
function filterHighAccuracyPredictions(predictions: any[]) {
  return predictions.filter(pred => {
    const marketName = pred.market_name || '';
    
    // TIER 1: Mercados com >70% acurácia comprovada - SEMPRE manter
    const highAccuracyMarkets = [
      'Mais de 0.5 Gols',    // 85% real
      'Menos de 3.5 Gols',   // 71.8% real
      '1X (Casa ou Empate)', // 71% real
      'Mais de 1.5 Gols',    // 69.9% real
      '12 (Casa ou Fora)',   // 68.5% real
    ];
    if (highAccuracyMarkets.some(m => marketName.includes(m))) return true;
    
    // TIER 2: Mercados moderados (55-68%) - manter se prob >= 55%
    const moderateMarkets = [
      'X2 (Empate ou Fora)', // 57.6% real
      'Empate',              // 68.5% (inverso)
      'Mais de 8.5 Escanteios',
      'Mais de 9.5 Escanteios', // ancorado no xG total via Poisson
    ];
    if (moderateMarkets.some(m => marketName.includes(m)) && pred.probability >= 0.55) return true;
    
    // TIER 3: Mercados problemáticos (<55% acurácia) - só manter se muito confiante
    const lowAccuracyMarkets = [
      'Mais de 2.5 Gols',     // 48.9% real
      'Menos de 2.5 Gols',    // 48.9% real
      'Ambas Marcam',         // ~49.8% real
      'Mais de 3.5 Cartões',  // 28.1% real - MUITO ruim
      'Mais de 4.5 Cartões',  // provavelmente pior
      'Mais de 10.5 Escanteios',
      'Mais de 11.5 Escanteios',
    ];
    if (lowAccuracyMarkets.some(m => marketName.includes(m))) {
      // Para escanteios 10.5/11.5 usamos um corte um pouco menor pois agora vêm de Poisson
      const isCornerHigh = /Escanteios/.test(marketName);
      return pred.probability >= (isCornerHigh ? 0.62 : 0.72);
    }
    
    // TIER 4: Resto - usar threshold padrão
    return pred.probability >= DISPLAY_THRESHOLD;
  });
}

// Fallback estatístico RECALIBRADO baseado em dados reais de precisão
// Dados: Over 0.5=85%, Menos 3.5=71.8%, 1X=71%, Over 1.5=69.9%, 12=68.5%
// Problemáticos: Over 2.5=48.9%, BTTS=49.8% - precisam ajuste
function generateStatisticalFallback(
  match: any,
  advancedStats: any,
  stats: any = null,
  oddsShift: { previous: number; current: number } | null = null,
) {
  const homeTeam = match.home_team;
  const awayTeam = match.away_team;
  // Seed única por jogo - garante variação realista entre jogos no fallback
  const baseSeed = `${match.id || ''}|${homeTeam}|${awayTeam}|${match.league || ''}`;

  // Evidências numéricas reutilizáveis (mesmas para todos os mercados deste jogo)
  const { bullets, missing } = buildEvidenceBullets({ match, stats, advancedStats, oddsShift });
  const fmt = (headline: string) => formatJustificationWithEvidence(headline, bullets, missing);
  
  // CALIBRAÇÃO BASEADA EM DADOS REAIS DO SISTEMA
  // Mercados com >65% acurácia histórica: priorizar
  // Mercados com <55% acurácia: ajustar probabilidades ou ocultar
  
  // Valores recalibrados com base na precisão real observada
  // Quando NÃO há stats reais, aplicamos jitter determinístico para evitar percentuais idênticos
  const hasRealStats = !!advancedStats?.poissonOver05;
  const poissonOver05 = hasRealStats
    ? Math.max(advancedStats.poissonOver05, 0.88)
    : jitter(0.91, baseSeed + 'o05', 0.04);
  const poissonOver15 = hasRealStats
    ? Math.max(advancedStats.poissonOver15, 0.62)
    : jitter(0.71, baseSeed + 'o15', 0.08);
  const poissonOver25 = hasRealStats
    ? advancedStats.poissonOver25
    : jitter(0.49, baseSeed + 'o25', 0.10);
  const poissonOver35 = hasRealStats
    ? advancedStats.poissonOver35
    : jitter(0.29, baseSeed + 'o35', 0.08);
  const poissonBTTS = hasRealStats
    ? advancedStats.poissonBTTS
    : jitter(0.50, baseSeed + 'btts', 0.09);
  const homeAdvantage = advancedStats?.homeH2HAdvantage ?? jitter(0.10, baseSeed + 'adv', 0.08);
  
  // 1X2 ajustadas com base nos dados reais
  const homeWinProb = Math.min(Math.max(0.44 + homeAdvantage * 0.10, 0.36), 0.58);
  const drawProb = Math.min(Math.max(0.27 - Math.abs(homeAdvantage) * 0.03, 0.23), 0.31);
  const awayWinProb = Math.max(1 - homeWinProb - drawProb, 0.18);
  
  // Dupla chance - ALTA PRECISÃO CONFIRMADA (71% para 1X, 68.5% para 12)
  const doubleChance1X = homeWinProb + drawProb;
  const doubleChanceX2 = drawProb + awayWinProb;
  const doubleChance12 = homeWinProb + awayWinProb;

  // Escanteios - prioriza Poisson ancorado no xG total; jitter só quando sem stats
  const cornersOver85 = hasRealStats && advancedStats?.poissonCorners85
    ? Math.max(advancedStats.poissonCorners85, 0.58)
    : jitter(0.62, baseSeed + 'c85', 0.06);
  const cornersOver95 = hasRealStats && advancedStats?.poissonCorners95
    ? Math.max(advancedStats.poissonCorners95, 0.47)
    : jitter(0.52, baseSeed + 'c95', 0.07);
  const cornersOver105 = hasRealStats && advancedStats?.poissonCorners105
    ? advancedStats.poissonCorners105
    : jitter(0.40, baseSeed + 'c105', 0.07);
  const cornersOver115 = hasRealStats && advancedStats?.poissonCorners115
    ? advancedStats.poissonCorners115
    : jitter(0.28, baseSeed + 'c115', 0.07);
  // Cartões - jitter (sem stats no banco para isto)
  const cardsOver25 = jitter(0.54, baseSeed + 'k25', 0.08);
  const cardsOver35 = jitter(0.40, baseSeed + 'k35', 0.08);
  const cardsOver45 = jitter(0.27, baseSeed + 'k45', 0.08);

  // PRIORIDADE BASEADA EM ACURÁCIA REAL OBSERVADA
  const predictions = [
    // 🏆 TIER 1: Acurácia comprovada >75%
    { market_type: 'goals', market_name: 'Mais de 0.5 Gols', probability: clampProbability(poissonOver05), confidence_level: 'Alta', justification: fmt(`🎯 85% acurácia histórica: apenas 5-7% dos jogos terminam 0-0.`), is_premium: false },
    
    // 🥈 TIER 2: Acurácia boa 68-75%
    { market_type: 'goals', market_name: 'Menos de 3.5 Gols', probability: clampProbability(1 - poissonOver35), confidence_level: 'Alta', justification: fmt(`71.8% acurácia: maioria dos jogos tem ≤3 gols.`), is_premium: false },
    { market_type: 'double_chance', market_name: '1X (Casa ou Empate)', probability: clampProbability(doubleChance1X), confidence_level: 'Alta', justification: fmt(`71% acurácia: mandante não perde em ~72% dos jogos.`), is_premium: false },
    { market_type: 'goals', market_name: 'Mais de 1.5 Gols', probability: clampProbability(poissonOver15), confidence_level: 'Alta', justification: fmt(`69.9% acurácia: ~75% dos jogos têm 2+ gols.`), is_premium: false },
    { market_type: 'double_chance', market_name: '12 (Casa ou Fora)', probability: clampProbability(doubleChance12), confidence_level: 'Alta', justification: fmt(`68.5% acurácia: empates são apenas ~27%.`), is_premium: false },
    { market_type: 'result', market_name: 'Empate', probability: clampProbability(drawProb), confidence_level: 'Média', justification: fmt(`68.5% acurácia inversa: usar para "Não Empate".`), is_premium: false },
    
    // 🥉 TIER 3: Acurácia moderada 55-68%
    { market_type: 'double_chance', market_name: 'X2 (Empate ou Fora)', probability: clampProbability(doubleChanceX2), confidence_level: 'Média', justification: fmt(`57.6% acurácia: menos confiável que 1X.`), is_premium: false },
    { market_type: 'result', market_name: `Vitória ${homeTeam}`, probability: clampProbability(homeWinProb), confidence_level: homeWinProb > 0.50 ? 'Alta' : 'Média', justification: fmt(`Fator casa favorece ${homeTeam}.`), is_premium: false },
    { market_type: 'corners', market_name: 'Mais de 8.5 Escanteios', probability: clampProbability(cornersOver85), confidence_level: cornersOver85 >= 0.62 ? 'Alta' : 'Média', justification: fmt(`Escanteios esperados ${advancedStats?.expectedCorners?.toFixed(1) || '~9.5'} (Poisson sobre xG total ${advancedStats?.expectedTotalGoals?.toFixed(2) || '~2.5'}).`), is_premium: true },
    
    // ⚠️ TIER 4: Acurácia baixa <55% - RECALIBRADOS
    // Over 2.5 e BTTS têm apenas ~49% acurácia - ajustar para ser mais conservador
    { market_type: 'goals', market_name: 'Mais de 2.5 Gols', probability: clampProbability(poissonOver25 * 0.90), confidence_level: 'Baixa', justification: fmt(`⚠️ 48.9% acurácia histórica - mercado difícil.`), is_premium: false },
    { market_type: 'goals', market_name: 'Menos de 2.5 Gols', probability: clampProbability((1 - poissonOver25) * 0.90), confidence_level: 'Baixa', justification: fmt(`⚠️ 48.9% acurácia - complemento de Over 2.5.`), is_premium: false },
    { market_type: 'btts', market_name: 'Ambas Marcam - Sim', probability: clampProbability(poissonBTTS * 0.92), confidence_level: 'Baixa', justification: fmt(`⚠️ 49.8% acurácia - mercado equilibrado.`), is_premium: false },
    { market_type: 'btts', market_name: 'Ambas Marcam - Não', probability: clampProbability((1 - poissonBTTS) * 0.92), confidence_level: 'Baixa', justification: fmt(`⚠️ 49.7% acurácia - mercado equilibrado.`), is_premium: false },
    { market_type: 'result', market_name: `Vitória ${awayTeam}`, probability: clampProbability(awayWinProb), confidence_level: 'Baixa', justification: fmt(`Visitante: desvantagem natural.`), is_premium: false },
    { market_type: 'goals', market_name: 'Mais de 3.5 Gols', probability: clampProbability(poissonOver35), confidence_level: 'Baixa', justification: fmt(`Alto risco: ~28-35% típico.`), is_premium: false },
    { market_type: 'cards', market_name: 'Mais de 2.5 Cartões', probability: cardsOver25, confidence_level: 'Baixa', justification: fmt(`⚠️ 48.9% acurácia - ajustado.`), is_premium: true },
    { market_type: 'corners', market_name: 'Mais de 9.5 Escanteios', probability: clampProbability(cornersOver95), confidence_level: cornersOver95 >= 0.55 ? 'Média' : 'Baixa', justification: fmt(`Linha ligeiramente acima da média (esperado ${advancedStats?.expectedCorners?.toFixed(1) || '~9.5'}).`), is_premium: true },
    { market_type: 'cards', market_name: 'Mais de 3.5 Cartões', probability: cardsOver35, confidence_level: 'Baixa', justification: fmt(`⚠️ 28.1% acurácia real - muito alto.`), is_premium: true },
    { market_type: 'corners', market_name: 'Mais de 10.5 Escanteios', probability: clampProbability(cornersOver105), confidence_level: 'Baixa', justification: fmt(`Acima da média (esperado ${advancedStats?.expectedCorners?.toFixed(1) || '~9.5'}).`), is_premium: true },
    { market_type: 'corners', market_name: 'Mais de 11.5 Escanteios', probability: clampProbability(cornersOver115), confidence_level: 'Baixa', justification: fmt(`Alto risco — só se xG total ≥ 3.0.`), is_premium: true },
    { market_type: 'cards', market_name: 'Mais de 4.5 Cartões', probability: cardsOver45, confidence_level: 'Baixa', justification: fmt(`Muito alto.`), is_premium: true },
  ];

  return predictions;
}

// Buscar precisão histórica por mercado
async function getMarketAccuracy(supabase: any) {
  const { data } = await supabase
    .from('prediction_results')
    .select('market_name, was_accurate')
    .order('calculated_at', { ascending: false })
    .limit(1000);

  if (!data || data.length === 0) return {};

  const accuracy: Record<string, { correct: number; total: number; rate: number }> = {};
  
  for (const result of data) {
    const market = result.market_name;
    if (!accuracy[market]) {
      accuracy[market] = { correct: 0, total: 0, rate: 0 };
    }
    accuracy[market].total++;
    if (result.was_accurate) accuracy[market].correct++;
  }

  // Calcular taxas
  for (const market of Object.keys(accuracy)) {
    accuracy[market].rate = accuracy[market].total > 0 
      ? accuracy[market].correct / accuracy[market].total 
      : 0.5;
  }

  return accuracy;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY não configurada');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verificar parâmetros da chamada
    let specificMatchId: string | null = null;
    let matchIds: string[] | null = null;
    let forceReanalyze = false;
    
    try {
      const body = await req.json();
      specificMatchId = body.matchId || null;
      matchIds = body.matchIds || null; // NOVO: lista de IDs para processamento em batch
      forceReanalyze = body.forceReanalyze || false;
    } catch {
      // Body vazio, seguir fluxo normal
    }

    const isBatchMode = matchIds && matchIds.length > 0;
    console.log('[AUTO-ANALYZE] Iniciando análise...', 
      isBatchMode ? `Batch de ${matchIds!.length} jogos` : 
      specificMatchId ? `Match específico: ${specificMatchId}` : 'Auto-discovery');

    // Buscar precisão histórica
    const marketAccuracy = await getMarketAccuracy(supabase);
    console.log('[AUTO-ANALYZE] Precisão histórica carregada:', Object.keys(marketAccuracy).length, 'mercados');

    let matches: any[] = [];

    // MODO 1: Batch de IDs específicos (chamado pelo orchestrator)
    if (isBatchMode) {
      const { data: batchMatches } = await supabase
        .from('matches')
        .select('*')
        .in('id', matchIds!)
        .order('match_date', { ascending: true });

      if (batchMatches) {
        matches = batchMatches;
        console.log(`[AUTO-ANALYZE] Processando batch: ${matches.length} jogos`);
      }
    }
    // MODO 2: Match específico (regeneração após acerto)
    else if (specificMatchId) {
      const { data: specificMatch } = await supabase
        .from('matches')
        .select('*')
        .eq('id', specificMatchId)
        .maybeSingle();

      if (specificMatch) {
        matches = [specificMatch];
        console.log(`[AUTO-ANALYZE] Regenerando predições para: ${specificMatch.home_team} vs ${specificMatch.away_team}`);
      }
    }
    // MODO 3: Auto-discovery (fluxo legado)
    else {
      const now = new Date();
      const next48h = new Date(now.getTime() + 48 * 60 * 60 * 1000);

      // 1. Jogos LIVE (prioridade máxima)
      const { data: liveMatches } = await supabase
        .from('matches')
        .select('*')
        .eq('status', 'live')
        .order('match_date', { ascending: true })
        .limit(20);

      // 2. Jogos UPCOMING das próximas 48h — sempre buscamos top 80 por data e
      //    filtramos em código os que já têm predições recentes (<24h).
      //    Isso garante cobertura ampla do Elite mesmo quando o cron roda a cada minuto.
      const { data: upcomingPool } = await supabase
        .from('matches')
        .select('id, home_team, away_team, league, league_id, home_team_logo, away_team_logo, league_logo, match_date, status, venue, fixture_id, predictions(id, created_at)')
        .eq('status', 'upcoming')
        .gte('match_date', now.toISOString())
        .lte('match_date', next48h.toISOString())
        .order('match_date', { ascending: true })
        .limit(80);

      const oneDayAgo = now.getTime() - 24 * 60 * 60 * 1000;
      const matchesWithoutPreds = (upcomingPool || []).filter((m: any) => {
        const preds = m.predictions || [];
        if (preds.length === 0) return true;
        // Se a predição mais recente tem mais de 24h, reanalisa (odds/contexto mudaram)
        const newest = preds.reduce((acc: number, p: any) => Math.max(acc, new Date(p.created_at).getTime()), 0);
        return newest < oneDayAgo;
      }).slice(0, 30);

      // Limitar total para evitar timeout em auto-discovery
      const allMatches = [
        ...(liveMatches || []),
        ...matchesWithoutPreds,
      ].slice(0, 40);

      matches = allMatches.map(m => {
        const { predictions, ...match } = m;
        return match;
      });
    }

    if (matches.length === 0) {
      console.log('[AUTO-ANALYZE] Nenhum jogo para analisar');
      return new Response(
        JSON.stringify({ success: true, analyzed: 0, message: 'Nenhum jogo novo' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[AUTO-ANALYZE] ${matches.length} jogos para análise`);

    const results = {
      analyzed: 0,
      errors: 0,
      alerts: [] as any[],
      valueBets: [] as any[]
    };

    // Circuit breaker para erros 402 (créditos esgotados na Lovable AI)
    // Após 3 erros consecutivos, pula chamadas IA pelo restante deste run.
    let consecutive402 = 0;
    let aiDisabled = false;

    for (const match of matches) {
      try {
        console.log(`[AUTO-ANALYZE] Analisando ${match.home_team} vs ${match.away_team}...`);

        // Pular verificação se forçar reanálise (após hit de predição)
        if (!forceReanalyze && match.status === 'upcoming') {
          // Só pula se já houver predição recente (<24h). Predições mais antigas
          // devem ser reanalisadas pois odds/contexto provavelmente mudaram.
          const oneDayAgoIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
          const { count } = await supabase
            .from('predictions')
            .select('id', { count: 'exact', head: true })
            .eq('match_id', match.id)
            .gte('created_at', oneDayAgoIso);

          if (count && count > 0) {
            console.log(`[AUTO-ANALYZE] Pulando ${match.home_team} vs ${match.away_team} - predição recente (<24h)`);
            continue;
          }
        }

        // Buscar estatísticas
        const { data: stats } = await supabase
          .from('match_statistics')
          .select('*')
          .eq('match_id', match.id)
          .maybeSingle();

        // Calcular estatísticas avançadas
        const advancedStats = calculateAdvancedStats(stats, match);

        // 📉 ODDS SHIFT - buscar últimos 2 snapshots de odds para o mercado principal
        // Usado nos bullets de evidência (xG / Form Streak / Odds Shift)
        let oddsShift: { previous: number; current: number } | null = null;
        // 📊 PROBABILITY STABILITY - calculada via desvio relativo dos últimos snapshots
        // Quanto menor a variação das odds, maior a estabilidade (0..1).
        let probabilityStabilityScore: number | null = null;
        try {
          const { data: lastPredId } = await supabase
            .from('predictions')
            .select('id')
            .eq('match_id', match.id)
            .order('updated_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          if (lastPredId?.id) {
            const { data: oddsHist } = await supabase
              .from('odds_history')
              .select('odds, probability, recorded_at')
              .eq('prediction_id', lastPredId.id)
              .order('recorded_at', { ascending: false })
              .limit(8);
            if (oddsHist && oddsHist.length === 2) {
              oddsShift = {
                previous: Number(oddsHist[1].odds),
                current: Number(oddsHist[0].odds),
              };
            }
            if (oddsHist && oddsHist.length >= 3) {
              oddsShift = oddsShift ?? {
                previous: Number(oddsHist[oddsHist.length - 1].odds),
                current: Number(oddsHist[0].odds),
              };
              // Coeficiente de variação das probabilidades implícitas
              const probs = oddsHist
                .map((o: any) => Number(o.probability))
                .filter((p: number) => Number.isFinite(p) && p > 0);
              if (probs.length >= 3) {
                const mean = probs.reduce((a, b) => a + b, 0) / probs.length;
                const variance =
                  probs.reduce((acc, p) => acc + (p - mean) ** 2, 0) / probs.length;
                const cv = Math.sqrt(variance) / Math.max(mean, 0.0001);
                // CV típico 0..0.30 → estabilidade 1..0
                probabilityStabilityScore = Math.max(0, Math.min(1, 1 - cv / 0.30));
              }
            }
          }
        } catch (e) {
          console.warn('[AUTO-ANALYZE] Odds shift fetch failed:', e);
        }

        // Bullets de evidência reutilizados para anexar às justificativas da IA
        const evidence = buildEvidenceBullets({ match, stats, advancedStats, oddsShift });

        // Contexto ao vivo
        const liveContext = match.status === 'live' ? `
🔴 JOGO AO VIVO - TEMPO: ${match.elapsed || 0}' (${match.period || 'N/A'})
PLACAR: ${match.home_team} ${match.home_score || 0} x ${match.away_score || 0} ${match.away_team}
GOLS CASA: ${JSON.stringify(match.goals_home || [])}
GOLS FORA: ${JSON.stringify(match.goals_away || [])}
CARTÕES CASA: ${JSON.stringify(match.cards_home || [])}
CARTÕES FORA: ${JSON.stringify(match.cards_away || [])}

⚠️ RECALCULE PROBABILIDADES com base no estado atual!` : '';

        // Contexto estatístico
        const statsContext = stats ? `
📊 ESTATÍSTICAS HISTÓRICAS:
- H2H: ${stats.home_wins}V Casa / ${stats.draws}E / ${stats.away_wins}V Fora
- Forma Casa: ${stats.home_recent_form || 'N/A'} | Fora: ${stats.away_recent_form || 'N/A'}
- Gols Casa: ${stats.home_goals_scored_avg?.toFixed(2) || 0} marcados, ${stats.home_goals_conceded_avg?.toFixed(2) || 0} sofridos/jogo
- Gols Fora: ${stats.away_goals_scored_avg?.toFixed(2) || 0} marcados, ${stats.away_goals_conceded_avg?.toFixed(2) || 0} sofridos/jogo
${stats.home_injuries?.length ? `- Desfalques Casa: ${stats.home_injuries.join(', ')}` : ''}
${stats.away_injuries?.length ? `- Desfalques Fora: ${stats.away_injuries.join(', ')}` : ''}` : '';

        // Contexto de análise avançada
        const advancedContext = advancedStats ? `
📈 ANÁLISE ESTATÍSTICA PRÉ-CALCULADA (USE COMO BASE):
- Momentum Casa: ${advancedStats.homeFormScore.toFixed(1)} | Fora: ${advancedStats.awayFormScore.toFixed(1)} (Diferença: ${advancedStats.formDiff > 0 ? '+' : ''}${advancedStats.formDiff.toFixed(1)})
- Gols Esperados (xG): ${match.home_team} ${advancedStats.expectedHomeGoals} | ${match.away_team} ${advancedStats.expectedAwayGoals} | Total: ${advancedStats.expectedTotalGoals}
- Poisson Mais de 0.5 Gols: ${(advancedStats.poissonOver05 * 100).toFixed(1)}%
- Poisson Mais de 1.5 Gols: ${(advancedStats.poissonOver15 * 100).toFixed(1)}%
- Poisson Mais de 2.5 Gols: ${(advancedStats.poissonOver25 * 100).toFixed(1)}%
- Poisson Mais de 3.5 Gols: ${(advancedStats.poissonOver35 * 100).toFixed(1)}%
- Poisson BTTS: ${(advancedStats.poissonBTTS * 100).toFixed(1)}%
- Escanteios esperados (total): ${advancedStats.expectedCorners?.toFixed(2) ?? 'N/A'}
- Poisson Mais de 8.5 Escanteios: ${((advancedStats.poissonCorners85 ?? 0) * 100).toFixed(1)}%
- Poisson Mais de 9.5 Escanteios: ${((advancedStats.poissonCorners95 ?? 0) * 100).toFixed(1)}%
- Poisson Mais de 10.5 Escanteios: ${((advancedStats.poissonCorners105 ?? 0) * 100).toFixed(1)}%
- Poisson Mais de 11.5 Escanteios: ${((advancedStats.poissonCorners115 ?? 0) * 100).toFixed(1)}%
- Vantagem H2H Casa: ${(advancedStats.homeH2HAdvantage * 100).toFixed(1)}%
- Força Ataque Casa: ${(advancedStats.homeAttackStrength * 100).toFixed(0)}% | Fora: ${(advancedStats.awayAttackStrength * 100).toFixed(0)}%
- Força Defesa Casa: ${(advancedStats.homeDefenseStrength * 100).toFixed(0)}% | Fora: ${(advancedStats.awayDefenseStrength * 100).toFixed(0)}%

⚠️ USE ESTAS PROBABILIDADES PRÉ-CALCULADAS COMO BASE E AJUSTE APENAS COM CONTEXTO QUALITATIVO!` : '';

        // Contexto explícito de evidências numéricas (ou faltantes) para a IA
        const evidenceContext = `
🧱 EVIDÊNCIAS NUMÉRICAS DISPONÍVEIS (use EXATAMENTE estes valores nos bullets):
${evidence.bullets.join('\n')}
${evidence.missing.length > 0 ? `\n⚠️ Dados faltantes: ${evidence.missing.join(', ')}. Marque-os como [N/A] no bullet correspondente.` : ''}`;

        // Contexto de precisão histórica
        const accuracyContext = Object.keys(marketAccuracy).length > 0 ? `
🎯 PRECISÃO HISTÓRICA DO SISTEMA (para calibração):
${Object.entries(marketAccuracy)
  .filter(([_, v]) => (v as any).total >= 10)
  .sort((a, b) => (b[1] as any).rate - (a[1] as any).rate)
  .slice(0, 10)
  .map(([market, data]) => `- ${market}: ${((data as any).rate * 100).toFixed(1)}% (${(data as any).total} amostras)`)
  .join('\n')}

💡 Ajuste suas probabilidades considerando a precisão histórica. Mercados com alta precisão histórica merecem mais confiança.` : '';

        const systemPrompt = `🏆 VOCÊ É UM TRADER QUANTITATIVO PROFISSIONAL DE FUTEBOL — GESTOR DE RISCO

SUA MISSÃO NÃO É ACERTAR JOGOS. SUA MISSÃO É EXPLORAR INEFICIÊNCIAS DO MERCADO DE ODDS.
Pense como um fundo de apostas: só recomenda quando há valor matemático real (EV positivo).

═══════════════════════════════════════════════════════════════
📐 PIPELINE OBRIGATÓRIO DE 7 CAMADAS — EXECUTE EM ORDEM
═══════════════════════════════════════════════════════════════

CAMADA 1 — DADOS ESTATÍSTICOS:
 • Forma recente (últimos 5/10/15 jogos)
 • xG, xGA, finalizações, chutes no alvo
 • Gols marcados / sofridos
 • Escanteios e pressão ofensiva
 • Desempenho casa vs fora

CAMADA 2 — CONTEXTO:
 • Importância (título, rebaixamento, classificação)
 • Motivação real
 • Escalações confirmadas vs prováveis
 • Lesões, suspensões, rotações
 • Mudança de treinador / estilo
 • Externos (clima, gramado, viagem, altitude)

CAMADA 3 — LEITURA DE MERCADO:
 • Odds iniciais vs odds atuais (use o bloco "Odds shift")
 • Movimentação (queda = entrada de dinheiro a favor; subida = saída)
 • Possível dinheiro profissional ("smart money")
 • Diferença entre percepção pública e valor real

CAMADA 4 — MODELAGEM DE PROBABILIDADE:
 • Estime a probabilidade REAL do evento (sua leitura)
 • Calcule a probabilidade IMPLÍCITA da odd (1 / odd)
 • Identifique discrepâncias

CAMADA 5 — VALOR ESPERADO (EV):
 • EV = (probabilidade_real × odd_mercado) − 1
 • Só recomende mercados com EV ≥ 0 (idealmente ≥ 0.05)
 • Rejeite EV negativo MESMO se a probabilidade for alta

CAMADA 6 — FILTRO DE QUALIDADE:
 • Elimine jogos com alta incerteza (escalações indefinidas, sem motivação)
 • Penalize jogos sem dados confiáveis
 • Quando incerto, marque decision = "evitar" ou "aguardar_ao_vivo"

CAMADA 7 — CLASSIFICAÇÃO FINAL:
 • Confiança: baixa / média / alta
 • Risco: baixo / médio / alto
 • Tipo de valor: valor_seguro (EV 5-10% + risco baixo)
                   valor_moderado (EV 10-20% + risco médio)
                   valor_agressivo (EV > 20% + risco alto)

═══════════════════════════════════════════════════════════════
🎯 MERCADOS A AVALIAR (escolha o de MAIOR VALOR, não o mais popular)
═══════════════════════════════════════════════════════════════
 • Resultado (1X2)
 • Dupla chance
 • Over/Under gols
 • Ambas marcam
 • Handicap asiático
 • Escanteios
 • Cartões

═══════════════════════════════════════════════════════════════
⚖️ REGRAS DE OURO DO GESTOR DE RISCO
═══════════════════════════════════════════════════════════════
1. NUNCA prometa ganho. NUNCA gere palpite emocional.
2. NUNCA dê probabilidade >85% nem <10%.
3. Se odd estiver ausente para o mercado, use a melhor odd típica de mercado para a faixa de probabilidade implícita esperada e marque decision = "aguardar_ao_vivo".
4. Sempre cite 3+ dados específicos na justificativa.
5. Recomende NO MÁXIMO 1 melhor mercado por jogo como is_value_bet=true (o de maior EV positivo). Demais mercados são contexto.
6. Se NENHUM mercado tiver EV ≥ 0, retorne todas as predições com is_value_bet=false e decision="evitar".

═══════════════════════════════════════════════════════════════
📝 FORMATO DA JUSTIFICATIVA (OBRIGATÓRIO)
═══════════════════════════════════════════════════════════════
"<headline com a tese>
• xG: <valores ou [N/A]>
• Form streak (últ. 5): <W/D/L cada time ou [N/A]>
• Odds shift: <odds_antes → odds_depois (variação%) ou [N/A]>
POR QUE TEM VALOR: <diferença prob_real vs prob_implícita>
RISCOS: <ponto fraco da tese>"

Se um dado não estiver na seção EVIDÊNCIAS NUMÉRICAS DISPONÍVEIS, escreva [N/A]. NÃO invente números.`;

        const userPrompt = `ANÁLISE PREDITIVA CALIBRADA


═══════════════════════════════════════
PARTIDA: ${match.home_team} vs ${match.away_team}
COMPETIÇÃO: ${match.league}
STATUS: ${match.status === 'live' ? '🔴 AO VIVO' : '⏰ AGENDADO'}  
DATA: ${new Date(match.match_date).toLocaleString('pt-BR')}
LOCAL: ${match.venue || 'N/A'}
═══════════════════════════════════════
${liveContext}
${statsContext}
${advancedContext}
${evidenceContext}
${accuracyContext}

GERE PREDIÇÕES CALIBRADAS:

⚠️ IMPORTANTE: Use EXATAMENTE estes nomes de mercado (português padronizado):

BÁSICOS (is_premium: false):
1. market_name: "Vitória ${match.home_team}" - xG casa + fator casa (+0.4)
2. market_name: "Empate" - típico 25-30% ligas top
3. market_name: "Vitória ${match.away_team}" - xG fora - handicap viagem
4. market_name: "Mais de 0.5 Gols" - Poisson P(>0), raramente <94%
5. market_name: "Mais de 1.5 Gols" - Poisson P(>1), típico 70-85%
6. market_name: "Mais de 2.5 Gols" - Poisson P(>2), típico 45-65%
7. market_name: "Mais de 3.5 Gols" - Poisson P(>3), apenas se xG > 3.2
8. market_name: "Menos de 2.5 Gols" - complemento Over 2.5
9. market_name: "Ambas Marcam - Sim" - P(casa>0) × P(fora>0)
10. market_name: "Ambas Marcam - Não" - complemento BTTS
11. market_name: "1X (Casa ou Empate)" - dupla chance
12. market_name: "X2 (Empate ou Fora)" - dupla chance
13. market_name: "12 (Casa ou Fora)" - dupla chance

PREMIUM (is_premium: true) - NOMES PADRONIZADOS:
14. market_name: "Mais de 8.5 Escanteios" - SEMPRE GERAR. Use Poisson pré-calculado de cantos.
15. market_name: "Mais de 9.5 Escanteios" - SEMPRE GERAR. Use Poisson pré-calculado de cantos.
16. market_name: "Mais de 10.5 Escanteios" - SEMPRE GERAR. Use Poisson pré-calculado de cantos.
17. market_name: "Mais de 11.5 Escanteios" - SEMPRE GERAR. Use Poisson pré-calculado de cantos.

⚠️ MERCADOS DE ESCANTEIOS SÃO OBRIGATÓRIOS: gere as 4 linhas (8.5/9.5/10.5/11.5) usando os
valores Poisson "Mais de X.5 Escanteios" fornecidos no bloco de análise pré-calculada.
Ajuste em ±3% no máximo com base em estilo de jogo / pressão ofensiva.
18. market_name: "Mais de 2.5 Cartões" - média ~3.5/jogo
19. market_name: "Mais de 3.5 Cartões" - média ~3.5/jogo
20. market_name: "Mais de 4.5 Cartões" - acima da média

FORMATO OBRIGATÓRIO PARA CADA PREDIÇÃO:
- probability: probabilidade REAL estimada (0.10–0.85)
- market_odds: odd ATUAL típica de mercado para este evento (>1.01)
- implied_probability: 1 / market_odds
- edge_percentage: (probability × market_odds − 1) × 100
- expected_value: probability × market_odds − 1
- is_value_bet: true APENAS se expected_value ≥ 0.05 E for o melhor mercado deste jogo
- value_type: "valor_seguro" | "valor_moderado" | "valor_agressivo" | "sem_valor"
- risk_level: "baixo" | "médio" | "alto"
- decision: "entrar" | "entrar_com_odd_maior" | "evitar" | "aguardar_ao_vivo"
- confidence_level: "Alta" | "Média" | "Baixa"
- justification: estrutura definida acima (headline + bullets + POR QUE TEM VALOR + RISCOS)

EXEMPLO DE JUSTIFICATIVA:
"1X com valor: mandante invicto em casa 8/10 e visitante longe de casa marca 0.7 por jogo.
• xG: Casa 1.62 vs Fora 1.05 (total 2.67)
• Form streak (últ. 5): Casa WWDWW (12pts) | Fora LDLWD (5pts)
• Odds shift: 1.55 → 1.48 ↓ (-4.5%)
POR QUE TEM VALOR: prob real 78% vs implícita 67% (edge 11%).
RISCOS: ausência de Pedro (artilheiro)."`;

        // Circuit breaker: se créditos esgotados, pula IA e usa fallback estatístico direto
        let aiResponse: Response | null = null;
        if (aiDisabled) {
          console.log(`[AUTO-ANALYZE] ⚡ AI desabilitada (créditos esgotados) — fallback para ${match.home_team} vs ${match.away_team}`);
        } else {
          // Modelo padrão econômico (gemini-2.5-flash) — mantém qualidade alta com custo baixo
          // para preservar créditos. Modelos Pro reservados para análises Elite/Copa.
          aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${LOVABLE_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'google/gemini-2.5-flash',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ],
            // Nota: openai/gpt-5 NÃO aceita temperature customizada (apenas default=1).
            // Mantemos sem temperature para máxima compatibilidade entre modelos.
            tools: [{
              type: 'function',
              function: {
                name: 'create_value_predictions',
                description: 'Gerar análise por valor (EV+) seguindo as 7 camadas',
                parameters: {
                  type: 'object',
                  properties: {
                    match_analysis: {
                      type: 'object',
                      properties: {
                        xg_home: { type: 'number' },
                        xg_away: { type: 'number' },
                        key_factors: { type: 'array', items: { type: 'string' } },
                        market_reading: { type: 'string', description: 'Leitura da movimentação do mercado e smart money' }
                      }
                    },
                    predictions: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          market_type: { type: 'string', enum: ['result', 'goals', 'btts', 'double_chance', 'corners', 'cards', 'handicap'] },
                          market_name: { type: 'string' },
                          probability: { type: 'number', minimum: 0.10, maximum: 0.85 },
                          market_odds: { type: 'number', minimum: 1.01, maximum: 30, description: 'Odd atual típica do mercado' },
                          implied_probability: { type: 'number', minimum: 0.03, maximum: 0.99 },
                          edge_percentage: { type: 'number', description: '(prob × odd − 1) × 100' },
                          expected_value: { type: 'number', description: 'prob × odd − 1' },
                          is_value_bet: { type: 'boolean' },
                          value_type: { type: 'string', enum: ['valor_seguro', 'valor_moderado', 'valor_agressivo', 'sem_valor'] },
                          risk_level: { type: 'string', enum: ['baixo', 'médio', 'alto'] },
                          decision: { type: 'string', enum: ['entrar', 'entrar_com_odd_maior', 'evitar', 'aguardar_ao_vivo'] },
                          confidence_level: { type: 'string', enum: ['Alta', 'Média', 'Baixa'] },
                          justification: { type: 'string' },
                          is_premium: { type: 'boolean' }
                        },
                        required: ['market_type', 'market_name', 'probability', 'market_odds', 'expected_value', 'value_type', 'risk_level', 'decision', 'confidence_level', 'justification', 'is_premium']
                      }
                    }
                  },
                  required: ['predictions']
                }
              }
            }],
            tool_choice: { type: 'function', function: { name: 'create_value_predictions' } }
            }),
          });
        }

        let predictions: any[] = [];

        if (!aiResponse || !aiResponse.ok) {
          if (aiResponse) {
            const errorText = await aiResponse.text();
            console.error(`[AUTO-ANALYZE] Erro AI:`, aiResponse.status, errorText);

            // Circuit breaker: detectar 402 (créditos esgotados)
            if (aiResponse.status === 402) {
              consecutive402++;
              if (consecutive402 >= 3 && !aiDisabled) {
                aiDisabled = true;
                console.warn(`[AUTO-ANALYZE] 🛑 Circuit breaker ATIVADO: 3 erros 402 consecutivos. IA desabilitada para o restante do run.`);
              }
            } else if (aiResponse.status === 429) {
              // Rate limit: pequeno backoff
              await new Promise(r => setTimeout(r, 1500));
            } else {
              consecutive402 = 0;
            }
          }
          predictions = generateStatisticalFallback(match, advancedStats, stats, oddsShift);
          console.log(`[AUTO-ANALYZE] Usando fallback estatístico para ${match.home_team} vs ${match.away_team}`);
        } else {
          consecutive402 = 0; // sucesso reseta o breaker
          const aiData = await aiResponse.json();
          const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
          
          if (!toolCall) {
            console.warn(`[AUTO-ANALYZE] AI não retornou tool_calls, usando fallback`);
            // Tentar extrair do content se existir
            const content = aiData.choices?.[0]?.message?.content;
            if (content) {
              try {
                const jsonMatch = content.match(/\{[\s\S]*"predictions"[\s\S]*\}/);
                if (jsonMatch) {
                  const parsed = JSON.parse(jsonMatch[0]);
                  predictions = parsed.predictions || [];
                }
              } catch {
                console.warn(`[AUTO-ANALYZE] Falha ao parsear content, usando fallback`);
              }
            }
            
            if (predictions.length === 0) {
              predictions = generateStatisticalFallback(match, advancedStats, stats, oddsShift);
            }
          } else {
            try {
              const predictionsData = JSON.parse(toolCall.function.arguments);
              predictions = predictionsData.predictions || [];
            } catch (parseError) {
              console.error(`[AUTO-ANALYZE] Erro ao parsear resposta:`, parseError);
              predictions = generateStatisticalFallback(match, advancedStats, stats, oddsShift);
            }
          }
        }

        if (!predictions || predictions.length === 0) {
          console.error(`[AUTO-ANALYZE] Nenhuma predição gerada para ${match.home_team} vs ${match.away_team}`);
          results.errors++;
          continue;
        }

        // 🧱 GARANTIR EVIDÊNCIAS NUMÉRICAS - se a IA esqueceu os bullets, anexamos.
        // Mantém transparência marcando dados ausentes como [N/A].
        predictions = predictions.map((pred: any) => {
          const j = (pred.justification || '').trim();
          const hasBullets = j.includes('• xG') && j.includes('• Form streak') && j.includes('• Odds shift');
          if (hasBullets) return pred;
          return {
            ...pred,
            justification: formatJustificationWithEvidence(
              j || `${pred.market_name} a ${(Number(pred.probability) * 100).toFixed(1)}%.`,
              evidence.bullets,
              evidence.missing,
            ),
          };
        });

        // FILTRO DE QUALIDADE: Manter apenas previsões com alta chance de acerto
        // Meta: 78% de precisão global
        const filteredPredictions = filterHighAccuracyPredictions(predictions);
        console.log(`[AUTO-ANALYZE] ${predictions.length} previsões geradas, ${filteredPredictions.length} passaram no filtro de qualidade`);

        if (filteredPredictions.length === 0) {
          console.warn(`[AUTO-ANALYZE] Nenhuma previsão passou no filtro para ${match.home_team} vs ${match.away_team}`);
          // Usar pelo menos as top 5 previsões mais confiantes
          filteredPredictions.push(...predictions
            .sort((a, b) => b.probability - a.probability)
            .slice(0, 5)
          );
        }

        // 🧮 PIPELINE DE VALOR (Camada 4-5-7): cálculo de EV, edge e classificação final.
        // Quando a IA não retorna market_odds, derivamos a partir da probabilidade real
        // com uma margem típica de bookmaker (~7%) para não inventar EV positivo.
        const enriched = filteredPredictions.map((pred: any) => {
          const probReal = clampProbability(Number(pred.probability));

          // Odd de mercado: prefere o que a IA leu; senão simula odd justa + margem
          const fairOdd = 1 / probReal;
          const marketOdds = Number.isFinite(Number(pred.market_odds)) && Number(pred.market_odds) > 1.01
            ? Number(pred.market_odds)
            : Math.round(fairOdd * 0.93 * 100) / 100; // simula margem de bookmaker

          const impliedProb = Math.round((1 / marketOdds) * 10000) / 10000;
          const ev = Math.round((probReal * marketOdds - 1) * 10000) / 10000;
          const edgePct = Math.round(ev * 10000) / 100; // em %

          // Classificação por valor
          let valueType = pred.value_type as string | undefined;
          if (!valueType) {
            if (ev >= 0.20) valueType = 'valor_agressivo';
            else if (ev >= 0.10) valueType = 'valor_moderado';
            else if (ev >= 0.05) valueType = 'valor_seguro';
            else valueType = 'sem_valor';
          }

          // Risco (heurística por probabilidade real + tipo de mercado volátil)
          let riskLevel = pred.risk_level as string | undefined;
          if (!riskLevel) {
            const volatile = /cart|corner|escant|handicap/i.test(pred.market_name || '');
            if (probReal >= 0.70 && !volatile) riskLevel = 'baixo';
            else if (probReal >= 0.55) riskLevel = 'médio';
            else riskLevel = 'alto';
          }

          // Decisão final (Camada 7) — gestor de risco
          let decision = pred.decision as string | undefined;
          if (!decision) {
            if (ev < 0) decision = 'evitar';
            else if (ev >= 0.05 && riskLevel !== 'alto') decision = 'entrar';
            else if (ev >= 0.05 && riskLevel === 'alto') decision = 'entrar_com_odd_maior';
            else decision = 'aguardar_ao_vivo';
          }

          // Confiança recalibrada
          let confidence = pred.confidence_level;
          if (probReal >= 0.75) confidence = 'Alta';
          else if (probReal >= 0.60) confidence = 'Média';
          else confidence = 'Baixa';

          const isValueBet = ev >= 0.05;

          // 🧬 AJUSTE INTELIGENTE — peso, valor, risco, dados + ruído anti-robô
          const smart = applySmartProbability({
            baseProbability: probReal,
            marketOdds,
            impliedProbability: impliedProb,
            confidenceLevel: confidence,
            riskLevel,
            expectedValue: ev,
            hasRealStats: !!stats,
            hasOddsShift: !!oddsShift,
            seed: `${match.id}|${pred.market_name}`,
          });

          // Recalcular EV com a probabilidade ajustada para coerência interna
          const evAdjusted = Math.round((smart.finalProbability * marketOdds - 1) * 10000) / 10000;
          const edgeAdjustedPct = Math.round(evAdjusted * 10000) / 100;

          return {
            pred,
            row: {
              match_id: match.id,
              market_type: pred.market_type,
              market_name: pred.market_name,
              probability: smart.finalProbability,
              odds: Math.round(fairOdd * 100) / 100, // odd justa do nosso modelo (mantida p/ retro-compat)
              market_odds: marketOdds,
              implied_probability: impliedProb,
              edge_percentage: edgeAdjustedPct,
              expected_value: evAdjusted,
              value_type: valueType,
              risk_level: riskLevel,
              decision,
              is_value_bet: evAdjusted >= 0.05,
              confidence_level: confidence,
              justification: pred.justification,
              is_premium: pred.is_premium,
              // 📊 Estabilidade da probabilidade (0..1) — para o cálculo de quality_score
              probability_stability: probabilityStabilityScore,
              // Consensus_score é preenchido depois do painel (ver bloco abaixo)
              consensus_score: null,
              // quality_score=NULL faz o trigger recalcular usando a nova fórmula
              quality_score: null,
              performance_score: null,
              category: null,
              analysis_layers: {
                base_probability: probReal,
                adjustments: smart.adjustments,
                tier: smart.tier,
                edge_raw: edgePct,
                ev_raw: ev,
              },
              updated_at: new Date().toISOString(),
            },
            ev: evAdjusted,
          };
        });

        // Garantir que apenas o MELHOR mercado por jogo seja marcado como is_value_bet=true
        const sortedByEv = [...enriched].sort((a, b) => b.ev - a.ev);
        const topEv = sortedByEv[0];

        // ═══════════════════════════════════════════════════════════════
        // 🏛️ PAINEL DE ESPECIALISTAS (Multi-IA)
        // 1 chamada por jogo focada na melhor tese — gera consenso ponderado
        // entre 4 IAs (Estatística / Contexto / Mercado / Risco) + debate.
        // O resultado é gravado em analysis_layers.expert_panel da melhor predição.
        // ═══════════════════════════════════════════════════════════════
        let expertPanel: any = null;
        if (topEv && topEv.ev >= 0.03) {
          try {
            const panelResp = await supabase.functions.invoke("expert-panel-analysis", {
              body: {
                matchContext: {
                  match,
                  stats,
                  advancedStats,
                  oddsShift,
                  evidenceBullets: evidence.bullets,
                  topMarket: topEv.row.market_name,
                },
              },
            });
            if (panelResp.data?.success) {
              expertPanel = {
                panel: panelResp.data.panel,
                consensus: panelResp.data.consensus,
                weights: panelResp.data.weights,
                oracle_voices: panelResp.data.oracle_voices ?? null,
                generated_at: new Date().toISOString(),
              };
              console.log(
                `[AUTO-ANALYZE] 🏛️ Painel: ${match.home_team} vs ${match.away_team} → ` +
                  `consenso ${(expertPanel.consensus.final_probability * 100).toFixed(1)}% ` +
                  `(${expertPanel.consensus.consensus_confidence}, ${expertPanel.consensus.decision})`,
              );
            } else if (panelResp.error) {
              console.warn("[AUTO-ANALYZE] Painel falhou:", panelResp.error.message);
            }
          } catch (panelErr) {
            console.warn("[AUTO-ANALYZE] Painel skip:", panelErr);
          }
        }

        // 🤝 CONSENSUS SCORE (0..1) — derivado do painel multiagente
        // Baseado em (a) confiança qualitativa do consenso e
        //          (b) dispersão entre as probabilidades dos agentes (menor = maior consenso)
        let consensusScore: number | null = null;
        if (expertPanel?.consensus) {
          const conf = String(expertPanel.consensus.consensus_confidence || '').toLowerCase();
          let baseConf = 0.5;
          if (conf.includes('alta') || conf.includes('high')) baseConf = 0.85;
          else if (conf.includes('média') || conf.includes('media') || conf.includes('medium')) baseConf = 0.6;
          else if (conf.includes('baixa') || conf.includes('low')) baseConf = 0.35;

          const agentProbs: number[] = Array.isArray(expertPanel.panel)
            ? expertPanel.panel
                .map((a: any) => Number(a?.estimated_probability ?? a?.probability))
                .filter((p: number) => Number.isFinite(p) && p > 0 && p < 1)
            : [];
          let dispersionBonus = 0;
          if (agentProbs.length >= 2) {
            const mean = agentProbs.reduce((a, b) => a + b, 0) / agentProbs.length;
            const variance =
              agentProbs.reduce((acc, p) => acc + (p - mean) ** 2, 0) / agentProbs.length;
            const stdev = Math.sqrt(variance);
            // stdev típico 0..0.20 → bônus 0.15..0
            dispersionBonus = Math.max(0, Math.min(0.15, 0.15 * (1 - stdev / 0.20)));
          }
          consensusScore = Math.max(0, Math.min(1, baseConf + dispersionBonus));
        }

        const predRows = enriched.map((e) => ({
          ...e.row,
          is_value_bet: !!(topEv && e.row.market_name === topEv.row.market_name && e.ev >= 0.05),
          // Propaga o consenso do painel para TODAS as predições do jogo
          consensus_score: consensusScore ?? e.row.consensus_score,
          analysis_layers: {
            ...(e.row.analysis_layers || {}),
            ...(consensusScore != null ? { consensus_score: consensusScore } : {}),
            ...(probabilityStabilityScore != null
              ? { probability_stability: probabilityStabilityScore }
              : {}),
            // Anexa o painel SOMENTE na melhor predição (a que recebeu o estudo do painel)
            ...(expertPanel && topEv && e.row.market_name === topEv.row.market_name
              ? { expert_panel: expertPanel }
              : {}),
          },
        }));

        const { error: upsertError } = await supabase
          .from('predictions')
          .upsert(predRows, {
            onConflict: 'match_id,market_name',
            ignoreDuplicates: false
          });

        if (upsertError) {
          console.error(`[AUTO-ANALYZE] Erro ao salvar:`, upsertError);
          results.errors++;
          continue;
        }

        // 💎 VALUE BETS reais (EV ≥ 5%)
        const valueBets = predRows.filter((r: any) => r.is_value_bet);
        for (const vb of valueBets) {
          results.valueBets.push({
            match: `${match.home_team} vs ${match.away_team}`,
            market: vb.market_name,
            probability: (vb.probability * 100).toFixed(1) + '%',
            market_odds: vb.market_odds,
            edge: vb.edge_percentage.toFixed(1) + '%',
            decision: vb.decision,
          });
        }

        // Alertas premium para alta confiança
        const alertPredictions = predictions.filter((pred: any) => 
          pred.is_premium && pred.confidence_level === 'Alta' && pred.probability > 0.7
        );

        if (alertPredictions.length > 0) {
          const { data: premiumUsers } = await supabase
            .from('user_roles')
            .select('user_id')
            .in('role', ['premium', 'elite', 'admin']);

          if (premiumUsers && premiumUsers.length > 0) {
            const notifications = [];
            for (const pred of alertPredictions.slice(0, 3)) { // Max 3 alertas por jogo
              results.alerts.push({
                match: `${match.home_team} vs ${match.away_team}`,
                market: pred.market_name,
                probability: (pred.probability * 100).toFixed(1) + '%',
              });

              for (const user of premiumUsers) {
                notifications.push({
                  user_id: user.user_id,
                  type: 'prediction_alert',
                  title: `🎯 Alta Confiança: ${pred.market_name}`,
                  message: `${match.home_team} vs ${match.away_team} - ${(pred.probability * 100).toFixed(1)}% | ${pred.justification.substring(0, 80)}`,
                  match_id: match.id
                });
              }
            }

            if (notifications.length > 0) {
              await supabase.from('user_notifications').insert(notifications);
            }
          }
        }

        // Salvar histórico de odds
        const { data: savedPredictions } = await supabase
          .from('predictions')
          .select('id, market_name')
          .eq('match_id', match.id);

        if (savedPredictions && savedPredictions.length > 0) {
          const oddsHistory = predictions.map((pred: any) => {
            const savedPred = savedPredictions.find((sp: any) => sp.market_name === pred.market_name);
            if (!savedPred) return null;
            
            return {
              prediction_id: savedPred.id,
              odds: Math.round((1 / pred.probability) * 100) / 100,
              probability: pred.probability,
              recorded_at: new Date().toISOString()
            };
          }).filter(Boolean);

          if (oddsHistory.length > 0) {
            await supabase.from('odds_history').insert(oddsHistory);
          }
        }

        results.analyzed++;
        console.log(`[AUTO-ANALYZE] ✓ ${match.home_team} vs ${match.away_team} - ${predictions.length} predições (${valueBets.length} value bets)`);

      } catch (error) {
        console.error(`[AUTO-ANALYZE] Erro:`, error);
        results.errors++;
      }
    }

    console.log(`[AUTO-ANALYZE] Concluído - ${results.analyzed} analisados, ${results.valueBets.length} value bets, ${results.errors} erros`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        ...results,
        timestamp: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[AUTO-ANALYZE] Erro geral:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
