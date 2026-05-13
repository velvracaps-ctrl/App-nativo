import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useWorldCupMatches } from "@/hooks/useWorldCup";
import { FlagBadge } from "@/components/worldcup/FlagBadge";
import { WorldCupThemeToggle } from "@/components/worldcup/WorldCupThemeToggle";
import { WCChevronRightIcon, WCClockIcon, WCPinIcon } from "@/components/icons/WorldCupIcons";
import { supabase } from "@/integrations/supabase/client";
import { getCachedNarrative, setCachedNarrative, LIVE_TTL_MS } from "@/lib/worldcup/narrativeCache";

/**
 * Hero cinematográfico do Modo Copa 2026.
 * Substitui o bloco "NextMatch + Header" por uma única peça emocional, viva e profunda.
 * Camadas:
 *  - fundo: gradient base + halo radial animado (estádio à noite)
 *  - overlay: noise sutil + linha emerald vertical
 *  - conteúdo: eyebrow, headline shimmer, narrativa do dia, countdown slim, jogo destaque
 */

const COPA_START = new Date("2026-06-11T20:00:00Z").getTime();

const NARRATIVES = [
  "O planeta começa a sintonizar na mesma frequência.",
  "Cada seleção entra em modo silencioso de preparação.",
  "A pressão dos torcedores já se move pelas três sedes.",
  "Os bastidores ficam mais barulhentos que o gramado.",
  "Cada treino vira manchete. Cada lesão, geopolítica.",
  "É o último ensaio antes do palco maior do esporte.",
];

type GameContext = {
  primary_type?: string;
  intensity?: number;
  emotional_load?: number;
  pressure_index?: number;
  zebra_potential?: number;
  tactical_complexity?: number;
  knockout?: boolean;
  rivalry?: boolean;
};

/** Deriva uma frase contextual a partir do contexto classificado pela IA. */
function narrativeFromContext(ctx: GameContext, home?: string, away?: string): string | null {
  if (!ctx) return null;
  const teams = home && away ? `${home} × ${away}` : "o próximo confronto";
  const heat = Math.max(ctx.intensity ?? 0, ctx.emotional_load ?? 0, ctx.pressure_index ?? 0);
  if (ctx.knockout && heat >= 0.8) return `Mata-mata em ${teams}. Não existe amanhã.`;
  if (ctx.rivalry) return `Rivalidade em ${teams}. O jogo começa antes do apito.`;
  if ((ctx.zebra_potential ?? 0) >= 0.6) return `A Copa avisa: ${teams} tem cheiro de zebra.`;
  switch (ctx.primary_type) {
    case "caotico":     return `Leitura caótica em ${teams}. A IA pede cautela.`;
    case "emocional":   return `Carga emocional alta em ${teams}.`;
    case "pressao":     return `A pressão se acumula sobre ${teams}.`;
    case "fisico":      return `Confronto físico esperado em ${teams}.`;
    case "tecnico":     return `Duelo técnico: ${teams} disputado nos detalhes.`;
    case "defensivo":   return `Padrão defensivo previsto para ${teams}.`;
    case "ofensivo":    return `Cenário ofensivo em ${teams}. Gols à vista.`;
    case "equilibrado": return `Equilíbrio absoluto em ${teams}.`;
    case "mata_mata":   return `Mata-mata em ${teams}. Erro custa a Copa.`;
    case "fase_grupos": return `Fase de grupos: ${teams} vale tabela.`;
    case "classico":    return `Clássico mundial: ${teams}.`;
    default:            return heat >= 0.7 ? `Tensão crescente em ${teams}.` : null;
  }
}

function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, target - now);
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return { d, h, m, s, done: diff === 0 };
}

const Unit = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center min-w-[44px]">
    <span className="text-xl md:text-2xl font-semibold tabular-nums text-foreground leading-none tracking-tight">
      {String(value).padStart(2, "0")}
    </span>
    <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.18em] text-muted-foreground/70">
      {label}
    </span>
  </div>
);

