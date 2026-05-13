import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  TrophyIcon,
  TrendUpIcon,
  StreakFlameIcon,
  UsersIcon,
  AccuracyTargetIcon,
  AwardMedalIcon,
  ActivityLineIcon,
  CrownIcon,
} from "@/components/icons";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

interface Tipster {
  user_id: string;
  email: string;
  total_bets: number;
  wins: number;
  win_rate: number;
  profit: number;
}

export const LiveSidebar = () => {
  const { user } = useAuth();
  const [topTipsters, setTopTipsters] = useState<Tipster[]>([]);
  const [userStats, setUserStats] = useState({
    todayBets: 0,
    todayWins: 0,
    todayProfit: 0,
    weekProfit: 0,
    weekWinRate: 0,
  });

  useEffect(() => {
    const fetchTopTipsters = async () => {
      const { data } = await supabase
        .from("virtual_bets")
        .select(`
          user_id,
          result,
          profit_loss
        `)
        .eq("status", "settled")
        .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      if (data) {
        const userStats = data.reduce((acc: any, bet) => {
          if (!acc[bet.user_id]) {
            acc[bet.user_id] = { total_bets: 0, wins: 0, profit: 0 };
          }
          acc[bet.user_id].total_bets++;
          if (bet.result === "won") acc[bet.user_id].wins++;
          acc[bet.user_id].profit += Number(bet.profit_loss || 0);
          return acc;
        }, {});

        const userIds = Object.keys(userStats);
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, email")
          .in("id", userIds);

        const tipsters = profiles?.map((profile) => ({
          user_id: profile.id,
          email: profile.email,
          total_bets: userStats[profile.id].total_bets,
          wins: userStats[profile.id].wins,
          win_rate: (userStats[profile.id].wins / userStats[profile.id].total_bets) * 100,
          profit: userStats[profile.id].profit,
        })) || [];

        tipsters.sort((a, b) => b.win_rate - a.win_rate);
        setTopTipsters(tipsters.slice(0, 5) as Tipster[]);
      }
    };

    const fetchUserStats = async () => {
      if (!user) return;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { data: todayBets } = await supabase
        .from("virtual_bets")
        .select("result, profit_loss")
        .eq("user_id", user.id)
        .gte("created_at", today.toISOString());

      const { data: weekBets } = await supabase
        .from("virtual_bets")
        .select("result, profit_loss")
        .eq("user_id", user.id)
        .gte("created_at", weekAgo.toISOString());

      if (todayBets) {
        const wins = todayBets.filter((b) => b.result === "won").length;
        const profit = todayBets.reduce((sum, b) => sum + Number(b.profit_loss || 0), 0);
        setUserStats((prev) => ({
          ...prev,
          todayBets: todayBets.length,
          todayWins: wins,
          todayProfit: profit,
        }));
      }

      if (weekBets && weekBets.length > 0) {
        const wins = weekBets.filter((b) => b.result === "won").length;
        const profit = weekBets.reduce((sum, b) => sum + Number(b.profit_loss || 0), 0);
        const winRate = (wins / weekBets.length) * 100;
        setUserStats((prev) => ({
          ...prev,
          weekProfit: profit,
          weekWinRate: winRate,
        }));
      }
    };

    fetchTopTipsters();
    fetchUserStats();

    const interval = setInterval(() => {
      fetchTopTipsters();
      fetchUserStats();
    }, 60000);

    return () => clearInterval(interval);
  }, [user]);

  return (
    <div className="space-y-4 sticky top-20">
      {/* Top Tipsters */}
      <Card className="p-4 border-primary/20">
        <div className="flex items-center gap-2 mb-4">
          <TrophyIcon size={20} className="text-primary" />
          <h3 className="font-bold">Top Tipsters</h3>
          <Badge variant="secondary" className="ml-auto text-xs">
            Semanal
          </Badge>
        </div>

        <div className="space-y-3">
          {topTipsters.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Nenhum tipster ativo ainda
            </p>
          ) : (
            topTipsters.map((tipster, idx) => (
              <div
                key={tipster.user_id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="relative">
                  <Avatar className="h-10 w-10 border-2 border-primary/20">
                    <AvatarFallback className="text-xs">
                      {tipster.email.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {idx === 0 && (
                    <div className="absolute -top-1 -right-1">
                      <CrownIcon size={16} className="text-yellow-500" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    @{tipster.email.split("@")[0]}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <AccuracyTargetIcon size={12} />
                      {tipster.win_rate.toFixed(0)}%
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendUpIcon size={12} />
                      {tipster.profit > 0 ? "+" : ""}
                      {tipster.profit.toFixed(0)}
                    </span>
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className="text-xs bg-primary/10 text-primary border-primary/20"
                >
                  #{idx + 1}
                </Badge>
              </div>
            ))
          )}
        </div>

        <Link to="/community">
          <Button variant="outline" className="w-full mt-4" size="sm">
            <UsersIcon size={16} className="mr-2" />
            Ver Ranking Completo
          </Button>
        </Link>
      </Card>

      {/* User Quick Stats */}
      {user && (
        <Card className="p-4 border-accent/20 bg-gradient-to-br from-card to-accent/5">
          <div className="flex items-center gap-2 mb-4">
            <ActivityLineIcon size={20} className="text-accent" />
            <h3 className="font-bold">Suas Estatísticas</h3>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-2">Hoje</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground">Análises</p>
                  <p className="text-lg font-bold">{userStats.todayBets}</p>
                </div>
                <div className="p-2 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground">Acertos</p>
                  <p className="text-lg font-bold text-primary">
                    {userStats.todayWins}
                    {userStats.todayBets > 0 && (
                      <span className="text-xs ml-1">
                        ({((userStats.todayWins / userStats.todayBets) * 100).toFixed(0)}%)
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="mt-2 p-2 rounded-lg bg-background/50">
                <p className="text-xs text-muted-foreground">Lucro</p>
                <p
                  className={`text-lg font-bold ${
                    userStats.todayProfit >= 0 ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {userStats.todayProfit >= 0 ? "+" : ""}R$ {userStats.todayProfit.toFixed(2)}
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-xs text-muted-foreground mb-2">Esta Semana</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground">Win Rate</p>
                  <p className="text-lg font-bold text-accent">
                    {userStats.weekWinRate.toFixed(0)}%
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-background/50">
                  <p className="text-xs text-muted-foreground">ROI</p>
                  <p
                    className={`text-lg font-bold ${
                      userStats.weekProfit >= 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    {userStats.weekProfit >= 0 ? "+" : ""}
                    {userStats.weekProfit.toFixed(0)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Link to="/dashboard">
            <Button variant="outline" className="w-full mt-4" size="sm">
              <AwardMedalIcon size={16} className="mr-2" />
              Ver Dashboard Completo
            </Button>
          </Link>
        </Card>
      )}

      {/* Live Activity Feed */}
      <Card className="p-4 border-muted">
        <div className="flex items-center gap-2 mb-4">
          <StreakFlameIcon size={20} className="text-orange-500" />
          <h3 className="font-bold">Atividade ao Vivo</h3>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-2 rounded-lg bg-muted/30">
            <p className="text-muted-foreground">
              <AccuracyTargetIcon size={12} className="inline mr-1" />
              <span className="font-semibold">Comunidade</span> está com{" "}
              <span className="text-primary font-bold">78%</span> de confiança em Bayern
            </p>
          </div>

          <div className="p-2 rounded-lg bg-muted/30">
            <p className="text-muted-foreground">
              <TrendUpIcon size={12} className="inline mr-1" />
              <span className="font-semibold">@ProBetter</span> acertou{" "}
              <span className="text-green-500 font-bold">+R$150</span> em Liverpool
            </p>
          </div>

          <div className="p-2 rounded-lg bg-muted/30">
            <p className="text-muted-foreground">
              <StreakFlameIcon size={12} className="inline mr-1" />
              <span className="font-semibold">Streak</span> de{" "}
              <span className="text-orange-500 font-bold">15 acertos</span> ativo agora!
            </p>
          </div>
        </div>

        <Button asChild variant="ghost" className="w-full mt-4" size="sm">
          <Link to="/insights/live-activities">Ver Mais Atividades →</Link>
        </Button>
      </Card>

      {/* Premium CTA */}
      <Card className="p-4 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="text-center space-y-3">
          <CrownIcon size={32} className="text-primary mx-auto" />
          <h4 className="font-bold">Desbloqueie Recursos Elite</h4>
          <p className="text-xs text-muted-foreground">
            Acesse análises avançadas, alertas em tempo real e áudio exclusivo
          </p>
          <Link to="/plans">
            <Button variant="neon" className="w-full" size="sm">
              Ver Planos Premium
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};
