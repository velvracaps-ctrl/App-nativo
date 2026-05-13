export type MatchesStatusKey = 'live' | 'upcoming' | 'finished' | 'all';

/**
 * Define uma janela de datas ampla para manter todos os mercados atualizados.
 * Cobertura completa: passados, atuais e futuros.
 */
export function getMatchDateRange(statusKey: MatchesStatusKey): {
  from?: string;
  to?: string;
} {
  const now = new Date();

  const iso = (d: Date) => d.toISOString();
  const addHours = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000);
  const addDays = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  switch (statusKey) {
    case 'live':
      // Live: janela ampla para capturar jogos em andamento
      return { from: iso(addHours(-12)), to: iso(addDays(1)) };
    case 'upcoming':
      // Próximos: 7 dias de agenda completa
      return { from: iso(addHours(-2)), to: iso(addDays(7)) };
    case 'finished':
      // Finalizados: últimos 30 dias para histórico completo
      return { from: iso(addDays(-30)), to: iso(addHours(4)) };
    case 'all':
    default:
      // Todos: cobertura máxima
      return { from: iso(addDays(-7)), to: iso(addDays(7)) };
  }
}
