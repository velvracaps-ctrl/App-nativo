import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useFollowers } from '@/hooks/useFollowers';
import { useCommunityProfiles } from '@/hooks/useCommunityProfiles';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UsersIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import PostCard from './PostCard';
import { Link } from 'react-router-dom';

// Local icon definition
const UserPlusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M3 21V19C3 16.79 4.79 15 7 15H11C13.21 15 15 16.79 15 19V21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M19 8V14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M16 11H22" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface FollowingFeedProps {
  userLikes: string[];
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  isLiking: boolean;
}

const FollowingFeed: React.FC<FollowingFeedProps> = ({
  userLikes,
  onLike,
  onComment,
  onShare,
  isLiking
}) => {
  const { user } = useAuth();
  const { following, loadingFollowing, followingCount } = useFollowers();

  // Fetch posts from users I follow
  const { data: posts = [], isLoading: loadingPosts } = useQuery({
    queryKey: ['following-posts', following],
    queryFn: async () => {
      if (!following.length) return [];
      
      const { data, error } = await supabase
        .from('community_posts')
        .select('*')
        .in('user_id', following)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('[FOLLOWING] Error fetching posts:', error);
        throw error;
      }
      return data || [];
    },
    enabled: following.length > 0,
    staleTime: 30000,
  });

  // Get profiles for post authors
  const postUserIds = useMemo(() => posts.map(p => p.user_id), [posts]);
  const { getDisplayName, getInitials, profiles } = useCommunityProfiles(postUserIds);

  const isLoading = loadingFollowing || loadingPosts;

  if (isLoading) {
    return (
      <Card className="p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Carregando feed personalizado...</p>
      </Card>
    );
  }

  if (followingCount === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-4">
          <UserPlusIcon className="text-primary" size={48} />
        </div>
        <h3 className="text-xl font-semibold mb-2">Você ainda não segue ninguém</h3>
        <p className="text-muted-foreground mb-4 max-w-md mx-auto">
          Siga outros analistas para ver seus palpites aqui. 
          Explore o feed principal e encontre pessoas interessantes!
        </p>
        <Button asChild variant="outline" className="gap-2">
          <Link to="/community">
            <UsersIcon size={16} />
            Explorar comunidade
          </Link>
        </Button>
      </Card>
    );
  }

  if (posts.length === 0) {
    return (
      <Card className="p-12 text-center">
        <UsersIcon className="mx-auto mb-4 text-muted-foreground/40" size={48} />
        <h3 className="text-lg font-semibold mb-2">Nenhum palpite recente</h3>
        <p className="text-muted-foreground">
          As pessoas que você segue ainda não publicaram palpites.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <UsersIcon size={16} />
        <span>Mostrando palpites de {followingCount} pessoa{followingCount > 1 ? 's' : ''} que você segue</span>
      </div>

      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          displayName={getDisplayName(post.user_id)}
          initials={getInitials(post.user_id)}
          avatarUrl={profiles[post.user_id]?.avatar_url}
          isLiked={userLikes.includes(post.id)}
          onLike={onLike}
          onComment={onComment}
          onShare={onShare}
          isLiking={isLiking}
          showFollowButton
        />
      ))}
    </div>
  );
};

export default FollowingFeed;
