/**
 * useAutoAnalysis — DESATIVADO POR DESIGN.
 *
 * As análises AI agora são 100% globais e geradas exclusivamente pelo
 * backend via cron jobs (auto-analyze-cron a cada 30min e
 * orchestrator-hourly de hora em hora). O usuário consome apenas o que
 * já está pronto no banco — nenhuma chamada de IA é disparada quando
 * ele faz login. Isso elimina consumo desnecessário de créditos AI
 * causado por múltiplas sessões simultâneas.
 *
 * Mantido como no-op para preservar compatibilidade com imports antigos.
 */
export const useAutoAnalysis = () => {
  // Intencionalmente vazio — não dispara nada no client.
};
