import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { TargetIcon, SparkleIcon, TrendUpIcon, CheckCircleIcon, TrophyIcon } from "@/components/icons";
import confetti from "canvas-confetti";

interface LivePredictionHitsProps {
  matchId: string;
  homeScore: number;
  awayScore: number;
  elapsed: number;
  status: string;
}

interface HitPrediction {
  id: string;
  market_name: string;
  probability: number;
  hitAt?: string;
  isNew?: boolean;
}

export const LivePredictionHits = ({ 
  matchId, 
  homeScore, 
  awayScore, 
  elapsed,
  status 
}: LivePredictionHitsProps) => {
  const [hitPredictions, setHitPredictions] = useState<HitPrediction[]>([]);
  const [totalPredictions, setTotalPredictions] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  const triggerCelebration = useCallback(() => {
    setShowCelebration(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0']
    });
    setTimeout(() => setShowCelebration(false), 3000);
  }, []);

  const checkHitPredictions = useCallback(async () => {
    if (!matchId || status === 'upcoming') return;

    try {
      const { data: predictions } = await supabase
        .from('predictions')
        .select('*')
        .eq('match_id', matchId);

      if (!predictions) return;

      setTotalPredictions(predictions.length);

      const totalGoals = homeScore + awayScore;
      const bothScored = homeScore > 0 && awayScore > 0;

      const hits: HitPrediction[] = [];
      const prevHitIds = new Set(hitPredictions.map(h => h.id));

      for (const pred of predictions) {
        const marketName = pred.market_name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        let isHit = false;

        const isOver05 = marketName.includes('over 0.5') || marketName.includes('mais de 0.5');
        const isOver15 = marketName.includes('over 1.5') || marketName.includes('mais de 1.5');
        const isOver25 = marketName.includes('over 2.5') || marketName.includes('mais de 2.5');
        const isOver35 = marketName.includes('over 3.5') || marketName.includes('mais de 3.5');
        
        if (isOver05 && totalGoals >= 1) isHit = true;
        if (isOver15 && totalGoals >= 2) isHit = true;
        if (isOver25 && totalGoals >= 3) isHit = true;
        if (isOver35 && totalGoals >= 4) isHit = true;

        const isFinished = status === 'finished' || status === 'FT';
        const isUnder05 = marketName.includes('under 0.5') || marketName.includes('menos de 0.5');
        const isUnder15 = marketName.includes('under 1.5') || marketName.includes('menos de 1.5');
        const isUnder25 = marketName.includes('under 2.5') || marketName.includes('menos de 2.5');
        const isUnder35 = marketName.includes('under 3.5') || marketName.includes('menos de 3.5');
        
        if (isFinished) {
          if (isUnder05 && totalGoals === 0) isHit = true;
          if (isUnder15 && totalGoals <= 1) isHit = true;
          if (isUnder25 && totalGoals <= 2) isHit = true;
          if (isUnder35 && totalGoals <= 3) isHit = true;
        }

        const isBttsMarket = marketName.includes('btts') || marketName.includes('ambas marcam');
        if (isBttsMarket) {
          const isBttsNo = marketName.includes('nao') || marketName.includes('no ') || marketName.includes('- nao') || marketName.includes('- no');
          const isBttsYes = marketName.includes('sim') || marketName.includes('yes') || marketName.includes('- sim') || marketName.includes('- yes') || !isBttsNo;
          
          if (isBttsYes && !isBttsNo && bothScored) isHit = true;
          if (isBttsNo && !bothScored && (status === 'finished' || status === 'FT')) isHit = true;
        }

        if ((marketName.includes('casa marca') || marketName.includes('home marca')) && homeScore > 0) isHit = true;
        if ((marketName.includes('fora marca') || marketName.includes('away marca') || marketName.includes('visitante marca')) && awayScore > 0) isHit = true;

        const canValidateResult = elapsed >= 80 || isFinished;
        if (canValidateResult) {
          if ((marketName.includes('vitoria casa') || marketName === '1') && homeScore > awayScore) isHit = true;
          if ((marketName.includes('vitoria fora') || marketName === '2') && awayScore > homeScore) isHit = true;
          if ((marketName.includes('empate') || marketName === 'x') && homeScore === awayScore) isHit = true;
          
          const is1X = marketName.includes('1x') || marketName.includes('casa ou empate');
          const isX2 = marketName.includes('x2') || marketName.includes('empate ou fora');
          const is12 = marketName.includes('12') || marketName.includes('casa ou fora');
          
          if (is1X && (homeScore >= awayScore)) isHit = true;
          if (isX2 && (awayScore >= homeScore)) isHit = true;
          if (is12 && (homeScore !== awayScore)) isHit = true;
        }

        if (isHit) {
          const isNew = !prevHitIds.has(pred.id);
          hits.push({
            id: pred.id,
            market_name: pred.market_name,
            probability: pred.probability,
            hitAt: `${elapsed}'`,
            isNew
          });

          if (isNew && hitPredictions.length > 0) {
            triggerCelebration();
          }
        }
      }

      setHitPredictions(hits);
    } catch (error) {
      console.error('[LivePredictionHits] Error:', error);
    }
  }, [matchId, homeScore, awayScore, elapsed, status, hitPredictions, triggerCelebration]);

  useEffect(() => {
    checkHitPredictions();
  }, [homeScore, awayScore, elapsed]);

  useEffect(() => {
    checkHitPredictions();
  }, [matchId]);

  if (status === 'upcoming' || hitPredictions.length === 0) return null;

  const accuracy = totalPredictions > 0 
    ? Math.round((hitPredictions.length / totalPredictions) * 100) 
    : 0;

  return (
    <Card className={`relative overflow-hidden transition-all duration-500 ${
      showCelebration 
        ? 'border-green-500 shadow-[0_0_30px_rgba(16,185,129,0.5)]' 
        : 'border-green-500/30'
    }`}>
      {showCelebration && (
        <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-green-500/20 animate-pulse z-0" />
      )}

      <div className="relative z-10 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-full bg-green-500/20 ${showCelebration ? 'animate-bounce' : ''}`}>
              <TargetIcon size={20} className="text-green-500" />
            </div>
            <div>
              <h3 className="font-bold text-foreground flex items-center gap-2">
                Palpites Acertados
                {showCelebration && <SparkleIcon size={16} className="text-yellow-500 animate-spin" />}
              </h3>
              <p className="text-xs text-muted-foreground">Validação em tempo real</p>
            </div>
          </div>
          <Badge variant="outline" className="bg-green-500/10 border-green-500 text-green-500">
            <TrophyIcon size={12} className="mr-1" />
            {hitPredictions.length}/{totalPredictions}
          </Badge>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Taxa de Acerto</span>
            <span className="font-bold text-green-500">{accuracy}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-1000 ease-out"
              style={{ width: `${accuracy}%` }}
            />
          </div>
        </div>

        <div className="space-y-2 max-h-[200px] overflow-y-auto">
          {hitPredictions.map((hit, index) => (
            <div
              key={hit.id}
              className={`flex items-center justify-between p-2 rounded-lg transition-all duration-500 ${
                hit.isNew 
                  ? 'bg-green-500/20 animate-pulse border border-green-500/50' 
                  : 'bg-muted/50'
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-2">
                <CheckCircleIcon size={16} className={hit.isNew ? 'text-green-400 animate-bounce' : 'text-green-500'} />
                <span className="text-sm font-medium">{hit.market_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {hit.probability.toFixed(0)}%
                </Badge>
                {hit.hitAt && (
                  <span className="text-xs text-green-500 font-mono">{hit.hitAt}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendUpIcon size={12} />
            <span>Atualização automática</span>
          </div>
          {status === 'live' && (
            <div className="flex items-center gap-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-xs text-green-500">Ao vivo</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
