import { useCallback, useEffect, useState } from "react";
import { haptic } from "@/lib/native";
import { toast } from "sonner";

interface Options {
  /** Mensagem de erro mostrada se a mutação falhar (rollback). */
  errorMessage?: string;
  /** Disparar haptic ao alternar (default: true). */
  withHaptic?: boolean;
}

/**
 * useOptimisticToggle — alterna um boolean instantaneamente na UI e
 * dispara `mutate(next)` em background. Faz rollback automático em caso de erro.
 *
 * Ideal para follow/favoritar/curtir/silenciar — qualquer ação binária
 * cuja persistência não deve travar a UI.
 */
export function useOptimisticToggle(
  initial: boolean,
  mutate: (next: boolean) => Promise<unknown>,
  options: Options = {},
) {
  const { errorMessage = "Não foi possível concluir a ação.", withHaptic = true } = options;
  const [value, setValue] = useState(initial);
  const [isPending, setIsPending] = useState(false);

  // Mantém em sincronia se o valor "real" mudar (ex.: refetch).
  useEffect(() => {
    setValue(initial);
  }, [initial]);

  const toggle = useCallback(
    async (forced?: boolean) => {
      const next = typeof forced === "boolean" ? forced : !value;
      const previous = value;
      setValue(next);
      setIsPending(true);
      if (withHaptic) void haptic("selection");
      try {
        await mutate(next);
      } catch (err) {
        setValue(previous);
        if (withHaptic) void haptic("error");
        toast.error(errorMessage);
        // eslint-disable-next-line no-console
        console.error("[useOptimisticToggle]", err);
      } finally {
        setIsPending(false);
      }
    },
    [value, mutate, errorMessage, withHaptic],
  );

  return { value, isPending, toggle, setValue };
}