import { Dispatch, SetStateAction } from "react";

export type ConfidenceViewMode = "per_pick" | "accumulated";

interface Props {
  mode: ConfidenceViewMode;
  onChange: Dispatch<SetStateAction<ConfidenceViewMode>> | ((m: ConfidenceViewMode) => void);
  className?: string;
  showHint?: boolean;
}

/**
 * Toggle padrão "Por pick | Acumulado" — usado em todas as telas de combos/mix
 * para manter consistência visual e evitar confusão entre confiança individual
 * e confiança da múltipla.
 */
export function ConfidenceViewToggle({ mode, onChange, className = "", showHint = true }: Props) {
  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label="Modo de visualização de confiança"
        className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-muted/30 border border-border/40"
      >
        {(
          [
            { key: "per_pick", label: "Por pick", hint: "Confiança jogo a jogo" },
            { key: "accumulated", label: "Acumulado", hint: "Confiança da múltipla" },
          ] as const
        ).map((opt) => {
          const active = mode === opt.key;
          return (
            <button
              key={opt.key}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.key)}
              className={`px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                active
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title={opt.hint}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {showHint && (
        <p className="text-[10px] text-muted-foreground mt-1">
          {mode === "per_pick"
            ? "Mostra a confiança individual de cada seleção (sem multiplicar)."
            : "Mostra a confiança do múltiplo inteiro (probabilidades multiplicadas)."}
        </p>
      )}
    </div>
  );
}