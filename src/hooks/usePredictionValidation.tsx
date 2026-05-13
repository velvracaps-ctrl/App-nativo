import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PredictionResult {
  id: string;
  market_type: string;
  market_name: string;
  probability: number;
  isCorrect: boolean | null; // null = pendente, true = acertou, false = errou
}

export const usePredictionValidation = (matchId: string, matchStatus: string, homeScore?: number, awayScore?: number) => {
  const [validatedPredictions, setValidatedPredictions] = useState<PredictionResult[]>([]);

  useEffect(() => {
    if (matchStatus !== 'finished' || homeScore === undefined || awayScore === undefined) {
      return;
    }

    const validatePredictions = async () => {
      const { data: predictions } = await supabase
        .from('predictions')
        .select('*')
        .eq('match_id', matchId);

      if (!predictions) return;

      const validated = predictions.map(pred => {
        let isCorrect: boolean | null = null;

        // Validar baseado no tipo de mercado
        switch (pred.market_type) {
          case 'Over/Under Gols':
            if (pred.market_name.includes('Over 2.5')) {
              isCorrect = (homeScore + awayScore) > 2.5;
            } else if (pred.market_name.includes('Under 2.5')) {
              isCorrect = (homeScore + awayScore) < 2.5;
            } else if (pred.market_name.includes('Over 1.5')) {
              isCorrect = (homeScore + awayScore) > 1.5;
            } else if (pred.market_name.includes('Under 1.5')) {
              isCorrect = (homeScore + awayScore) < 1.5;
            } else if (pred.market_name.includes('Over 3.5')) {
              isCorrect = (homeScore + awayScore) > 3.5;
            } else if (pred.market_name.includes('Under 3.5')) {
              isCorrect = (homeScore + awayScore) < 3.5;
            }
            break;

          case 'Resultado Final':
            if (pred.market_name.includes('Casa')) {
              isCorrect = homeScore > awayScore;
            } else if (pred.market_name.includes('Fora')) {
              isCorrect = awayScore > homeScore;
            } else if (pred.market_name.includes('Empate')) {
              isCorrect = homeScore === awayScore;
            }
            break;

          case 'Ambas Marcam':
            if (pred.market_name.includes('Sim')) {
              isCorrect = homeScore > 0 && awayScore > 0;
            } else if (pred.market_name.includes('Não')) {
              isCorrect = homeScore === 0 || awayScore === 0;
            }
            break;

          case 'Handicap Asiático':
            // Exemplo simplificado - você pode expandir
            if (pred.market_name.includes('-1.5')) {
              isCorrect = (homeScore - awayScore) > 1.5;
            } else if (pred.market_name.includes('+1.5')) {
              isCorrect = (awayScore - homeScore) > -1.5;
            }
            break;

          default:
            isCorrect = null; // Não sabemos validar este mercado ainda
        }

        return {
          id: pred.id,
          market_type: pred.market_type,
          market_name: pred.market_name,
          probability: pred.probability,
          isCorrect,
        };
      });

      setValidatedPredictions(validated);
    };

    validatePredictions();
  }, [matchId, matchStatus, homeScore, awayScore]);

  return validatedPredictions;
};
