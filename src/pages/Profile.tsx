import { useState, useEffect, useCallback } from "react";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileStats } from "@/components/ProfileStats";
import { RecentActivity } from "@/components/RecentActivity";
import { PersonalizationPanel } from "@/components/PersonalizationPanel";
import PerformanceEvolutionChart from "@/components/profile/PerformanceEvolutionChart";
import PerformanceComparison from "@/components/profile/PerformanceComparison";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileBadges } from "@/components/profile/ProfileBadges";
import { ProfileRanking } from "@/components/profile/ProfileRanking";
import { ProfileSocial } from "@/components/profile/ProfileSocial";
import { ProfileTimeline } from "@/components/profile/ProfileTimeline";
import { ProfileLevelStreak } from "@/components/profile/ProfileLevelStreak";
import { ProfileSkillsRadar } from "@/components/profile/ProfileSkillsRadar";
import { UpgradeButton } from "@/components/UpgradeButton";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useVirtualWallet } from "@/hooks/useVirtualWallet";
import { useUserLevel } from "@/hooks/useUserLevel";
import { useStreak } from "@/hooks/useStreak";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import {
  TrendUpIcon,
  ChartBarsIcon,
  LoaderIcon,
  LoginIcon,
  CrownIcon,
  DollarIcon,
  ArrowRightIcon
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { RedeemKeyDialog } from "@/components/RedeemKeyDialog";
import { PWACacheResetButton } from "@/components/PWACacheResetButton";
import { DeleteAccountDialog } from "@/components/DeleteAccountDialog";
import BiometricLockToggle from "@/components/BiometricLockToggle";

const Profile = () => {
  const { user, signOut } = useAuth();
  const { subscriptionStatus, manageSubscription } = useSubscription();
  const { wallet, stats, loading: walletLoading } = useVirtualWallet();
  const { level, xp } = useUserLevel();
  const { streak } = useStreak();
  const [managingSubscription, setManagingSubscription] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = useCallback(async () => {
    if (!user) return;

    // Fetch profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileData) {
      setProfile(profileData);
    }

    // Fetch user roles
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id);

    if (rolesData) {
      setUserRoles(rolesData.map(r => r.role));
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const handleManageSubscription = async () => {
    setManagingSubscription(true);
    try {
      await manageSubscription();
    } catch (error) {
      console.error("Error managing subscription:", error);
    } finally {
      setManagingSubscription(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12">
          <Card className="p-12 text-center max-w-2xl mx-auto">
            <LoginIcon className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-3xl font-bold mb-4">Faça Login</h1>
            <p className="text-muted-foreground mb-6">
              Acesse seu perfil, estatísticas e histórico de apostas virtuais.
            </p>
            <Link to="/auth">
              <Button variant="neon" size="lg">
                Fazer Login
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  if (walletLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <ProfileSkeleton />
      </div>
    );
  }

  const isPremium = subscriptionStatus.subscribed;

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <Header />

      <div className="w-full max-w-full overflow-x-hidden px-4 py-8">
        {/* Subscription Status Banner */}
        {subscriptionStatus.subscribed && (
          <Card className="px-3 py-2.5 mb-4 border-primary/40 bg-gradient-to-r from-primary/5 to-accent/5 animate-fade-in">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-semibold text-sm truncate">
                    {subscriptionStatus.tier?.name}
                  </span>
                  <Badge className="bg-primary/20 text-primary text-[10px] px-1.5 py-0 h-4">Ativo</Badge>
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <RedeemKeyDialog />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleManageSubscription}
                  disabled={managingSubscription}
                  className="h-8 px-2.5 text-xs"
                >
                  {managingSubscription ? (
                    <LoaderIcon className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <>
                      <DollarIcon className="h-3.5 w-3.5 mr-1" />
                      Gerenciar
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Profile Header */}
        <div className="mb-8">
          <ProfileHeader
            user={user}
            profile={profile}
            subscriptionStatus={subscriptionStatus}
            userRoles={userRoles}
            onSignOut={signOut}
            onProfileUpdated={fetchUserData}
          />
        </div>

        {/* Level & Streak Bar */}
        <div className="mb-8">
          <ProfileLevelStreak 
            level={level} 
            xp={xp} 
            streak={streak} 
          />
        </div>

        {/* Premium CTA for Free Users */}
        {!isPremium && !userRoles.includes('admin') && (
          <Card className="p-6 mb-8 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="space-y-1">
                <h3 className="font-semibold">Acesse análises completas</h3>
                <p className="text-sm text-muted-foreground">
                  Fundamentos detalhados, histórico de precisão e contexto completo para cada partida.
                </p>
              </div>
              <UpgradeButton>
                Explorar Pro
                <ArrowRightIcon className="h-4 w-4 ml-2" />
              </UpgradeButton>
            </div>
          </Card>
        )}

        {/* Stats Grid */}
        <div className="mb-8">
          <ProfileStats />
        </div>

        {/* Skills Radar & Ranking Row */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <ProfileSkillsRadar 
            stats={{
              winRate: stats?.win_rate || 0,
              totalBets: stats?.total_bets || 0,
              streak: streak,
              consistency: Math.min(100, (stats?.total_bets || 0) * 2),
              avgOdds: 1.85,
              roi: stats?.roi || 0,
            }}
          />
          <ProfileRanking />
        </div>

        {/* Social Section */}
        <div className="mb-8">
          <ProfileSocial />
        </div>

        {/* Badges Section */}
        <div className="mb-8">
          <ProfileBadges />
        </div>

        {/* Timeline */}
        <div className="mb-8">
          <ProfileTimeline />
        </div>

        {/* Tabs - Simplified */}
        <Tabs defaultValue="history" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="history">Histórico</TabsTrigger>
            <TabsTrigger value="stats">Estatísticas</TabsTrigger>
            <TabsTrigger value="settings">Configurações</TabsTrigger>
          </TabsList>

          <TabsContent value="history" className="space-y-4">
            <RecentActivity />
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <ChartBarsIcon className="h-5 w-5 text-primary" />
                  Performance
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Total de Análises</span>
                    <span className="font-medium">{stats?.total_bets || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Acertos</span>
                    <span className="font-medium text-primary">{stats?.won_bets || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Erros</span>
                    <span className="font-medium text-muted-foreground">{stats?.lost_bets || 0}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-muted-foreground text-sm">Taxa de Acerto</span>
                    <span className="font-semibold text-lg">{stats?.win_rate?.toFixed(1) || 0}%</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <TrendUpIcon className="h-5 w-5 text-primary" />
                  Simulação
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Saldo Virtual</span>
                    <span className="font-medium">${wallet?.balance?.toFixed(2) || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Resultado</span>
                    <span className={cn(
                      "font-medium",
                      stats && stats.total_profit >= 0 ? "text-primary" : "text-muted-foreground"
                    )}>
                      {stats && stats.total_profit >= 0 ? '+' : ''}${stats?.total_profit?.toFixed(2) || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-muted-foreground text-sm">ROI</span>
                    <span className={cn(
                      "font-semibold text-lg",
                      stats && stats.roi >= 0 ? "text-primary" : "text-muted-foreground"
                    )}>
                      {stats?.roi?.toFixed(1) || 0}%
                    </span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Performance Evolution Chart */}
            <PerformanceEvolutionChart />

            {/* Performance Comparison vs Community */}
            <PerformanceComparison />
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <PersonalizationPanel />
            <BiometricLockToggle />
            <PWACacheResetButton />
            <Card className="p-4 border-destructive/30">
              <h3 className="text-sm font-semibold mb-1">Zona de perigo</h3>
              <p className="text-xs text-muted-foreground mb-3">
                Excluir sua conta apaga todos os dados em definitivo.
              </p>
              <DeleteAccountDialog />
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Profile;
