import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlayIcon, RefreshIcon, ChevronDownIcon } from "@/components/icons";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

// Custom Dice Icon
const DiceIcon = ({ className }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/>
    <circle cx="8" cy="8" r="1" fill="currentColor"/>
    <circle cx="16" cy="8" r="1" fill="currentColor"/>
    <circle cx="12" cy="12" r="1" fill="currentColor"/>
    <circle cx="8" cy="16" r="1" fill="currentColor"/>
    <circle cx="16" cy="16" r="1" fill="currentColor"/>
  </svg>
);

interface SimulationResult {
  homeWin: number;
  draw: number;
  awayWin: number;
  over15: number;
  over25: number;
  over35: number;
  btts: number;
  homeGoalsAvg: number;
  awayGoalsAvg: number;
  mostLikelyScore: string;
  scoreDistribution: Record<string, number>;
}

interface MatchOption {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeXG: number;
  awayXG: number;
}

interface MonteCarloSimulatorProps {
  match?: {
    homeTeam: string;
    awayTeam: string;
    homeXG?: number;
    awayXG?: number;
  };
}

export const MonteCarloSimulator = ({ match: initialMatch }: MonteCarloSimulatorProps) => {
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [simCount, setSimCount] = useState(0);
  const [matches, setMatches] = useState<MatchOption[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<MatchOption | null>(null);

  useEffect(() => {
    const fetchMatches = async () => {
      const { data } = await supabase
        .from('matches')
        .select(`
          id, home_team, away_team, status,
          match_statistics(home_goals_scored_avg, away_goals_scored_avg)
        `)
        .gte('match_date', new Date().toISOString())
        .order('match_date', { ascending: true })
        .limit(20);

      if (data) {
        const matchOptions = data.map(m => {
          const stats = (m.match_statistics as any)?.[0];
          return {
            id: m.id,
            homeTeam: m.home_team,
            awayTeam: m.away_team,
            homeXG: stats?.home_goals_scored_avg || 1.5,
            awayXG: stats?.away_goals_scored_avg || 1.2,
          };
        });
        setMatches(matchOptions);
        
        // Auto-select first match if no initial match
        if (!initialMatch && matchOptions.length > 0) {
          setSelectedMatch(matchOptions[0]);
        }
      }
    };

    fetchMatches();
  }, [initialMatch]);

  useEffect(() => {
    if (initialMatch) {
      setSelectedMatch({
        id: 'initial',
        homeTeam: initialMatch.homeTeam,
        awayTeam: initialMatch.awayTeam,
        homeXG: initialMatch.homeXG || 1.5,
        awayXG: initialMatch.awayXG || 1.2,
      });
    }
  }, [initialMatch]);

  const currentMatch = selectedMatch;

  const TOTAL_SIMULATIONS = 10000;

  // Poisson probability calculation
  const poissonProbability = (lambda: number, k: number): number => {
    return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
  };

  const factorial = (n: number): number => {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
  };

  // Generate random goals based on expected goals (Poisson distribution)
  const generateGoals = (xG: number): number => {
    let goals = 0;
    let prob = Math.random();
    let cumProb = 0;
    
    for (let i = 0; i <= 10; i++) {
      cumProb += poissonProbability(xG, i);
      if (prob <= cumProb) {
        goals = i;
        break;
      }
    }
    return goals;
  };

  const runSimulation = async () => {
    if (!currentMatch) return;
    
    setIsRunning(true);
    setSimCount(0);

    const homeXG = currentMatch.homeXG || 1.5;
    const awayXG = currentMatch.awayXG || 1.2;

    let homeWins = 0;
    let draws = 0;
    let awayWins = 0;
    let over15 = 0;
    let over25 = 0;
    let over35 = 0;
    let btts = 0;
    let totalHomeGoals = 0;
    let totalAwayGoals = 0;
    const scores: Record<string, number> = {};

    // Run simulations in batches for UI responsiveness
    const batchSize = 1000;
    for (let batch = 0; batch < TOTAL_SIMULATIONS / batchSize; batch++) {
      await new Promise(resolve => setTimeout(resolve, 0)); // Yield to UI
      
      for (let i = 0; i < batchSize; i++) {
        const homeGoals = generateGoals(homeXG);
        const awayGoals = generateGoals(awayXG);
        const totalGoals = homeGoals + awayGoals;

        // Count results
        if (homeGoals > awayGoals) homeWins++;
        else if (homeGoals < awayGoals) awayWins++;
        else draws++;

        if (totalGoals > 1.5) over15++;
        if (totalGoals > 2.5) over25++;
        if (totalGoals > 3.5) over35++;
        if (homeGoals > 0 && awayGoals > 0) btts++;

        totalHomeGoals += homeGoals;
        totalAwayGoals += awayGoals;

        const scoreKey = `${homeGoals}-${awayGoals}`;
        scores[scoreKey] = (scores[scoreKey] || 0) + 1;
      }

      setSimCount((batch + 1) * batchSize);
    }

    // Find most likely score
    const sortedScores = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const mostLikelyScore = sortedScores[0]?.[0] || '1-1';
    const scoreDistribution = Object.fromEntries(
      sortedScores.map(([score, count]) => [score, (count / TOTAL_SIMULATIONS) * 100])
    );

    setResult({
      homeWin: (homeWins / TOTAL_SIMULATIONS) * 100,
      draw: (draws / TOTAL_SIMULATIONS) * 100,
      awayWin: (awayWins / TOTAL_SIMULATIONS) * 100,
      over15: (over15 / TOTAL_SIMULATIONS) * 100,
      over25: (over25 / TOTAL_SIMULATIONS) * 100,
      over35: (over35 / TOTAL_SIMULATIONS) * 100,
      btts: (btts / TOTAL_SIMULATIONS) * 100,
      homeGoalsAvg: totalHomeGoals / TOTAL_SIMULATIONS,
      awayGoalsAvg: totalAwayGoals / TOTAL_SIMULATIONS,
      mostLikelyScore,
      scoreDistribution,
    });

    setIsRunning(false);
  };

  return (
    <Card className="border-indigo-500/20 bg-gradient-to-br from-card to-indigo-950/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <DiceIcon className="h-5 w-5 text-indigo-400" />
          Monte Carlo Simulator
          <Badge variant="outline" className="ml-auto text-xs bg-indigo-500/10 text-indigo-400 border-indigo-500/30">
            10K simulações
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Simule 10.000 cenários baseados em xG
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Match selector */}
        {matches.length > 0 && (
          <Select
            value={selectedMatch?.id || ''}
            onValueChange={(value) => {
              const match = matches.find(m => m.id === value);
              if (match) setSelectedMatch(match);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione uma partida" />
            </SelectTrigger>
            <SelectContent>
              {matches.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.homeTeam} vs {m.awayTeam}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {currentMatch && (
          <div className="text-center p-2 rounded-lg bg-background/50 border border-border/50">
            <p className="font-medium">
              {currentMatch.homeTeam} vs {currentMatch.awayTeam}
            </p>
            <p className="text-xs text-muted-foreground">
              xG: {currentMatch.homeXG?.toFixed(2) || '1.50'} - {currentMatch.awayXG?.toFixed(2) || '1.20'}
            </p>
          </div>
        )}

        <Button
          onClick={runSimulation}
          disabled={isRunning || !currentMatch}
          className="w-full bg-indigo-600 hover:bg-indigo-700"
        >
          {isRunning ? (
            <>
              <RefreshIcon className="h-4 w-4 mr-2 animate-spin" />
              Simulando... {simCount.toLocaleString()}/{TOTAL_SIMULATIONS.toLocaleString()}
            </>
          ) : (
            <>
              <PlayIcon className="h-4 w-4 mr-2" />
              Executar Simulação
            </>
          )}
        </Button>

        {result && (
          <div className="space-y-4">
            {/* Result probabilities */}
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-xs text-muted-foreground">Casa</p>
                <p className="text-lg font-bold text-green-400">{result.homeWin.toFixed(1)}%</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <p className="text-xs text-muted-foreground">Empate</p>
                <p className="text-lg font-bold text-yellow-400">{result.draw.toFixed(1)}%</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                <p className="text-xs text-muted-foreground">Fora</p>
                <p className="text-lg font-bold text-red-400">{result.awayWin.toFixed(1)}%</p>
              </div>
            </div>

            {/* Goals markets */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground">Over 1.5</p>
                <p className="font-bold">{result.over15.toFixed(1)}%</p>
              </div>
              <div className="p-2 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground">Over 2.5</p>
                <p className="font-bold">{result.over25.toFixed(1)}%</p>
              </div>
              <div className="p-2 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground">Over 3.5</p>
                <p className="font-bold">{result.over35.toFixed(1)}%</p>
              </div>
              <div className="p-2 rounded-lg bg-background/50 border border-border/50">
                <p className="text-xs text-muted-foreground">BTTS</p>
                <p className="font-bold">{result.btts.toFixed(1)}%</p>
              </div>
            </div>

            {/* Most likely scores */}
            <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
              <p className="text-xs text-muted-foreground mb-2">Placares mais prováveis</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(result.scoreDistribution).map(([score, prob]) => (
                  <Badge 
                    key={score} 
                    variant="outline"
                    className={score === result.mostLikelyScore ? 
                      'bg-indigo-500/30 text-indigo-300 border-indigo-500' : 
                      'bg-background/50'
                    }
                  >
                    {score} ({prob.toFixed(1)}%)
                  </Badge>
                ))}
              </div>
            </div>

            {/* Average goals */}
            <div className="text-center text-xs text-muted-foreground">
              Média de gols: {currentMatch?.homeTeam || 'Casa'} {result.homeGoalsAvg.toFixed(2)} - {result.awayGoalsAvg.toFixed(2)} {currentMatch?.awayTeam || 'Fora'}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};