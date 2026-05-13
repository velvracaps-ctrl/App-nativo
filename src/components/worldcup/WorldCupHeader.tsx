import { WCPinIcon } from "@/components/icons/WorldCupIcons";
import { WorldCupThemeToggle } from "@/components/worldcup/WorldCupThemeToggle";

/**
 * Hero editorial do Modo Copa.
 * - Tipografia grande e única identidade visual da Copa
 * - Sem countdown (esse fica somente no card "Próximo Jogo" para evitar duplicação)
 * - Sem mascote/PNG decorativo; respeita iconografia 1.5px monoline do app
 * - Host countries como chips horizontais (USA · CAN · MEX)
 */
export const WorldCupHeader = () => {
  const hosts = [
    { code: "USA", label: "Estados Unidos" },
    { code: "CAN", label: "Canadá" },
    { code: "MEX", label: "México" },
  ];

  return (
    <section
      aria-label="Copa do Mundo 2026"
      className="relative overflow-hidden rounded-2xl border border-border/40 bg-gradient-to-br from-primary/[0.06] via-background to-background p-5 w-full"
    >
      {/* Linha decorativa lateral em emerald (acento único) */}
      <div aria-hidden="true" className="absolute left-0 top-5 bottom-5 w-[3px] rounded-full bg-primary/60" />

      {/* Toggle de tema (claro/escuro) — Modo Copa */}
      <WorldCupThemeToggle className="absolute top-4 right-4" />

      <div className="pl-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/80">
          FIFA World Cup
        </p>
        <h1 className="mt-1 pr-20 text-2xl md:text-3xl font-bold leading-tight text-foreground">
          Copa 2026
        </h1>
        <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
          <WCPinIcon className="h-3 w-3" size={12} />
          11 jun — 19 jul · 48 seleções · 104 jogos
        </p>

        {/* Host countries */}
        <div className="mt-4 flex items-center gap-2">
          {hosts.map((h) => (
            <div
              key={h.code}
              title={h.label}
              className="inline-flex items-center justify-center h-7 px-2.5 rounded-md bg-muted/40 border border-border/40 font-mono text-[11px] font-semibold tracking-wider text-foreground/90"
            >
              {h.code}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
