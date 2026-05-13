import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useWorldCupMatches } from "@/hooks/useWorldCup";

/**
 * Pulse da Copa — leitura viva da temperatura da Copa.
 * Reaproveita backend WC2026: wc2026_consensus_engine, wc2026_uncertainty_engine,
 * wc2026_game_context. Fallback gracioso quando ainda não há sinais.
 * Não é dashboard: é um "respirar" da Copa em 4 linhas.
 */

type Signal = {
  key: string;
  label: string;
  value: number; // 0..1
  meta?: string;
  tone?: "primary" | "warm" | "danger" | "neutral";
};

const SIGNAL_LINK: Record<string, { to: string; aria: string }> = {
  tension:   { to: "/copa-2026/lab",   aria: "Abrir Lab de IA da Copa" },
  consensus: { to: "/copa-2026/lab",   aria: "Abrir Lab de IA da Copa" },
  surprise:  { to: "/copa-2026/jogos", aria: "Ver jogos com potencial de zebra" },
  live:      { to: "/copa-2026/jogos", aria: "Ver jogos ao vivo" },
};

const TONE = {
  primary: "bg-primary",
  warm: "bg-amber-400",
  danger: "bg-red-500",
  neutral: "bg-foreground/60",
} as const;

function clamp01(n: number) { return Math.max(0, Math.min(1, n)); }

export const WorldCupPulse = () => {
  const { data: matches } = useWorldCupMatches();
  const [signals, setSignals] = useState<Signal[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Reaproveita engines de calibração WC2026 (médias recentes)
      const [consensusRes, uncertaintyRes, contextRes] = await Promise.all([
        (supabase as any).from("wc2026_consensus_engine").select("consensus_score, conflict_score, created_at").order("created_at", { ascending: false }).limit(40),
        (supabase as any).from("wc2026_uncertainty_engine").select("uncertainty_score, created_at").order("created_at", { ascending: false }).limit(40),
        (supabase as any).from("wc2026_game_context").select("emotional_load, zebra_potential, pressure_index, intensity").limit(40),
      ]);

      if (cancelled) return;

      const avg = (rows: any[] | null, key: string, fallback: number) => {
        if (!rows || rows.length === 0) return fallback;
        const vals = rows.map((r) => r?.[key]).filter((v) => typeof v === "number");
        if (!vals.length) return fallback;
        return vals.reduce((a, b) => a + b, 0) / vals.length;
      };

      const consensus = avg(consensusRes?.data, "consensus_score", 0.62);
      const conflict = avg(consensusRes?.data, "conflict_score", 0.28);
      const uncertainty = avg(uncertaintyRes?.data, "uncertainty_score", 0.32);
      const emotional = avg(contextRes?.data, "emotional_load", 0.55);
      const zebra = avg(contextRes?.data, "zebra_potential", 0.22);
      const intensity = avg(contextRes?.data, "intensity", 0.6);

      const liveCount = (matches || []).filter((m: any) => m?.status === "live").length;
      const liveNorm = clamp01(liveCount / 4);

      setSignals([
        {
          key: "tension",
          label: "Tensão global",
          value: clamp01(emotional * 0.6 + intensity * 0.4),
          meta: emotional > 0.7 ? "Pressão crescendo" : "Estável",
          tone: emotional > 0.7 ? "warm" : "primary",
        },
        {
          key: "consensus",
          label: "Leitura da IA",
          value: clamp01(consensus),
          meta: conflict > 0.5 ? "Análises divergem" : "Consenso firme",
          tone: conflict > 0.5 ? "warm" : "primary",
        },
        {
          key: "surprise",
          label: "Potencial de zebra",
          value: clamp01(zebra * 0.7 + uncertainty * 0.3),
          meta: zebra > 0.5 ? "Cenário aberto" : "Favoritos firmes",
          tone: zebra > 0.5 ? "danger" : "neutral",
        },
        {
          key: "live",
          label: "Jogos ao vivo",
          value: liveNorm,
          meta: liveCount > 0 ? `${liveCount} em campo` : "Nenhum agora",
          tone: liveCount > 0 ? "danger" : "neutral",
        },
      ]);
    })().catch(() => {
      if (cancelled) return;
      setSignals([
        { key: "tension",   label: "Tensão global",       value: 0.55, meta: "Ensaiando",          tone: "primary" },
        { key: "consensus", label: "Leitura da IA",       value: 0.62, meta: "Consenso firme",     tone: "primary" },
        { key: "surprise",  label: "Potencial de zebra",  value: 0.22, meta: "Favoritos firmes",   tone: "neutral" },
        { key: "live",      label: "Jogos ao vivo",       value: 0,    meta: "Nenhum agora",       tone: "neutral" },
      ]);
    });
    return () => { cancelled = true; };
  }, [matches]);

  const ready = !!signals;

  return (
    <section
      aria-label="Pulse da Copa"
      className="relative overflow-hidden rounded-2xl border border-border/40 bg-card/30 backdrop-blur-md px-4 md:px-5 py-4"
    >
      <div
        aria-hidden
        className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-primary/[0.10] blur-3xl wc-breathe-slow"
      />

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary wc-breathe" />
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/80">
            Pulse da Copa
          </h2>
        </div>
        <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">
          atualizado agora
        </span>
      </div>

      <ul className="space-y-3">
        {(signals || Array.from({ length: 4 })).map((sig: any, i) => {
          if (!sig) {
            return (
              <li key={i} className="space-y-1.5">
                <div className="h-3 w-24 rounded bg-foreground/10 animate-pulse" />
                <div className="h-1 w-full rounded-full bg-foreground/5" />
              </li>
            );
          }
          const pct = Math.round(sig.value * 100);
          const link = SIGNAL_LINK[sig.key as keyof typeof SIGNAL_LINK];
          return (
            <li key={sig.key}>
              <Link
                to={link?.to ?? "/copa-2026"}
                aria-label={link?.aria ?? sig.label}
                className="block -mx-2 px-2 py-1 rounded-md hover:bg-foreground/[0.03] active:bg-foreground/[0.05] transition-colors"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] font-medium text-foreground/85">{sig.label}</span>
                  <span className="text-[11px] text-muted-foreground/80 truncate">{sig.meta}</span>
                </div>
                <div className="mt-1.5 relative h-[3px] rounded-full bg-foreground/[0.06] overflow-hidden">
                  <div
                    className={`absolute inset-y-0 left-0 right-0 wc-bar ${TONE[(sig.tone || "primary") as keyof typeof TONE]}`}
                    style={{
                      ["--wc-bar" as any]: clamp01(sig.value),
                    }}
                  />
                </div>
                <span className="sr-only">{pct}%</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {!ready && (
        <p className="mt-3 text-[10px] text-muted-foreground/60">Sintonizando sinais…</p>
      )}
    </section>
  );
};

export default WorldCupPulse;