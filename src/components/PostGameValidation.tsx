import { useEffect, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  CheckCircleIcon, 
  XCircleIcon, 
  TrophyIcon, 
  AccuracyTargetIcon, 
  LoaderIcon, 
  AlertIcon, 
  RefreshIcon,
  SparkleIcon
} from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface PostGameValidationProps {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  status: string;
}

interface ValidationResult {
  id: string;
  market_name: string;
  market_type: string;
  probability: number;
  isCorrect: boolean;
}

interface ConsolidatedResult {
  id: string;
  prediction_id: string;
  market_name: string;
  predicted_probability: number;
  actual_result: boolean;
  was_accurate: boolean;
  brier_score: number | null;
}

type LoadingState = 'idle' | 'checking' | 'validating' | 'done';

export const PostGameValidation = ({ 
  matchId,
  homeTeam, 
  awayTeam, 
  homeScore,
  awayScore,
  status
}: PostGameValidationProps) => {
  const [results, setResults] = useState<ValidationResult[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [isConsolidated, setIsConsolidated] = useState(false);
  const [noPredictions, setNoPredictions] = useState(false);
  const navigate = useNavigate();

  const loadConsolidatedResults = useCallback(async () => {
    if (status !== 'finished' || !matchId) {
      setLoadingState('done');
      return;
    }

    setLoadingState('checking');

    try {
      // FASE 1: Verificar PRIMEIRO se já tem resultados consolidados
      const { data: consolidatedResults, error: consolidatedError } = await supabase
        .from('prediction_results')
        .select('*')
        .eq('match_id', matchId);

      if (consolidatedError) throw consolidatedError;

      // Se tem resultados consolidados, carregar INSTANTÂNEO!
      if (consolidatedResults && consolidatedResults.length > 0) {
        const mappedResults = consolidatedResults.map((result: ConsolidatedResult) => ({
          id: result.prediction_id,
          market_name: result.market_name,
          market_type: 'consolidated',
          probability: Math.round(result.predicted_probability * 100),
          isCorrect: result.was_accurate
        }));
        
        setResults(mappedResults);
        setIsConsolidated(true);
        setNoPredictions(false);
        setLoadingState('done');
        console.log('[PostGameValidation] Carregado de cache consolidado:', mappedResults.length, 'resultados');
        return;
      }

      // FASE 2: Se não tem consolidados, verificar se tem predições
      const { data: predictions, error: predictionsError } = await supabase
        .from('predictions')
        .select('id, market_name, market_type, probability')
        .eq('match_id', matchId);

      if (predictionsError) throw predictionsError;

      // Se não tem predições, mostrar estado vazio imediatamente
      if (!predictions || predictions.length === 0) {
        setResults([]);
        setNoPredictions(true);
        setIsConsolidated(false);
        setLoadingState('done');
        console.log('[PostGameValidation] Sem predições para este jogo');
        return;
      }

      // FASE 3: Tem predições mas não consolidadas - validar e salvar
      setLoadingState('validating');
      console.log('[PostGameValidation] Validando', predictions.length, 'predições não consolidadas');
      
      const totalGoals = homeScore + awayScore;
      const normalizeProb = (p: number) => p <= 1 ? p : p / 100;

      const validatedResults: ValidationResult[] = [];
      const resultsToSave: Array<{
        prediction_id: string;
        match_id: string;
        market_name: string;
        predicted_probability: number;
        actual_result: boolean;
        was_accurate: boolean;
        brier_score: number;
      }> = [];

      for (const pred of predictions) {
        let actualResult = false;

        switch (pred.market_type) {
          case 'result':
            if (pred.market_name === 'Vitória Casa' || pred.market_name.includes('Casa')) {
              actualResult = homeScore > awayScore;
            } else if (pred.market_name === 'Vitória Fora' || pred.market_name.includes('Fora')) {
              actualResult = awayScore > homeScore;
            } else if (pred.market_name === 'Empate') {
              actualResult = homeScore === awayScore;
            }
            break;

          case 'goals':
            if (pred.market_name.includes('Mais de 2.5')) {
              actualResult = totalGoals > 2.5;
            } else if (pred.market_name.includes('Menos de 2.5')) {
              actualResult = totalGoals < 2.5;
            } else if (pred.market_name.includes('Mais de 1.5')) {
              actualResult = totalGoals > 1.5;
            } else if (pred.market_name.includes('Menos de 1.5')) {
              actualResult = totalGoals < 1.5;
            } else if (pred.market_name.includes('Mais de 3.5')) {
              actualResult = totalGoals > 3.5;
            } else if (pred.market_name.includes('Menos de 3.5')) {
              actualResult = totalGoals < 3.5;
            } else if (pred.market_name.includes('Mais de 0.5')) {
              actualResult = totalGoals > 0.5;
            }
            break;

          case 'btts':
            if (pred.market_name.includes('Sim')) {
              actualResult = homeScore > 0 && awayScore > 0;
            } else if (pred.market_name.includes('Não')) {
              actualResult = homeScore === 0 || awayScore === 0;
            }
            break;

          case 'double_chance':
            if (pred.market_name.includes('1X') || pred.market_name.includes('Casa ou Empate')) {
              actualResult = homeScore >= awayScore;
            } else if (pred.market_name.includes('X2') || pred.market_name.includes('Empate ou Fora')) {
              actualResult = awayScore >= homeScore;
            } else if (pred.market_name.includes('12') || pred.market_name.includes('Casa ou Fora')) {
              actualResult = homeScore !== awayScore;
            }
            break;

          case 'correct_score':
            const scoreMatch = pred.market_name.match(/(\d+)[-x](\d+)/i);
            if (scoreMatch) {
              actualResult = parseInt(scoreMatch[1]) === homeScore && parseInt(scoreMatch[2]) === awayScore;
            }
            break;
        }

        const probability = normalizeProb(pred.probability);
        const wasAccurate = probability >= 0.5 ? actualResult : !actualResult;
        const brierScore = Math.pow(probability - (actualResult ? 1 : 0), 2);

        validatedResults.push({
          id: pred.id,
          market_name: pred.market_name,
          market_type: pred.market_type,
          probability: Math.round(probability * 100),
          isCorrect: wasAccurate
        });

        resultsToSave.push({
          prediction_id: pred.id,
          match_id: matchId,
          market_name: pred.market_name,
          predicted_probability: probability,
          actual_result: actualResult,
          was_accurate: wasAccurate,
          brier_score: brierScore
        });
      }

      // Salvar resultados consolidados para próxima vez (não bloqueia UI)
      if (resultsToSave.length > 0) {
        supabase
          .from('prediction_results')
          .upsert(resultsToSave, { onConflict: 'prediction_id' })
          .then(({ error }) => {
            if (error) {
              console.error('[PostGameValidation] Erro ao salvar resultados consolidados:', error);
            } else {
              console.log('[PostGameValidation] Resultados consolidados salvos para próxima vez');
            }
          });
      }

      setResults(validatedResults);
      setIsConsolidated(false);
      setNoPredictions(false);
      setLoadingState('done');

    } catch (error) {
      console.error('[PostGameValidation] Erro ao carregar resultados:', error);
      setLoadingState('done');
    }
  }, [matchId, status, homeScore, awayScore]);

  useEffect(() => {
    loadConsolidatedResults();
  }, [loadConsolidatedResults]);

  // Estado: Jogo não finalizado
  if (status !== 'finished') {
    return (
      <Card className="p-8 text-center border-muted">
        <AccuracyTargetIcon size={48} className="mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Aguardando Término</h3>
        <p className="text-muted-foreground">
          A validação dos palpites será exibida após o término da partida.
        </p>
      </Card>
    );
  }

  // Estado: Verificando cache (muito rápido)
  if (loadingState === 'checking') {
    return (
      <Card className="p-6 border-muted animate-pulse">
        <div className="flex items-center justify-center gap-3">
          <LoaderIcon size={20} className="animate-spin text-primary" />
          <span className="text-muted-foreground">Carregando resultados...</span>
        </div>
      </Card>
    );
  }

  // Estado: Validando predições (processo mais longo)
  if (loadingState === 'validating') {
    return (
      <Card className="p-8 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <SparkleIcon size={48} className="text-primary animate-pulse" />
          </div>
          
          <div className="text-center space-y-2">
            <h3 className="text-lg font-bold text-primary">Validando Predições</h3>
            <p className="text-sm text-muted-foreground">
              Primeira validação - próxima vez será instantânea!
            </p>
          </div>
          
          <div className="w-full max-w-xs space-y-2">
            <Progress value={66} className="h-2" />
          </div>
        </div>
      </Card>
    );
  }

  // Estado: Sem predições para este jogo
  if (noPredictions) {
    return (
      <Card className="p-8 text-center border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
        <AlertIcon size={48} className="mx-auto text-amber-500 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Sem Predições Disponíveis</h3>
        <p className="text-muted-foreground mb-4">
          Este jogo foi adicionado ao sistema após seu término ou não teve análises geradas.
        </p>
        <Button 
          variant="outline" 
          onClick={() => navigate('/')}
          className="gap-2"
        >
          <RefreshIcon size={16} />
          Ver jogos com análises
        </Button>
      </Card>
    );
  }

  // Estado: Sem resultados (fallback)
  if (results.length === 0) {
    return (
      <Card className="p-8 text-center border-muted">
        <AccuracyTargetIcon size={48} className="mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Sem Dados</h3>
        <p className="text-muted-foreground">
          Não foi possível carregar os resultados desta partida.
        </p>
      </Card>
    );
  }

  const correctPredictions = results.filter(r => r.isCorrect);
  const incorrectPredictions = results.filter(r => !r.isCorrect);
  const accuracyRate = (correctPredictions.length / results.length) * 100;

  return (
    <div className="space-y-6">
      {/* Badge de Consolidado */}
      {isConsolidated && (
        <div className="flex items-center justify-center">
          <Badge variant="outline" className="gap-1.5 bg-green-500/10 text-green-600 border-green-500/30">
            <CheckCircleIcon size={14} />
            Resultado Consolidado
          </Badge>
        </div>
      )}

      {/* Placar Final */}
      <Card className="p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <p className="text-sm text-muted-foreground text-center mb-3">PLACAR FINAL</p>
        <div className="flex items-center justify-center gap-6">
          <div className="text-center">
            <p className="text-sm font-medium text-muted-foreground mb-1">{homeTeam}</p>
            <p className="text-4xl font-bold text-primary">{homeScore}</p>
          </div>
          <span className="text-2xl font-bold text-muted-foreground">×</span>
          <div className="text-center">
            <p className="text-sm font-medium text-muted-foreground mb-1">{awayTeam}</p>
            <p className="text-4xl font-bold text-secondary">{awayScore}</p>
          </div>
        </div>
      </Card>

      {/* Resumo de Acurácia */}
      <Card className="p-6 border-primary/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrophyIcon size={20} className="text-yellow-500" />
            <h3 className="text-lg font-bold">Resultado da Validação</h3>
          </div>
          <Badge 
            className={cn(
              "text-lg font-bold px-4 py-1",
              accuracyRate >= 60 
                ? "bg-green-500/20 text-green-500 border-green-500/30" 
                : "bg-red-500/20 text-red-500 border-red-500/30"
            )}
          >
            {accuracyRate.toFixed(0)}% de acerto
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center p-4 bg-card rounded-lg">
          <div>
            <p className="text-3xl font-bold text-primary">{results.length}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-green-500">{correctPredictions.length}</p>
            <p className="text-xs text-muted-foreground">Acertos</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-red-500">{incorrectPredictions.length}</p>
            <p className="text-xs text-muted-foreground">Erros</p>
          </div>
        </div>
      </Card>

      {/* Palpites que Acertaram */}
      {correctPredictions.length > 0 && (
        <Card className="p-6 border-green-500/20">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircleIcon size={20} className="text-green-500" />
            <h4 className="font-semibold text-green-500">Palpites que Acertaram</h4>
            <Badge variant="outline" className="ml-auto bg-green-500/10 text-green-500 border-green-500/30">
              {correctPredictions.length}
            </Badge>
          </div>
          <div className="space-y-2">
            {correctPredictions.map((pred) => (
              <div 
                key={pred.id}
                className="flex items-center justify-between p-3 bg-green-500/5 border border-green-500/20 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <CheckCircleIcon size={16} className="text-green-500" />
                  <span className="font-medium">{pred.market_name}</span>
                </div>
                <Badge className="bg-green-500/20 text-green-500 border-green-500/30">
                  {pred.probability}%
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Palpites que Erraram */}
      {incorrectPredictions.length > 0 && (
        <Card className="p-6 border-red-500/20">
          <div className="flex items-center gap-2 mb-4">
            <XCircleIcon size={20} className="text-red-500" />
            <h4 className="font-semibold text-red-500">Palpites que Erraram</h4>
            <Badge variant="outline" className="ml-auto bg-red-500/10 text-red-500 border-red-500/30">
              {incorrectPredictions.length}
            </Badge>
          </div>
          <div className="space-y-2">
            {incorrectPredictions.map((pred) => (
              <div 
                key={pred.id}
                className="flex items-center justify-between p-3 bg-red-500/5 border border-red-500/20 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <XCircleIcon size={16} className="text-red-500" />
                  <span className="font-medium">{pred.market_name}</span>
                </div>
                <Badge className="bg-red-500/20 text-red-500 border-red-500/30">
                  {pred.probability}%
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};