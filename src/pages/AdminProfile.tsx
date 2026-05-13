import { useState, useEffect, useCallback } from "react";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ProfileEditModal } from "@/components/profile/ProfileEditModal";
import { RedeemKeyDialog } from "@/components/RedeemKeyDialog";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useTeamLogo } from "@/hooks/useTeamLogo";
import { supabase } from "@/integrations/supabase/client";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldIcon,
  UsersIcon,
  ChartBarsIcon,
  SettingsIcon,
  LogoutIcon,
  CrownIcon,
  TrendUpIcon,
  ActivityLineIcon,
  DatabaseIcon,
  BellIcon,
  ZapIcon,
  ChevronRightIcon,
  AlertIcon,
  CheckCircleIcon,
  AtSignIcon,
  MapPinIcon,
  MailIcon,
  CalendarIcon,
  KeyIcon,
  ServerIcon,
  FileIcon,
  LoaderIcon,
  HeartIcon
} from "@/components/icons";
import { cn } from "@/lib/utils";
import { differenceInYears, parseISO } from "date-fns";

const AdminProfile = () => {
  const { user, signOut } = useAuth();
  const { subscriptionStatus } = useSubscription();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    premiumUsers: 0,
    eliteUsers: 0,
    totalMatches: 0,
    totalPredictions: 0,
    pendingBattles: 0
  });
  const { logoUrl: teamLogoUrl } = useTeamLogo(profile?.favorite_team || null);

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

    // Check if admin
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id);

    const hasAdminRole = rolesData?.some(r => r.role === 'admin');
    setIsAdmin(hasAdminRole || false);

    if (!hasAdminRole) {
      navigate('/profile');
      return;
    }

    // Fetch admin stats
    const [usersCount, premiumCount, eliteCount, matchesCount, predictionsCount, battlesCount] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('user_roles').select('id', { count: 'exact', head: true }).eq('role', 'premium'),
      supabase.from('user_roles').select('id', { count: 'exact', head: true }).eq('role', 'elite'),
      supabase.from('matches').select('id', { count: 'exact', head: true }),
      supabase.from('predictions').select('id', { count: 'exact', head: true }),
      supabase.from('battles').select('id', { count: 'exact', head: true }).eq('status', 'pending')
    ]);

    setAdminStats({
      totalUsers: usersCount.count || 0,
      premiumUsers: premiumCount.count || 0,
      eliteUsers: eliteCount.count || 0,
      totalMatches: matchesCount.count || 0,
      totalPredictions: predictionsCount.count || 0,
      pendingBattles: battlesCount.count || 0
    });

    setLoading(false);
  }, [user, navigate]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const getInitials = (name: string | null) => {
    if (!name) return "A";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const calculateAge = (birthDate: string | null) => {
    if (!birthDate) return null;
    try {
      return differenceInYears(new Date(), parseISO(birthDate));
    } catch {
      return null;
    }
  };

  const age = calculateAge(profile?.birth_date);
  const memberSince = profile?.created_at 
    ? new Date(profile.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 flex items-center justify-center">
          <LoaderIcon size={32} className="animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  const quickActions = [
    { label: "Dashboard Admin", href: "/admin", icon: ChartBarsIcon, color: "text-blue-500" },
    { label: "Chaves de Parceria", href: "/partnership-keys", icon: KeyIcon, color: "text-amber-500" },
    { label: "Debug Admin", href: "/debug-admin", icon: ServerIcon, color: "text-purple-500" },
    { label: "Estatísticas", href: "/stats", icon: TrendUpIcon, color: "text-emerald-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-6 sm:py-8">
        {/* Admin Header Banner */}
        <Card className="p-4 sm:p-6 mb-6 border-red-500/30 bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="p-2 sm:p-3 bg-red-500/20 rounded-full shrink-0">
              <ShieldIcon size={24} className="text-red-500" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-base sm:text-lg">Perfil do Administrador</h2>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">
                Acesso total ao sistema e gerenciamento
              </p>
            </div>
            <Badge className="bg-red-500 text-white shrink-0 text-xs">
              ADMIN
            </Badge>
          </div>
        </Card>

        {/* Profile Card */}
        <Card className="p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
            {/* Avatar with Admin Ring */}
            <div className="flex flex-col items-center sm:items-start gap-2">
              <div className="relative">
                <Avatar className="h-20 w-20 sm:h-24 sm:w-24 ring-2 ring-red-500 ring-offset-2 ring-offset-background">
                  <AvatarImage src={profile?.avatar_url || undefined} />
                  <AvatarFallback className="text-xl sm:text-2xl bg-red-500/20 text-red-500">
                    {getInitials(profile?.full_name || user?.user_metadata?.full_name)}
                  </AvatarFallback>
                </Avatar>
                {/* Admin Badge Overlay */}
                <div className="absolute -bottom-1 -right-1 bg-red-500 rounded-full p-1.5 border-2 border-background">
                  <ShieldIcon size={12} className="text-white" />
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold truncate">
                  {profile?.full_name || user?.user_metadata?.full_name || "Administrador"}
                </h1>
                {profile?.username && (
                  <p className="text-muted-foreground flex items-center justify-center sm:justify-start gap-1 text-sm">
                    <AtSignIcon size={12} />
                    {profile.username}
                  </p>
                )}
              </div>

              {/* Admin Badges */}
              <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                <Badge className="bg-red-500/10 text-red-500 border-red-500/20">
                  <ShieldIcon size={12} className="mr-1" />
                  Administrador
                </Badge>
                <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                  <CheckCircleIcon size={12} className="mr-1" />
                  Verificado
                </Badge>
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap justify-center sm:justify-start gap-3 text-xs sm:text-sm text-muted-foreground">
                {profile?.location && (
                  <span className="flex items-center gap-1">
                    <MapPinIcon size={12} />
                    {profile.location}
                  </span>
                )}
                {profile?.favorite_team && (
                  <span className="flex items-center gap-1.5">
                    {teamLogoUrl ? (
                      <img 
                        src={teamLogoUrl} 
                        alt={profile.favorite_team} 
                        className="h-4 w-4 object-contain"
                      />
                    ) : (
                      <HeartIcon size={12} className="text-red-500" />
                    )}
                    {profile.favorite_team}
                  </span>
                )}
                {user?.email && (
                  <span className="flex items-center gap-1">
                    <MailIcon size={12} />
                    <span className="truncate max-w-[150px]">{user.email}</span>
                  </span>
                )}
                {age && (
                  <span className="flex items-center gap-1">
                    <CalendarIcon size={12} />
                    {age} anos
                  </span>
                )}
              </div>

              {memberSince && (
                <p className="text-xs text-muted-foreground">
                  Membro desde {memberSince}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-row sm:flex-col gap-2 justify-center sm:justify-start shrink-0">
              <ProfileEditModal 
                profile={profile} 
                onProfileUpdated={fetchUserData}
              />
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogoutIcon size={16} className="mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </Card>

        {/* Admin Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          <Card className="p-3 sm:p-4 text-center">
            <UsersIcon size={20} className="mx-auto mb-1 text-blue-500" />
            <p className="text-lg sm:text-xl font-bold">{adminStats.totalUsers}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Usuários</p>
          </Card>
          <Card className="p-3 sm:p-4 text-center">
            <CrownIcon size={20} className="mx-auto mb-1 text-primary" />
            <p className="text-lg sm:text-xl font-bold">{adminStats.premiumUsers}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Premium</p>
          </Card>
          <Card className="p-3 sm:p-4 text-center">
            <ZapIcon size={20} className="mx-auto mb-1 text-yellow-500" />
            <p className="text-lg sm:text-xl font-bold">{adminStats.eliteUsers}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Elite</p>
          </Card>
          <Card className="p-3 sm:p-4 text-center">
            <ActivityLineIcon size={20} className="mx-auto mb-1 text-emerald-500" />
            <p className="text-lg sm:text-xl font-bold">{adminStats.totalMatches}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Partidas</p>
          </Card>
          <Card className="p-3 sm:p-4 text-center">
            <FileIcon size={20} className="mx-auto mb-1 text-purple-500" />
            <p className="text-lg sm:text-xl font-bold">{adminStats.totalPredictions}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Predições</p>
          </Card>
          <Card className="p-3 sm:p-4 text-center">
            <AlertIcon size={20} className="mx-auto mb-1 text-orange-500" />
            <p className="text-lg sm:text-xl font-bold">{adminStats.pendingBattles}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Batalhas</p>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-4 sm:p-6 mb-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <SettingsIcon size={16} />
            Ações Rápidas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {quickActions.map((action) => (
              <Link key={action.href} to={action.href}>
                <Button 
                  variant="outline" 
                  className="w-full justify-between h-auto py-3"
                >
                  <span className="flex items-center gap-2">
                    <action.icon size={16} className={action.color} />
                    <span className="text-sm">{action.label}</span>
                  </span>
                  <ChevronRightIcon size={16} className="text-muted-foreground" />
                </Button>
              </Link>
            ))}
          </div>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">Visão Geral</TabsTrigger>
            <TabsTrigger value="activity" className="text-xs sm:text-sm">Atividade</TabsTrigger>
            <TabsTrigger value="settings" className="text-xs sm:text-sm">Configurações</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card className="p-4 sm:p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <DatabaseIcon size={16} className="text-primary" />
                Status do Sistema
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Sistema de Predições</span>
                  <Badge className="bg-emerald-500/10 text-emerald-500">
                    <CheckCircleIcon size={12} className="mr-1" />
                    Operacional
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">API de Partidas</span>
                  <Badge className="bg-emerald-500/10 text-emerald-500">
                    <CheckCircleIcon size={12} className="mr-1" />
                    Operacional
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Pagamentos</span>
                  <Badge className="bg-emerald-500/10 text-emerald-500">
                    <CheckCircleIcon size={12} className="mr-1" />
                    Operacional
                  </Badge>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card className="p-4 sm:p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <BellIcon size={16} className="text-primary" />
                Atividade Recente
              </h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                <p>• Sistema funcionando normalmente</p>
                <p>• Todas as predições sendo geradas</p>
                <p>• Nenhum alerta crítico</p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card className="p-4 sm:p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <SettingsIcon size={16} className="text-primary" />
                Configurações Admin
              </h3>
              <div className="space-y-3">
                <Link to="/admin">
                  <Button variant="outline" className="w-full justify-start">
                    <ChartBarsIcon size={16} className="mr-2" />
                    Acessar Dashboard Completo
                  </Button>
                </Link>
                <RedeemKeyDialog />
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminProfile;