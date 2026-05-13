import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarIcon, AlertIcon, CheckCircleIcon } from "@/components/icons";
import { useVirtualWallet } from "@/hooks/useVirtualWallet";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useToolCache } from "@/hooks/useToolCache";
import { CacheNotice } from "./CacheNotice";
import { ToolPlaceholder } from "./ToolPlaceholder";

// Custom Banknote Icon
const BanknoteIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M6 12H6.01M18 12H18.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

interface ActiveBet {
  id: string;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  market: string;
  betAmount: number;
  odds: number;
  potentialReturn: number;
  currentValue: number;
  recommendation: 'hold' | 'cashout' | 'partial';
  reason: string;
  matchStatus: string;
  currentScore: string;
  elapsed: number;
}

export const CashOutAdvisor = () => {
  const { wallet, bets } = useVirtualWallet();
  const { user } = useAuth();
  const { data: activeBets, setData: setActiveBets, savedAt, fromCache } =
    useToolCache<ActiveBet[]>("cashout-advisor", []);
  const [loading, setLoading] = useState(activeBets.length === 0);

  useEffect(() => {
    const fetchActiveBets = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data: userBets } = await supabase
          .from('virtual_bets')
          .select(`
            *,
            matches!inner(
              home_team,
              away_team,
              home_score,
              away_score,
              status,
              elapsed
            )
          `)
          .eq('user_id', user.id)
          .eq('status', 'pending')
          .order('created_at', { ascending: false });

        if (userBets && userBets.length > 0) {
          const processed = userBets.map(bet => {
            const match = bet.matches as any;
            const homeScore = match?.home_score || 0;
            const awayScore = match?.away_score || 0;
            const elapsed = match?.elapsed || 0;
            const isLive = ['LIVE', '1H', '2H', 'HT'].includes(match?.status || '');

            // Calculate current value based on match situation
            let currentValue = bet.bet_amount;
            let recommendation: 'hold' | 'cashout' | 'partial' = 'hold';
            let reason = '';

            // Analyze bet situation
            const marketLower = bet.market_name.toLowerCase();
            
            if (isLive) {
              // Over goals analysis
              if (marketLower.includes('mais de')) {
                const goalLineMatch = marketLower.match(/(\d+\.?\d*)/);
                const goalLine = goalLineMatch ? parseFloat(goalLineMatch[1]) : 2.5;
                const totalGoals = homeScore + awayScore;
                const remainingTime = 90 - elapsed;

                if (totalGoals > goalLine) {
                  currentValue = bet.potential_return * 0.95;
                  recommendation = 'cashout';
                  reason = `✅ Análise correta! Cash out seguro a ${(currentValue / bet.bet_amount * 100 - 100).toFixed(0)}% de lucro`;
                } else if (totalGoals === Math.floor(goalLine) && remainingTime < 20) {
                  currentValue = bet.bet_amount * 1.3;
                  recommendation = 'partial';
                  reason = `⚠️ Falta ${goalLine - totalGoals + 0.5} gol(s). Considere cash out parcial.`;
                } else if (remainingTime < 15 && totalGoals < goalLine - 1) {
                  currentValue = bet.bet_amount * 0.3;
                  recommendation = 'cashout';
                  reason = `❌ Improvável vencer. Recupere ${(currentValue / bet.bet_amount * 100).toFixed(0)}% do investimento.`;
                } else {
                  currentValue = bet.bet_amount * (1 + (totalGoals / Math.max(goalLine, 1)) * 0.5);
                  recommendation = 'hold';
                  reason = '📊 Situação em andamento. Aguarde mais eventos.';
                }
              }
              // Result bet analysis
              else if (marketLower.includes('vitória') || marketLower.includes('empate')) {
                const isHomeWin = marketLower.includes('casa');
                const isAwayWin = marketLower.includes('fora');
                const isDraw = marketLower.includes('empate');

                const currentResult = homeScore > awayScore ? 'home' : 
                                     awayScore > homeScore ? 'away' : 'draw';

                if ((isHomeWin && currentResult === 'home') ||
                    (isAwayWin && currentResult === 'away') ||
                    (isDraw && currentResult === 'draw')) {
                  currentValue = bet.potential_return * (0.7 + (elapsed / 90) * 0.25);
                  recommendation = elapsed > 75 ? 'hold' : 'partial';
                  reason = elapsed > 75 ? 
                    '✅ Resultado favorável! Aguarde o final.' :
                    `📈 Resultado favorável. Cash out atual: R$${currentValue.toFixed(2)}`;
                } else {
                  currentValue = bet.bet_amount * Math.max(0.1, 1 - (elapsed / 90) * 0.8);
                  recommendation = 'cashout';
                  reason = `⚠️ Resultado desfavorável. Recupere R$${currentValue.toFixed(2)}`;
                }
              } else {
                recommendation = 'hold';
                reason = '📊 Aguardando eventos do jogo.';
              }
            } else {
              recommendation = 'hold';
              reason = '⏳ Jogo ainda não começou.';
            }

            return {
              id: bet.id,
              matchId: bet.match_id,
              homeTeam: match?.home_team || 'Time A',
              awayTeam: match?.away_team || 'Time B',
              market: bet.market_name,
              betAmount: Number(bet.bet_amount),
              odds: Number(bet.odds),
              potentialReturn: Number(bet.potential_return),
              currentValue,
              recommendation,
              reason,
              matchStatus: match?.status || 'NS',
              currentScore: `${homeScore} - ${awayScore}`,
              elapsed: elapsed,
            };
          });

          setActiveBets(processed);
        } else {
          setActiveBets([]);
        }
      } catch (error) {
        console.error('Error fetching bets:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveBets();
    const interval = setInterval(fetchActiveBets, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'cashout': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'partial': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      default: return 'text-green-400 bg-green-500/20 border-green-500/30';
    }
  };

  const getRecommendationIcon = (rec: string) => {
    switch (rec) {
      case 'cashout': return <BanknoteIcon className="h-4 w-4" />;
      case 'partial': return <AlertIcon className="h-4 w-4" />;
      default: return <CheckCircleIcon className="h-4 w-4" />;
    }
  };

  return (
    <Card className="border-yellow-500/20 bg-gradient-to-br from-card to-yellow-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <BanknoteIcon className="h-5 w-5 text-yellow-400" />
          Cash Out Advisor
          <Badge variant="outline" className="ml-auto text-xs bg-yellow-500/10 text-yellow-400 border-yellow-500/30">
            IA
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Recomendações inteligentes de cash out
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <CacheNotice savedAt={savedAt} visible={fromCache} />
        {loading ? (
          <ToolPlaceholder rows={3} rowHeight={96} message="Calculando cash-out…" hint="Comparando valor estimado vs. oferta" />
        ) : activeBets.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <BanknoteIcon className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma simulação ativa</p>
            <p className="text-xs">Suas simulações aparecerão aqui</p>
          </div>
        ) : (
          activeBets.map((bet) => (
            <div
              key={bet.id}
              className={`p-3 rounded-lg border ${getRecommendationColor(bet.recommendation)}`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">
                      {bet.homeTeam} vs {bet.awayTeam}
                    </p>
                    {bet.matchStatus !== 'NS' && (
                      <Badge variant="outline" className="text-xs bg-red-500/20 text-red-400">
                        {bet.currentScore} ({bet.elapsed}')
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs opacity-80 truncate">{bet.market}</p>
                </div>
                <Badge className={`text-xs ${getRecommendationColor(bet.recommendation)}`}>
                  {getRecommendationIcon(bet.recommendation)}
                  <span className="ml-1">
                    {bet.recommendation === 'cashout' ? 'Cash Out' : 
                     bet.recommendation === 'partial' ? 'Parcial' : 'Manter'}
                  </span>
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                <div>
                  <span className="text-muted-foreground">Investido:</span>
                  <span className="ml-1 font-medium">R${bet.betAmount.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Potencial:</span>
                  <span className="ml-1 font-medium text-green-400">R${bet.potentialReturn.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Cash Out:</span>
                  <span className={`ml-1 font-medium ${
                    bet.currentValue > bet.betAmount ? 'text-green-400' : 'text-red-400'
                  }`}>
                    R${bet.currentValue.toFixed(2)}
                  </span>
                </div>
              </div>

              <p className="text-xs">{bet.reason}</p>

              {bet.recommendation !== 'hold' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full mt-2 text-xs"
                >
                  {bet.recommendation === 'cashout' ? 
                    `Cash Out R$${bet.currentValue.toFixed(2)}` : 
                    `Cash Out Parcial`}
                </Button>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};