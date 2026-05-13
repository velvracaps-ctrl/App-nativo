import { formatRelativeTime } from "@/hooks/useToolCache";

/**
 * Mostra um selo discreto quando a ferramenta está exibindo o último
 * resultado em cache (a busca atual veio vazia).
 */
export const CacheNotice = ({ savedAt, visible }: { savedAt: number | null; visible: boolean }) => {
  if (!visible || !savedAt) return null;
  return (
    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground bg-muted/30 border border-border/40 rounded px-2 py-1">
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400/70" aria-hidden />
      <span>Mostrando último resultado disponível — {formatRelativeTime(savedAt)}</span>
    </div>
  );
};