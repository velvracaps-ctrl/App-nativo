import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import Header from '@/components/Header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Skeleton } from '@/components/ui/skeleton';
import { usePublicProfile } from '@/hooks/usePublicProfile';
import { useAuth } from '@/hooks/useAuth';
import { useFollowers } from '@/hooks/useFollowers';
import { useCommunityBadges } from '@/hooks/useCommunityBadges';
import { useUserRank } from '@/hooks/useUserRank';
import { useTeamLogo } from '@/hooks/useTeamLogo';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import ShareableProfileCard from '@/components/community/ShareableProfileCard';
import { BadgeImage } from '@/components/BadgeImage';
import { 
  TrophyIcon, 
  TargetIcon, 
  TrendUpIcon, 
  CalendarIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  CloseIcon,
  ClockIcon,
  ChartIcon,
  UsersIcon,
  ShieldIcon,
  ZapIcon
} from '@/components/icons';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { MessageCircle } from 'lucide-react';
import { useDirectMessages } from '@/hooks/useDirectMessages';
import { PageHeader } from '@/components/native/PageHeader';

// Local icon definitions for icons not in the library
const MedalIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M15.5 14.5L18 22l-6-2-6 2 2.5-7.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CrownIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M2 17L12 4l10 13H2z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 21h14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <circle cx="12" cy="14" r="2" fill="currentColor"/>
  </svg>
);

const UserPlusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M19 8v6M22 11h-6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const UserMinusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M22 11h-6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const XCircleIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const UserIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
  </svg>
);

const AwardIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ActivityIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const HeartIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const FileTextIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const PublicProfile = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { profile, stats, posts, badges, loading, error } = usePublicProfile(userId);
  const { isFollowing, toggleFollow, followersCount, followingCount } = useFollowers();
  const { checkAndAwardCommunityBadges } = useCommunityBadges();
  const { data: userRank } = useUserRank(userId);
  const { logoUrl: teamLogoUrl } = useTeamLogo(profile?.favorite_team || null);
  const { checkMutualFollow, startConversation } = useDirectMessages();

  // Fetch user roles for badges
  const { data: userRoles } = useQuery({
    queryKey: ['user-roles', userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);
      return data?.map(r => r.role) || [];
    },
    enabled: !!userId,
  });

  // Fetch global ranking
  const { data: globalRank } = useQuery({
    queryKey: ['global-rank', userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data: wallets } = await supabase
        .from('virtual_wallets')
        .select('user_id, balance')
        .order('balance', { ascending: false });

      if (!wallets) return null;
      const userIndex = wallets.findIndex(w => w.user_id === userId);
      if (userIndex === -1) return null;

      return {
        rank: userIndex + 1,
        total: wallets.length,
        balance: wallets[userIndex].balance
      };
    },
    enabled: !!userId,
  });

  // Fetch followers count for this specific user
  const { data: profileFollowers } = useQuery({
    queryKey: ['profile-followers-count', userId],
    queryFn: async () => {
      if (!userId) return { followers: 0, following: 0 };
      
      const [{ count: followers }, { count: following }] = await Promise.all([
        supabase.from('tipster_followers').select('*', { count: 'exact', head: true }).eq('tipster_id', userId),
        supabase.from('tipster_followers').select('*', { count: 'exact', head: true }).eq('follower_id', userId)
      ]);
      
      return { followers: followers || 0, following: following || 0 };
    },
    enabled: !!userId,
  });

  const isOwnProfile = currentUser?.id === userId;
  const userIsFollowing = userId ? isFollowing(userId) : false;

  // Check mutual follow for messaging
  const { data: isMutualFollow } = useQuery({
    queryKey: ['mutual-follow', currentUser?.id, userId],
    queryFn: async () => {
      if (!userId || !currentUser?.id || isOwnProfile) return false;
      return await checkMutualFollow(userId);
    },
    enabled: !!userId && !!currentUser?.id && !isOwnProfile,
  });

  const handleStartChat = async () => {
    if (!userId) return;
    const conversationId = await startConversation.mutateAsync(userId);
    if (conversationId) {
      navigate('/messages');
    }
  };

  // Check and award badges when viewing own profile or any profile with activity
  useEffect(() => {
    if (!loading && userId && stats && stats.totalBets > 0) {
      checkAndAwardCommunityBadges(userId);
    }
  }, [loading, userId, stats, checkAndAwardCommunityBadges]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <TrophyIcon className="h-4 w-4 text-yellow-500" />;
    if (rank === 2) return <MedalIcon className="h-4 w-4 text-gray-400" />;
    if (rank === 3) return <MedalIcon className="h-4 w-4 text-amber-600" />;
    return <TrendUpIcon className="h-4 w-4 text-primary" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex justify-center items-center h-[60vh]">
          <LoadingSpinner size="lg" text="Carregando perfil..." />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12">
          <Card className="p-12 text-center max-w-2xl mx-auto">
            <UserIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h1 className="text-2xl font-bold mb-2">Perfil não encontrado</h1>
            <p className="text-muted-foreground mb-6">
              Este usuário não existe ou seu perfil não está disponível.
            </p>
            <Link to="/community">
              <Button>
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Voltar para Comunidade
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  // Exibir nome real apenas se o usuário permitir, senão priorizar username
  const displayName = profile.show_real_name && profile.full_name 
    ? profile.full_name 
    : (profile.username ? `@${profile.username}` : (profile.full_name || 'Usuário'));
  const initials = (profile.full_name || profile.username || 'U').slice(0, 2).toUpperCase();

  const getValidationBadge = (status: string | null) => {
    switch (status) {
      case 'correct':
        return <Badge className="bg-primary/20 text-primary gap-1"><CheckCircleIcon className="h-3 w-3" /> Acertou</Badge>;
      case 'incorrect':
        return <Badge variant="destructive" className="gap-1"><XCircleIcon className="h-3 w-3" /> Errou</Badge>;
      default:
        return <Badge variant="secondary" className="gap-1"><ClockIcon className="h-3 w-3" /> Pendente</Badge>;
    }
  };

  const getConfidenceBadge = (confidence: string) => {
    const colors: Record<string, string> = {
      'Alta': 'bg-primary/20 text-primary',
      'Média': 'bg-yellow-500/20 text-yellow-600',
      'Baixa': 'bg-muted text-muted-foreground'
    };
    return <Badge className={colors[confidence] || colors['Média']}>{confidence}</Badge>;
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background pb-24">
      <Header />
      <PageHeader title={profile?.username ? `@${profile.username}` : 'Perfil'} backTo="/community" />
      
      <div className="w-full max-w-full overflow-x-hidden px-4 py-6">
        {/* Back button */}
        <Link to="/community" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeftIcon className="h-4 w-4" />
          Voltar para Comunidade
        </Link>

        {/* Profile Header */}
        <Card className="p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            {/* Avatar with role ring */}
            <div className="relative">
              <Avatar className={cn(
                "h-24 w-24",
                userRoles?.includes('admin') 
                  ? "ring-4 ring-red-500 ring-offset-2 ring-offset-background" 
                  : userRoles?.includes('elite')
                  ? "ring-4 ring-yellow-500 ring-offset-2 ring-offset-background"
                  : userRoles?.includes('premium')
                  ? "ring-4 ring-primary ring-offset-2 ring-offset-background"
                  : "ring-4 ring-primary/20"
              )}>
                {profile.avatar_url && <AvatarImage src={profile.avatar_url} />}
                <AvatarFallback className={cn(
                  "text-2xl",
                  userRoles?.includes('admin') 
                    ? "bg-red-500/20 text-red-500" 
                    : "bg-gradient-to-br from-primary to-accent text-white"
                )}>
                  {initials}
                </AvatarFallback>
              </Avatar>
              {/* Role Badge Overlay */}
              {userRoles?.includes('admin') && (
                <div className="absolute -bottom-1 -right-1 bg-red-500 rounded-full p-1.5 border-2 border-background">
                  <ShieldIcon className="h-3 w-3 text-white" />
                </div>
              )}
              {userRoles?.includes('elite') && !userRoles?.includes('admin') && (
                <div className="absolute -bottom-1 -right-1 bg-yellow-500 rounded-full p-1.5 border-2 border-background">
                  <ZapIcon className="h-3 w-3 text-white" />
                </div>
              )}
              {userRoles?.includes('premium') && !userRoles?.includes('admin') && !userRoles?.includes('elite') && (
                <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-1.5 border-2 border-background">
                  <CrownIcon className="h-3 w-3 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap mb-2">
                <h1 className="text-2xl md:text-3xl font-bold">{displayName}</h1>
                
                {/* Role Badges */}
                {userRoles?.includes('admin') && (
                  <Badge className="bg-red-500/10 text-red-500 border-red-500/20 gap-1">
                    <ShieldIcon className="h-3 w-3" />
                    Admin
                  </Badge>
                )}
                {userRoles?.includes('elite') && (
                  <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 gap-1">
                    <ZapIcon className="h-3 w-3" />
                    Elite
                  </Badge>
                )}
                {userRoles?.includes('premium') && !userRoles?.includes('elite') && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 gap-1">
                    <CrownIcon className="h-3 w-3" />
                    Premium
                  </Badge>
                )}
                
                {badges.length > 0 && (
                  <Badge variant="secondary" className="gap-1">
                    <TrophyIcon className="h-3 w-3" />
                    {badges.length} badges
                  </Badge>
                )}
              </div>
              
              {/* Bio */}
              {profile.bio && (
                <p className="text-sm text-muted-foreground mt-1 flex items-start gap-2">
                  <FileTextIcon className="h-4 w-4 shrink-0 mt-0.5" />
                  {profile.bio}
                </p>
              )}

              {/* Favorite Team */}
              {profile.favorite_team && (
                <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                  {teamLogoUrl ? (
                    <img 
                      src={teamLogoUrl} 
                      alt={profile.favorite_team} 
                      className="h-5 w-5 object-contain"
                    />
                  ) : (
                    <HeartIcon className="h-4 w-4 text-red-500" />
                  )}
                  Time do coração: <strong>{profile.favorite_team}</strong>
                </p>
              )}
              
              <div className="flex items-center gap-4 text-sm flex-wrap mt-2">
                <span><strong>{profileFollowers?.followers || 0}</strong> seguidores</span>
                <span><strong>{profileFollowers?.following || 0}</strong> seguindo</span>
                <span><strong>{posts.length}</strong> palpites</span>
              </div>

              {/* Rankings Row */}
              <div className="flex items-center gap-3 mt-3">
                {globalRank && (
                  <Badge variant="outline" className="gap-1 py-1">
                    {getRankIcon(globalRank.rank)}
                    #{globalRank.rank} Global
                  </Badge>
                )}
                {userRank && (
                  <Badge variant="outline" className="gap-1 py-1">
                    <ActivityIcon className="h-3 w-3 text-primary" />
                    #{userRank.rank} Semanal ({userRank.accuracy.toFixed(0)}%)
                  </Badge>
                )}
              </div>
            </div>

            {!isOwnProfile && currentUser && userId && (
              <div className="flex flex-col gap-2">
                <Button 
                  variant={userIsFollowing ? "outline" : "default"}
                  onClick={() => toggleFollow(userId)}
                  className="gap-2"
                >
                  {userIsFollowing ? (
                    <>
                      <UserMinusIcon className="h-4 w-4" />
                      Deixar de Seguir
                    </>
                  ) : (
                    <>
                      <UserPlusIcon className="h-4 w-4" />
                      Seguir
                    </>
                  )}
                </Button>
                
                {isMutualFollow && (
                  <Button 
                    variant="outline"
                    onClick={handleStartChat}
                    className="gap-2"
                    disabled={startConversation.isPending}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Enviar Mensagem
                  </Button>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2">
              {isOwnProfile && (
                <Link to="/profile">
                  <Button variant="outline" className="w-full">Editar Perfil</Button>
                </Link>
              )}
              
              {stats && stats.totalBets > 0 && (
                <ShareableProfileCard
                  profile={profile}
                  stats={stats}
                  badges={badges}
                  rank={userRank?.rank}
                />
              )}
            </div>
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 text-center">
            <TargetIcon className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{stats?.totalBets || 0}</p>
            <p className="text-xs text-muted-foreground">Total Palpites</p>
          </Card>
          
          <Card className="p-4 text-center">
            <TrophyIcon className="h-6 w-6 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold text-primary">{stats?.wonBets || 0}</p>
            <p className="text-xs text-muted-foreground">Acertos</p>
          </Card>
          
          <Card className="p-4 text-center">
            <XCircleIcon className="h-6 w-6 mx-auto mb-2 text-destructive" />
            <p className="text-2xl font-bold text-destructive">{stats?.lostBets || 0}</p>
            <p className="text-xs text-muted-foreground">Erros</p>
          </Card>
          
          <Card className="p-4 text-center">
            <ChartIcon className="h-6 w-6 mx-auto mb-2 text-accent" />
            <p className="text-2xl font-bold text-accent">{stats?.winRate.toFixed(1) || 0}%</p>
            <p className="text-xs text-muted-foreground">Taxa de Acerto</p>
          </Card>
        </div>

        {/* Win Rate Progress */}
        {stats && stats.totalBets > 0 && (
          <Card className="p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Taxa de Acerto</span>
              <span className="text-sm text-muted-foreground">
                {stats.wonBets} de {stats.wonBets + stats.lostBets} validados
              </span>
            </div>
            <Progress 
              value={stats.winRate} 
              className="h-3"
            />
            <p className="text-xs text-muted-foreground mt-2">
              {stats.winRate >= 60 ? '🔥 Excelente performance!' : 
               stats.winRate >= 50 ? '👍 Bom desempenho!' : 
               'Continue tentando!'}
            </p>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="predictions" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="predictions">Palpites</TabsTrigger>
            <TabsTrigger value="badges">Conquistas</TabsTrigger>
          </TabsList>

          <TabsContent value="predictions" className="space-y-4">
            {posts.length === 0 ? (
              <Card className="p-12 text-center">
                <TargetIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Nenhum palpite ainda</h3>
                <p className="text-sm text-muted-foreground">
                  Este usuário ainda não compartilhou palpites.
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {posts.map((post) => (
                  <Card key={post.id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getValidationBadge(post.validation_status)}
                        {getConfidenceBadge(post.confidence)}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(post.created_at), { 
                          addSuffix: true, 
                          locale: ptBR 
                        })}
                      </span>
                    </div>

                    {post.match && (
                      <div className="mb-2 p-2 bg-muted/50 rounded-lg">
                        <p className="text-sm font-medium">
                          {post.match.home_team} vs {post.match.away_team}
                        </p>
                        {post.match.status === 'finished' && (
                          <p className="text-xs text-muted-foreground">
                            Resultado: {post.match.home_score} x {post.match.away_score}
                          </p>
                        )}
                      </div>
                    )}

                    <p className="font-semibold mb-1">{post.prediction}</p>
                    {post.reasoning && (
                      <p className="text-sm text-muted-foreground">{post.reasoning}</p>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="badges" className="space-y-4">
            {badges.length === 0 ? (
              <Card className="p-12 text-center">
                <AwardIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Nenhuma conquista ainda</h3>
                <p className="text-sm text-muted-foreground">
                  Este usuário ainda não desbloqueou conquistas.
                </p>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {badges.map((badge) => (
                  <Card key={badge.id} className="p-4 flex items-center gap-4 group hover:border-primary/50 transition-all">
                    <BadgeImage 
                      name={badge.name} 
                      size="lg" 
                      showGlow 
                      className="group-hover:scale-110 transition-transform"
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold flex items-center gap-2">
                        {badge.icon} {badge.name}
                      </h4>
                      <p className="text-sm text-muted-foreground">{badge.description}</p>
                      <p className="text-xs text-primary mt-1 font-medium">
                        ✅ Conquistado {formatDistanceToNow(new Date(badge.earned_at), { 
                          addSuffix: true, 
                          locale: ptBR 
                        })}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PublicProfile;
