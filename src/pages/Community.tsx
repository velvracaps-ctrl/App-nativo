import React, { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  TrophyIcon, 
  MessageIcon, 
  FlameIcon,
  UsersIcon,
  AlertIcon,
  RadioIcon,
  MailIcon
} from "@/components/icons";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Componentes modulares
import CommunityStats from "@/components/community/CommunityStats";
import PostCard from "@/components/community/PostCard";
import CommentsSection from "@/components/community/CommentsSection";
import LeaderboardCard from "@/components/community/LeaderboardCard";
import FollowingFeed from "@/components/community/FollowingFeed";
import AccuracyRanking from "@/components/community/AccuracyRanking";
import LiveMatchesChat from "@/components/community/LiveMatchesChat";
import BattlesTab from "@/components/battles/BattlesTab";
import { PremiumTeaser } from "@/components/PremiumTeaser";
import { useCommunityProfiles } from "@/hooks/useCommunityProfiles";
import { useFollowers } from "@/hooks/useFollowers";
import { useSubscription } from "@/hooks/useSubscription";
import communityBanner from "@/assets/community-banner.png";

interface CommunityPost {
  id: string;
  user_id: string;
  match_id?: string;
  prediction: string;
  confidence: string;
  reasoning?: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
}

const Community = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { subscriptionStatus } = useSubscription();
  const [searchParams] = useSearchParams();
  const [newPost, setNewPost] = useState({ prediction: "", confidence: "Média", reasoning: "" });
  const tabFromUrl = searchParams.get('tab') || 'feed';
  const [activeTab, setActiveTab] = useState(tabFromUrl);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [commentsOpen, setCommentsOpen] = useState(false);
  
  // Sync tab with URL param
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['feed', 'chat', 'seguindo', 'ranking', 'batalhas'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);
  
  const isPremium = subscriptionStatus.subscribed;

  // Fetch community posts
  const { data: posts = [], isLoading: loadingPosts, error: postsError } = useQuery({
    queryKey: ['community-posts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('community_posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) {
        console.error('[COMMUNITY] Erro ao buscar posts:', error);
        throw error;
      }
      return data || [];
    },
    enabled: !authLoading && !!user,
    staleTime: 30000,
    retry: 2,
  });

  // Fetch user likes
  const { data: userLikes = [] } = useQuery({
    queryKey: ['user-likes', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', user.id);
      return data?.map(l => l.post_id) || [];
    },
    enabled: !!user,
  });

  // Fetch leaderboard
  const { data: leaderboard = [], isLoading: loadingLeaderboard, error: leaderboardError } = useQuery({
    queryKey: ['community-leaderboard'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('virtual_wallets')
        .select('user_id, balance')
        .order('balance', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !authLoading && !!user,
    staleTime: 60000,
  });

  // Profiles hook
  const postUserIds = useMemo(() => posts.map(p => p.user_id), [posts]);
  const { getDisplayName, getInitials, profiles, isVerified } = useCommunityProfiles(postUserIds);

  // Followers hook
  const { followingCount, followersCount } = useFollowers();

  // Create post mutation
  const createPostMutation = useMutation({
    mutationFn: async (postData: typeof newPost) => {
      if (!user) throw new Error('Usuário não autenticado');
      
      const { data, error } = await supabase
        .from('community_posts')
        .insert({
          user_id: user.id,
          prediction: postData.prediction,
          confidence: postData.confidence,
          reasoning: postData.reasoning || null
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      setNewPost({ prediction: "", confidence: "Média", reasoning: "" });
      toast({
        title: "Palpite publicado!",
        description: "Sua previsão foi compartilhada com a comunidade."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao publicar",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Like post mutation - agora usa triggers automáticos para contagem
  const likePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      if (!user) throw new Error('Usuário não autenticado');
      
      const isLiked = userLikes.includes(postId);
      
      if (isLiked) {
        // Unlike - trigger atualiza contador automaticamente
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        // Like - trigger atualiza contador automaticamente
        const { error } = await supabase
          .from('post_likes')
          .insert({ post_id: postId, user_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      queryClient.invalidateQueries({ queryKey: ['user-likes'] });
    }
  });

  const handleCreatePost = () => {
    if (!newPost.prediction.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Digite seu palpite antes de publicar.",
        variant: "destructive"
      });
      return;
    }
    createPostMutation.mutate(newPost);
  };

  const handleOpenComments = (postId: string) => {
    setSelectedPostId(postId);
    setCommentsOpen(true);
  };

  const handleShare = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    const shareText = `🎯 Palpite: ${post.prediction}\n\nConfira mais na comunidade!`;
    
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
      } catch (error) {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast({ title: "Link copiado!" });
    }
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <Header />
      
      <div className="w-full max-w-full overflow-x-hidden px-4 py-6">
        {/* Header da Comunidade */}
        <div className="mb-8">
          {/* Stats Cards - Componente modular */}
          <div>
            <CommunityStats />
          </div>

          {/* Banner da Comunidade */}
          <div className="mt-4 relative overflow-hidden rounded-2xl border border-border/50 shadow-lg">
            <img
              src={communityBanner}
              alt="Torcida vibrando no estádio com o mascote TipsterMax"
              className="w-full h-28 sm:h-36 md:h-44 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
              <p className="text-[10px] sm:text-xs uppercase tracking-widest text-primary font-semibold mb-1">
                #SomosTipsterMax
              </p>
              <h2 className="text-base sm:text-lg md:text-xl font-bold text-foreground leading-tight">
                Viva cada jogo com a comunidade
              </h2>
            </div>
          </div>

          {/* Premium Teaser - only for non-premium users */}
          {!isPremium && (
            <div className="mt-6">
              <PremiumTeaser />
            </div>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="feed">
              <MessageIcon className="h-4 w-4 mr-2" size={16} />
              Feed
            </TabsTrigger>
            <TabsTrigger value="chat" className="relative">
              <RadioIcon className="h-4 w-4 mr-2" size={16} />
              Chat
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full animate-pulse" />
            </TabsTrigger>
            <TabsTrigger value="seguindo">
              <UsersIcon className="h-4 w-4 mr-2" size={16} />
              Seguindo
              {followingCount > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-xs">
                  {followingCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="ranking">
              <TrophyIcon className="h-4 w-4 mr-2" size={16} />
              Ranking
            </TabsTrigger>
            <TabsTrigger value="batalhas">
              <FlameIcon className="h-4 w-4 mr-2" size={16} />
              Batalhas
            </TabsTrigger>
          </TabsList>

          {/* FEED TAB */}
          <TabsContent value="feed" className="space-y-6">
            {postsError && (
              <Alert variant="destructive">
                <AlertIcon className="h-4 w-4" size={16} />
                <AlertDescription>
                  Erro ao carregar os posts. Verifique sua conexão e tente novamente.
                </AlertDescription>
              </Alert>
            )}

            {/* Create Post Card */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <MailIcon className="h-5 w-5 text-primary" size={20} />
                Compartilhe seu Palpite
              </h3>
              
              <div className="space-y-4">
                <Input
                  placeholder="Qual é o seu palpite? Ex: Bayern vence com Over 2.5 gols"
                  value={newPost.prediction}
                  onChange={(e) => setNewPost({ ...newPost, prediction: e.target.value })}
                />

                <div className="grid grid-cols-3 gap-2">
                  {['Baixa', 'Média', 'Alta'].map((conf) => (
                    <Button
                      key={conf}
                      variant={newPost.confidence === conf ? "default" : "outline"}
                      size="sm"
                      onClick={() => setNewPost({ ...newPost, confidence: conf })}
                    >
                      {conf}
                    </Button>
                  ))}
                </div>

                <Textarea
                  placeholder="Adicione sua análise (opcional)"
                  value={newPost.reasoning}
                  onChange={(e) => setNewPost({ ...newPost, reasoning: e.target.value })}
                  rows={3}
                />

                <Button 
                  onClick={handleCreatePost}
                  disabled={createPostMutation.isPending}
                  className="w-full"
                >
                  {createPostMutation.isPending ? "Publicando..." : "Publicar Palpite"}
                </Button>
              </div>
            </Card>

            {/* Posts Feed - Usando componente modular */}
            <div className="space-y-4">
              {loadingPosts ? (
                <Card className="p-6 text-center text-muted-foreground">
                  Carregando palpites...
                </Card>
              ) : posts.length === 0 ? (
                <Card className="p-12 text-center">
                  <MessageIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground/40" size={48} />
                  <p className="text-muted-foreground">
                    Seja o primeiro a compartilhar um palpite!
                  </p>
                </Card>
              ) : (
                posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    displayName={getDisplayName(post.user_id)}
                    initials={getInitials(post.user_id)}
                    avatarUrl={profiles[post.user_id]?.avatar_url}
                    isVerified={isVerified(post.user_id)}
                    isLiked={userLikes.includes(post.id)}
                    onLike={(postId) => likePostMutation.mutate(postId)}
                    onComment={handleOpenComments}
                    onShare={handleShare}
                    isLiking={likePostMutation.isPending}
                    showFollowButton
                  />
                ))
              )}
            </div>
          </TabsContent>

          {/* CHAT TAB - Chat ao vivo por partida */}
          <TabsContent value="chat" className="space-y-6">
            <LiveMatchesChat />
          </TabsContent>

          {/* SEGUINDO TAB - Feed personalizado */}
          <TabsContent value="seguindo" className="space-y-6">
            <FollowingFeed
              userLikes={userLikes}
              onLike={(postId) => likePostMutation.mutate(postId)}
              onComment={handleOpenComments}
              onShare={handleShare}
              isLiking={likePostMutation.isPending}
            />
          </TabsContent>

          {/* RANKING TAB - Usando componentes modulares */}
          <TabsContent value="ranking" className="space-y-6">
            {leaderboardError && (
              <Alert variant="destructive" className="mb-4">
                <AlertIcon className="h-4 w-4" size={16} />
                <AlertDescription>
                  Erro ao carregar o ranking. Tente novamente mais tarde.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Ranking de Saldo */}
              <LeaderboardCard 
                leaderboard={leaderboard}
                loading={loadingLeaderboard}
                currentUserId={user?.id}
              />

              {/* Ranking de Precisão */}
              <AccuracyRanking currentUserId={user?.id} />
            </div>
          </TabsContent>

          {/* BATALHAS TAB */}
          <TabsContent value="batalhas" className="space-y-6">
            <BattlesTab />
          </TabsContent>
        </Tabs>
      </div>

      {/* Comments Section - Modal/Sheet */}
      <CommentsSection
        postId={selectedPostId}
        isOpen={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        onCommentAdded={() => queryClient.invalidateQueries({ queryKey: ['community-posts'] })}
      />
    </div>
  );
};

export default Community;