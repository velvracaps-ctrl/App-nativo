import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { HeartIcon, MessageIcon, CheckCircleIcon, ClockIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

// Local icon definitions
const Share2Icon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth={1.5}/>
    <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth={1.5}/>
    <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8.59 13.51L15.42 17.49" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M15.41 6.51L8.59 10.49" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import FollowButton from './FollowButton';

// Local icon definitions
const AtSignIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M16 12V13.5C16 15 17 16 18.5 16C20 16 21 15 21 13.5V12C21 7 17 3 12 3C7 3 3 7 3 12C3 17 7 21 12 21C14 21 15.8 20.4 17.2 19.4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const BadgeCheckIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M12 2L14.4 4.4L17.6 4L18 7.2L21 9.6L19.6 12L21 14.4L18 16.8L17.6 20L14.4 19.6L12 22L9.6 19.6L6.4 20L6 16.8L3 14.4L4.4 12L3 9.6L6 7.2L6.4 4L9.6 4.4L12 2Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"/>
    <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const XCircleIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M9 9L15 15" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M15 9L9 15" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface PostCardProps {
  post: {
    id: string;
    user_id: string;
    prediction: string;
    confidence: string;
    reasoning?: string | null;
    likes_count: number | null;
    comments_count: number | null;
    created_at: string;
    validation_status?: string | null;
  };
  displayName: string;
  initials: string;
  avatarUrl?: string | null;
  isVerified?: boolean;
  isLiked?: boolean;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  isLiking?: boolean;
  showFollowButton?: boolean;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  displayName,
  initials,
  avatarUrl,
  isVerified = false,
  isLiked,
  onLike,
  onComment,
  onShare,
  isLiking,
  showFollowButton = false
}) => {
  const getConfidenceBadgeVariant = (confidence: string) => {
    switch (confidence) {
      case 'Alta': return 'default';
      case 'Média': return 'secondary';
      case 'Baixa': return 'outline';
      default: return 'secondary';
    }
  };

  const getValidationIcon = () => {
    switch (post.validation_status) {
      case 'correct':
        return <CheckCircleIcon className="text-green-500" size={16} />;
      case 'incorrect':
        return <XCircleIcon className="text-red-500" size={16} />;
      default:
        return <ClockIcon className="text-muted-foreground" size={16} />;
    }
  };

  const getValidationText = () => {
    switch (post.validation_status) {
      case 'correct': return 'Acertou!';
      case 'incorrect': return 'Errou';
      default: return 'Aguardando';
    }
  };

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="flex gap-4">
        <Link to={`/user/${post.user_id}`}>
          <Avatar className="h-12 w-12 hover:ring-2 hover:ring-primary/50 transition-all cursor-pointer">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Link 
              to={`/user/${post.user_id}`} 
              className="group flex items-center gap-1.5 font-semibold hover:text-primary transition-colors"
            >
              {displayName.startsWith('@') ? (
                <span className="flex items-center gap-0.5">
                  <AtSignIcon className="text-muted-foreground group-hover:text-primary transition-colors" size={14} />
                  <span>{displayName.slice(1)}</span>
                  {isVerified && (
                    <BadgeCheckIcon className="text-blue-500 ml-0.5" size={16} />
                  )}
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  {displayName}
                  {isVerified && (
                    <BadgeCheckIcon className="text-blue-500" size={16} />
                  )}
                </span>
              )}
            </Link>
            {showFollowButton && (
              <FollowButton userId={post.user_id} size="sm" variant="ghost" />
            )}
            <Badge variant={getConfidenceBadgeVariant(post.confidence)} className="text-xs">
              {post.confidence}
            </Badge>
            {post.validation_status && (
              <div className="flex items-center gap-1 text-xs">
                {getValidationIcon()}
                <span className={
                  post.validation_status === 'correct' ? 'text-green-500' :
                  post.validation_status === 'incorrect' ? 'text-red-500' :
                  'text-muted-foreground'
                }>
                  {getValidationText()}
                </span>
              </div>
            )}
            <span className="text-xs text-muted-foreground ml-auto">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: ptBR })}
            </span>
          </div>

          <p className="text-lg mb-2">{post.prediction}</p>
          
          {post.reasoning && (
            <p className="text-sm text-muted-foreground mb-4">
              {post.reasoning}
            </p>
          )}

          <Separator className="my-4" />

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onLike(post.id)}
              disabled={isLiking}
              className={`gap-2 ${isLiked ? 'text-red-500' : ''}`}
            >
              <HeartIcon className={isLiked ? 'fill-current' : ''} size={16} />
              {post.likes_count ?? 0}
            </Button>

            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-2"
              onClick={() => onComment(post.id)}
            >
              <MessageIcon size={16} />
              {post.comments_count ?? 0}
            </Button>

            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-2"
              onClick={() => onShare(post.id)}
            >
              <Share2Icon size={16} />
              Compartilhar
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PostCard;
