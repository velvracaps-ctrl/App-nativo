import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Banner discreto exibido no topo quando o dispositivo perde conexão.
 * Estilo iOS: slide from top, blur, sem bloquear interação.
 */
export const OfflineBanner = () => {
  const { connected } = useNetworkStatus();

  return (
    <AnimatePresence>
      {!connected && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="fixed top-0 inset-x-0 z-[100] safe-top"
          role="status"
          aria-live="polite"
        >
          <div className="mx-auto max-w-md mt-2 px-3">
            <div className="rounded-full bg-destructive/95 backdrop-blur-md text-destructive-foreground text-xs font-medium px-3 py-1.5 text-center shadow-lg">
              Sem conexão — algumas informações podem estar desatualizadas
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
