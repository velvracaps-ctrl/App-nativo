import React, { useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FlameIcon, ClockIcon, TrophyIcon, ChartIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useBattles } from '@/hooks/useBattles';
import { useBattleAnimations } from '@/hooks/useBattleAnimations';
import { useBattleNotifications } from '@/hooks/useBattleNotifications';
import BattleCreationForm from './BattleCreationForm';
import BattleCard from './BattleCard';
import BattleRanking from './BattleRanking';
import OpenChallenges from './OpenChallenges';
import BattleNotificationBell from './BattleNotificationBell';
import BattleResultAnimation from './BattleResultAnimation';
import BattleStatsCard from './BattleStatsCard';
import HeadToHeadComparison from './HeadToHeadComparison';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';

// Local icon definition
const SwordsIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14.5 17.5L3 6V3H6L17.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13 19L19 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M16 16L21 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M9.5 17.5L21 6V3H18L6.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M11 19L5 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M8 16L3 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const BattlesTab = () => {
  const { user } = useAuth();
  const {
    activeBattles,
    pendingBattles,
    completedBattles,
    pendingChallenges,
    battleRanking,
    isLoading,
    acceptBattle,
    cancelBattle,
    requestRematch
  } = useBattles();

  const { 
    animationType, 
    stakeAmount, 
    triggerVictory, 
    triggerDefeat, 
    clearAnimation 
  } = useBattleAnimations();

  // Handle battle result animations
  const handleBattleResult = useCallback((type: 'victory' | 'defeat', amount?: number) => {
    if (type === 'victory') {
      triggerVictory(amount || 0);
    } else {
      triggerDefeat(amount || 0);
    }
  }, [triggerVictory, triggerDefeat]);

  // Subscribe to battle notifications with animation callback
  useBattleNotifications(handleBattleResult);

  // Filter out user's own challenges from open challenges
  const openChallenges = pendingChallenges.filter(c => c.challenger_id !== user?.id);

  return (
    <div className="space-y-6">
      {/* Battle Result Animation */}
      {animationType && (
        <BattleResultAnimation
          type={animationType}
          show={true}
          stakeAmount={stakeAmount}
          onComplete={clearAnimation}
        />
      )}

      {/* Header with Notification Bell */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FlameIcon className="text-orange-500" size={24} />
          Arena de Batalhas
        </h2>
        <BattleNotificationBell />
      </div>

      {/* Battle Creation */}
      <BattleCreationForm />

      {/* Battle Sections */}
      <Tabs defaultValue="active" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="active" className="gap-1">
            <FlameIcon size={16} />
            <span className="hidden sm:inline">Ativas</span>
            {activeBattles.length > 0 && (
              <Badge variant="destructive" className="ml-1 h-5 px-1.5">
                {activeBattles.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="pending" className="gap-1">
            <ClockIcon size={16} />
            <span className="hidden sm:inline">Pendentes</span>
            {pendingBattles.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {pendingBattles.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="open" className="gap-1">
            <SwordsIcon size={16} />
            <span className="hidden sm:inline">Abertas</span>
            {openChallenges.length > 0 && (
              <Badge variant="outline" className="ml-1 h-5 px-1.5">
                {openChallenges.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-1">
            <TrophyIcon size={16} />
            <span className="hidden sm:inline">Histórico</span>
          </TabsTrigger>
          <TabsTrigger value="stats" className="gap-1">
            <ChartIcon size={16} />
            <span className="hidden sm:inline">Stats</span>
          </TabsTrigger>
        </TabsList>

        {/* Active Battles */}
        <TabsContent value="active" className="space-y-4">
          {activeBattles.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-500/10 via-muted/30 to-transparent animate-pulse" />
                <div className="absolute inset-3 rounded-full bg-gradient-to-t from-background to-muted/40 border border-border/30" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <FlameIcon className="text-muted-foreground/40" size={40} />
                </div>
                <div className="absolute inset-0 rounded-full border border-dashed border-orange-500/20 animate-spin" style={{ animationDuration: '20s' }} />
              </div>
              <div className="space-y-1">
                <p className="text-base font-medium">Nenhuma batalha ativa</p>
                <p className="text-sm text-muted-foreground">Crie um desafio ou aceite um existente!</p>
              </div>
            </div>
          ) : (
            activeBattles.map((battle) => (
              <BattleCard key={battle.id} battle={battle} />
            ))
          )}
        </TabsContent>

        {/* Pending Battles */}
        <TabsContent value="pending" className="space-y-4">
          {pendingBattles.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-muted-foreground/10 via-muted/30 to-transparent animate-pulse" />
                <div className="absolute inset-3 rounded-full bg-gradient-to-t from-background to-muted/40 border border-border/30" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ClockIcon className="text-muted-foreground/40" size={40} />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-base font-medium">Nenhuma batalha pendente</p>
                <p className="text-sm text-muted-foreground">Seus desafios enviados aparecerão aqui</p>
              </div>
            </div>
          ) : (
            pendingBattles.map((battle) => (
              <BattleCard 
                key={battle.id} 
                battle={battle}
                onCancel={(id) => cancelBattle.mutate(id)}
                isCancelling={cancelBattle.isPending}
              />
            ))
          )}
        </TabsContent>

        {/* Open Challenges */}
        <TabsContent value="open" className="space-y-4">
          <OpenChallenges
            challenges={openChallenges}
            loading={isLoading}
            onAccept={(battleId, prediction) => 
              acceptBattle.mutate({ battleId, prediction })
            }
            isAccepting={acceptBattle.isPending}
          />
        </TabsContent>

        {/* History */}
        <TabsContent value="history" className="space-y-4">
          {completedBattles.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-500/10 via-muted/30 to-transparent animate-pulse" />
                <div className="absolute inset-3 rounded-full bg-gradient-to-t from-background to-muted/40 border border-border/30" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <TrophyIcon className="text-amber-500/40" size={40} />
                </div>
                <div className="absolute inset-0 rounded-full border border-dashed border-amber-500/20 animate-spin" style={{ animationDuration: '25s' }} />
              </div>
              <div className="space-y-1">
                <p className="text-base font-medium">Nenhuma batalha concluída</p>
                <p className="text-sm text-muted-foreground">Complete batalhas para ver seu histórico</p>
              </div>
            </div>
          ) : (
            completedBattles.map((battle) => (
              <BattleCard 
                key={battle.id} 
                battle={battle}
                onRematch={(opponentId) => {
                  requestRematch.mutate({ 
                    opponentId, 
                    originalBattle: battle 
                  });
                }}
              />
            ))
          )}
        </TabsContent>

        {/* Stats */}
        <TabsContent value="stats" className="space-y-6">
          <BattleStatsCard />
          <HeadToHeadComparison />
        </TabsContent>
      </Tabs>

      {/* Battle Ranking */}
      <BattleRanking ranking={battleRanking} loading={isLoading} />
    </div>
  );
};

export default BattlesTab;
