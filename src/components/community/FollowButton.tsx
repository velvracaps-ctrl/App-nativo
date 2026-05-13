import React from 'react';
import { Button } from '@/components/ui/button';
import { LoaderIcon } from '@/components/icons';
import { useFollowers } from '@/hooks/useFollowers';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const UserPlusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M16 21V19C16 16.79 14.21 15 12 15H5C2.79 15 1 16.79 1 19V21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="8.5" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M20 8V14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M23 11H17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const UserMinusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M16 21V19C16 16.79 14.21 15 12 15H5C2.79 15 1 16.79 1 19V21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="8.5" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M23 11H17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface FollowButtonProps {
  userId: string;
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  showText?: boolean;
  className?: string;
}

const FollowButton: React.FC<FollowButtonProps> = ({
  userId,
  variant = 'outline',
  size = 'sm',
  showText = true,
  className = ''
}) => {
  const { user } = useAuth();
  const { isFollowing, toggleFollow, isToggling } = useFollowers();

  // Don't show button if not logged in or if it's the current user
  if (!user || userId === user.id) {
    return null;
  }

  const following = isFollowing(userId);

  return (
    <Button
      variant={following ? 'secondary' : variant}
      size={size}
      onClick={(e) => {
        e.stopPropagation();
        toggleFollow(userId);
      }}
      disabled={isToggling}
      className={`gap-1.5 ${className}`}
    >
      {isToggling ? (
        <LoaderIcon size={16} className="animate-spin" />
      ) : following ? (
        <UserMinusIcon size={16} />
      ) : (
        <UserPlusIcon size={16} />
      )}
      {showText && (following ? 'Seguindo' : 'Seguir')}
    </Button>
  );
};

export default FollowButton;