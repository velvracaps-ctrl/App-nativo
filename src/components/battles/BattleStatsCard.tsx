import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { TrophyIcon, TargetIcon, FlameIcon, TrendUpIcon, TrendDownIcon, UsersIcon, ChartIcon } from '@/components/icons';
import { useBattleStats } from '@/hooks/useBattleStats';
import { useCommunityProfiles } from '@/hooks/useCommunityProfiles';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { cn } from '@/lib/utils';

// Local icon definitions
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

const CrownIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M2 17L12 4l10 13H2z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 21h14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <circle cx="12" cy="14" r="2" fill="currentColor"/>
  </svg>
);

const LineChartIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M3 3v18h18" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7 16l4-4 4 4 6-6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface BattleStatsCardProps {
  userId?: string;
  compact?: boolean;
}

const BattleStatsCard: React.FC<BattleStatsCardProps> = ({ userId, compact = false }) => {
  const { stats, isLoading } = useBattleStats(userId);
  
  const rivalIds = stats.mostFrequentRival ? [stats.mostFrequentRival.opponentId] : [];
  const { getDisplayName, getInitials } = useCommunityProfiles(rivalIds);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (stats.totalBattles === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-8 text-center">
          <SwordsIcon className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
          <p className="text-muted-foreground">Nenhuma batalha concluída ainda</p>
          <p className="text-sm text-muted-foreground/70">
            Complete batalhas para ver suas estatísticas
          </p>
        </CardContent>
      </Card>
    );
  }

  if (compact) {
    return (
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/20 p-2 rounded-full">
                <TrophyIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Win Rate</p>
                <p className="text-xl font-bold">{stats.winRate.toFixed(1)}%</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Sequência</p>
              <div className="flex items-center gap-1">
                <FlameIcon className="h-4 w-4 text-orange-500" />
                <span className="font-bold">{stats.currentStreak}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <ChartIcon className="h-5 w-5 text-primary" />
          Estatísticas de Batalha
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Win Rate */}
          <div className="text-center p-4 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-xl border border-green-500/20">
            <TargetIcon className="h-6 w-6 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold text-green-500">{stats.winRate.toFixed(1)}%</p>
            <p className="text-xs text-muted-foreground">Win Rate</p>
          </div>

          {/* Total Battles */}
          <div className="text-center p-4 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/20">
            <SwordsIcon className="h-6 w-6 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold text-blue-500">{stats.totalBattles}</p>
            <p className="text-xs text-muted-foreground">Batalhas</p>
          </div>

          {/* Current Streak */}
          <div className="text-center p-4 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-xl border border-orange-500/20">
            <FlameIcon className="h-6 w-6 mx-auto mb-2 text-orange-500" />
            <p className="text-2xl font-bold text-orange-500">{stats.currentStreak}</p>
            <p className="text-xs text-muted-foreground">Sequência Atual</p>
          </div>

          {/* Best Streak */}
          <div className="text-center p-4 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 rounded-xl border border-yellow-500/20">
            <CrownIcon className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
            <p className="text-2xl font-bold text-yellow-500">{stats.bestStreak}</p>
            <p className="text-xs text-muted-foreground">Melhor Sequência</p>
          </div>
        </div>

        {/* Win/Loss Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-green-500 font-medium">{stats.wins} Vitórias</span>
            <span className="text-red-500 font-medium">{stats.losses} Derrotas</span>
          </div>
          <div className="flex h-3 rounded-full overflow-hidden bg-muted">
            <div 
              className="bg-gradient-to-r from-green-500 to-emerald-500 transition-all"
              style={{ width: `${stats.winRate}%` }}
            />
            <div 
              className="bg-gradient-to-r from-red-500 to-rose-500 transition-all"
              style={{ width: `${100 - stats.winRate}%` }}
            />
          </div>
        </div>

        <Separator />

        {/* Financial Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <TrendUpIcon className="h-5 w-5 mx-auto mb-1 text-green-500" />
            <p className="text-lg font-bold text-green-500">+{stats.totalEarnings}</p>
            <p className="text-xs text-muted-foreground">Ganhos</p>
          </div>
          <div className="text-center">
            <TrendDownIcon className="h-5 w-5 mx-auto mb-1 text-red-500" />
            <p className="text-lg font-bold text-red-500">-{stats.totalLosses}</p>
            <p className="text-xs text-muted-foreground">Perdas</p>
          </div>
          <div className="text-center">
            <TrophyIcon className="h-5 w-5 mx-auto mb-1 text-primary" />
            <p className={`text-lg font-bold ${stats.netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {stats.netProfit >= 0 ? '+' : ''}{stats.netProfit}
            </p>
            <p className="text-xs text-muted-foreground">Lucro Líquido</p>
          </div>
        </div>

        {/* Recent Form */}
        {stats.recentForm.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="text-sm font-medium mb-2">Forma Recente</p>
              <div className="flex gap-1">
                {stats.recentForm.map((result, index) => (
                  <Badge 
                    key={index}
                    variant={result === 'W' ? 'default' : 'destructive'}
                    className={`w-8 h-8 p-0 flex items-center justify-center text-xs font-bold ${
                      result === 'W' 
                        ? 'bg-green-500 hover:bg-green-600' 
                        : 'bg-red-500 hover:bg-red-600'
                    }`}
                  >
                    {result}
                  </Badge>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Most Frequent Rival */}
        {stats.mostFrequentRival && (
          <>
            <Separator />
            <div>
              <p className="text-sm font-medium mb-3 flex items-center gap-2">
                <UsersIcon className="h-4 w-4" />
                Rival Mais Frequente
              </p>
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                    <AvatarFallback>
                      {getInitials(stats.mostFrequentRival.opponentId)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">
                      {getDisplayName(stats.mostFrequentRival.opponentId)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {stats.mostFrequentRival.battles} batalhas
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className="text-green-500 font-bold">{stats.mostFrequentRival.wins}V</span>
                    <span className="text-muted-foreground">-</span>
                    <span className="text-red-500 font-bold">{stats.mostFrequentRival.losses}D</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {((stats.mostFrequentRival.wins / stats.mostFrequentRival.battles) * 100).toFixed(0)}% win rate
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Monthly Evolution Chart */}
        {stats.battlesByMonth.length > 1 && (
          <>
            <Separator />
            <div>
              <p className="text-sm font-medium mb-3 flex items-center gap-2">
                <LineChartIcon className="h-4 w-4" />
                Evolução Mensal
              </p>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={stats.battlesByMonth.map(item => ({
                      ...item,
                      month: item.month.split('-')[1] + '/' + item.month.split('-')[0].slice(2)
                    }))}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorWins" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorLosses" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fontSize: 12 }}
                      className="text-muted-foreground"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      className="text-muted-foreground"
                      allowDecimals={false}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="wins"
                      name="Vitórias"
                      stroke="#22c55e"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorWins)"
                    />
                    <Area
                      type="monotone"
                      dataKey="losses"
                      name="Derrotas"
                      stroke="#ef4444"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorLosses)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default BattleStatsCard;
