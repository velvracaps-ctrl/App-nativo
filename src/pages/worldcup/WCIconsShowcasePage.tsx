import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import {
  WORLD_CUP_INTELLIGENCE_ICONS,
} from "@/components/icons/WorldCupIntelligenceIcons";

/**
 * Showcase oficial do Intelligence Icon Language — Modo Copa 2026.
 * Apresenta os 24 ícones do sistema em três escalas e três contextos
 * (núcleo, halo e tile premium), reforçando o DNA visual compartilhado.
 */
const WCIconsShowcasePage = () => {
  return (
    <WorldCupPageShell
      title="Intelligence Icons"
      subtitle="Sistema visual exclusivo · Modo Copa 2026"
    >
      <header className="mb-6 space-y-1">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Icon language · v1.0
        </p>
        <h2 className="text-lg font-semibold text-foreground">
          24 símbolos. 1 DNA visual.
        </h2>
        <p className="text-[12px] text-muted-foreground leading-relaxed">
          Construídos sobre grid radial 24×24, stroke 1.5, currentColor.
          Pensados para escala, animação e profundidade — sem ruído.
        </p>
      </header>

      {/* Tile premium — preview "operating system" */}
      <section className="mb-8">
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-3">
          Tile premium
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {WORLD_CUP_INTELLIGENCE_ICONS.map(({ id, label, Icon }) => (
            <div
              key={`tile-${id}`}
              className="relative aspect-square rounded-2xl border border-border/40 bg-gradient-to-br from-card/80 via-card/40 to-background/60 backdrop-blur-md flex flex-col items-center justify-center gap-1.5 overflow-hidden"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,hsl(var(--primary)/0.10),transparent_60%)] pointer-events-none" />
              <Icon className="text-primary" size={32} />
              <span className="text-[9px] text-muted-foreground/80 text-center px-1 leading-tight">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Tabela de escalas */}
      <section className="mb-8">
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-3">
          Escala · 16 / 20 / 28
        </p>
        <div className="rounded-xl border border-border/40 divide-y divide-border/30 overflow-hidden">
          {WORLD_CUP_INTELLIGENCE_ICONS.map(({ id, label, Icon }) => (
            <div
              key={`row-${id}`}
              className="flex items-center gap-4 px-3 py-2.5 hover:bg-card/40 transition-colors"
            >
              <div className="flex items-center gap-3 w-20 shrink-0">
                <Icon className="text-foreground/70" size={16} />
                <Icon className="text-foreground" size={20} />
              </div>
              <Icon className="text-primary" size={28} />
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-medium text-foreground truncate">
                  {label}
                </p>
                <p className="text-[10px] font-mono text-muted-foreground/70 truncate">
                  WCI{id.split("-").map(s => s[0].toUpperCase() + s.slice(1)).join("")}Icon
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Halo / aura state */}
      <section className="mb-4">
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-3">
          Estado ativo · halo
        </p>
        <div className="grid grid-cols-4 xs:grid-cols-6 gap-3">
          {WORLD_CUP_INTELLIGENCE_ICONS.map(({ id, Icon }) => (
            <div
              key={`halo-${id}`}
              className="relative h-14 rounded-xl border border-primary/30 bg-primary/[0.06] flex items-center justify-center"
            >
              <div className="absolute inset-0 rounded-xl shadow-[0_0_24px_-6px_hsl(var(--primary)/0.45)] pointer-events-none" />
              <Icon className="text-primary" size={22} />
            </div>
          ))}
        </div>
      </section>
    </WorldCupPageShell>
  );
};

export default WCIconsShowcasePage;