export const WorldCupCinematicHero = () => {
  const { data: matches } = useWorldCupMatches();
  const { d, h, m, s, done } = useCountdown(COPA_START);

  // Narrativa do dia — fallback rotativo estável por dia
  const fallbackNarrative = useMemo(() => {
    const day = Math.floor(Date.now() / 86_400_000);
    return NARRATIVES[day % NARRATIVES.length];
  }, []);

  // Jogo destaque: ao vivo > próximo
  const featured = useMemo(() => {
    if (!matches || matches.length === 0) return null;
    return (
      matches.find((mt: any) => mt.status === "live") ||
      matches.find((mt: any) => mt.status === "upcoming" || mt.status === "scheduled") ||
      matches[0]
    );
  }, [matches]);

  // Narrativa contextual — chama wc2026-classify-game-context para o jogo destaque
  const [contextNarrative, setContextNarrative] = useState<string | null>(null);
  useEffect(() => {
    if (!featured?.id) return;
    // 1) Tenta cache local primeiro (24h padrão, 30min se ao vivo)
    const cached = getCachedNarrative(featured.id);
    if (cached) {
      setContextNarrative(cached);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("wc2026-classify-game-context", {
          body: {
            match_id: featured.id,
            match: {
              home_team: featured.home_team?.name,
              away_team: featured.away_team?.name,
              round: (featured as any).round || (featured as any).phase || (featured as any).stage,
            },
          },
        });
        if (cancelled || error || !data?.context) return;
        const phrase = narrativeFromContext(
          data.context as GameContext,
          featured.home_team?.name,
          featured.away_team?.name,
        );
        if (phrase) {
          setContextNarrative(phrase);
          setCachedNarrative(
            featured.id,
            phrase,
            featured.status === "live" ? LIVE_TTL_MS : undefined,
          );
        }
      } catch {
        /* silencia — mantém fallback */
      }
    })();
    return () => { cancelled = true; };
  }, [featured?.id, featured?.status]);

  const narrative = contextNarrative || fallbackNarrative;

  const featuredTime = featured?.match_date
    ? new Date(featured.match_date).toLocaleString("pt-BR", {
        day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
      })
    : null;

  return (
    <section
      aria-label="Copa do Mundo 2026"
      className="relative isolate overflow-hidden rounded-3xl border border-border/40 bg-background"
    >
      {/* CAMADA 1 — fundo base */}
      <div
        aria-hidden
        className="absolute inset-0 -z-30 bg-gradient-to-br from-primary/[0.08] via-background to-background"
      />
      {/* CAMADA 2 — halo radial animado (luz de estádio) */}
      <div
        aria-hidden
        className="absolute -z-20 inset-0 wc-glow-pan opacity-60"
        style={{
          background:
            "radial-gradient(45% 35% at 30% 30%, hsl(var(--primary) / 0.22), transparent 70%), radial-gradient(40% 30% at 75% 70%, hsl(45 90% 55% / 0.10), transparent 70%)",
        }}
      />
      {/* CAMADA 3 — grain / texture sutil */}
      <div
        aria-hidden
        className="absolute -z-10 inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "radial-gradient(hsl(var(--foreground)) 0.5px, transparent 0.5px)",
          backgroundSize: "3px 3px",
        }}
      />
      {/* CAMADA 4 — acento vertical emerald */}
      <div
        aria-hidden
        className="absolute left-0 top-6 bottom-6 w-[2px] rounded-full bg-gradient-to-b from-transparent via-primary/70 to-transparent"
      />

      <WorldCupThemeToggle className="absolute top-4 right-4 z-10" />

      <div className="relative px-5 md:px-8 pt-6 md:pt-8 pb-5 md:pb-7">
        {/* eyebrow */}
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary wc-breathe" />
          <p className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em] text-primary/80">
            FIFA World Cup · 11 jun → 19 jul
          </p>
        </div>

        {/* headline */}
        <h1 className="mt-2 pr-16 text-[34px] md:text-[44px] leading-[0.95] font-bold tracking-tight">
          <span className="wc-shimmer-text">Copa 2026</span>
        </h1>

        {/* narrativa do dia */}
        <p className="mt-3 max-w-[34ch] text-[13px] md:text-[14px] leading-snug text-foreground/75 italic">
          “{narrative}”
        </p>

        {/* countdown slim */}
        {!done && (
          <div className="mt-5 flex items-end gap-4 md:gap-6 border-t border-border/30 pt-4">
            <Unit value={d} label="Dias" />
            <span className="text-foreground/20 text-xl pb-4 leading-none">·</span>
            <Unit value={h} label="Horas" />
            <span className="text-foreground/20 text-xl pb-4 leading-none">·</span>
            <Unit value={m} label="Min" />
            <span className="text-foreground/20 text-xl pb-4 leading-none">·</span>
            <Unit value={s} label="Seg" />
          </div>
        )}

        {/* hosts */}
        <p className="mt-4 text-[11px] text-muted-foreground/80 flex items-center gap-2">
          <WCPinIcon className="h-3 w-3" size={12} />
          <span>Estados Unidos · Canadá · México</span>
          <span className="text-foreground/30">·</span>
          <span>48 seleções · 104 jogos</span>
        </p>

        {/* featured match */}
        {featured && (
          <Link
            to="/copa-2026/jogos"
            aria-label={`Jogo destaque: ${featured.home_team?.name || "TBD"} contra ${featured.away_team?.name || "TBD"}`}
            className="group mt-5 flex items-center gap-3 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-md px-3.5 py-3 transition-all hover:bg-card/70 active:scale-[0.99]"
          >
            <div className="flex items-center -space-x-2">
              <FlagBadge code={featured.home_team?.code} emoji={featured.home_team?.flag_emoji} size="sm" />
              <FlagBadge code={featured.away_team?.code} emoji={featured.away_team?.flag_emoji} size="sm" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-primary/80">
                  {featured.status === "live" ? "Ao vivo agora" : "Jogo destaque"}
                </span>
                {featured.status === "live" && (
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 wc-breathe" />
                )}
              </div>
              <p className="text-sm font-semibold text-foreground truncate">
                {featured.home_team?.name || "TBD"} <span className="text-foreground/40">×</span>{" "}
                {featured.away_team?.name || "TBD"}
              </p>
              {featuredTime && (
                <p className="text-[11px] text-muted-foreground/80 flex items-center gap-1 mt-0.5">
                  <WCClockIcon className="h-3 w-3" size={12} />
                  {featuredTime}
                  {featured.venue && <span className="truncate"> · {featured.venue}</span>}
                </p>
              )}
            </div>
            <WCChevronRightIcon
              className="h-4 w-4 text-muted-foreground/50 group-hover:text-foreground/80 transition-colors shrink-0"
              size={16}
            />
          </Link>
        )}
      </div>
    </section>
  );
};

export default WorldCupCinematicHero;