import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ProfileEditModal } from "./ProfileEditModal";
import { RedeemKeyDialog } from "@/components/RedeemKeyDialog";
import ShareableProfileCard from "@/components/community/ShareableProfileCard";
import { Link } from "react-router-dom";
import { 
  ProfileIcon, 
  MailIcon, 
  MapPinIcon, 
  HeartIcon, 
  CalendarIcon, 
  CrownIcon, 
  LogoutIcon,
  AtSignIcon,
  ShieldIcon,
  ChevronRightIcon,
  CheckCircleIcon,
  BadgeCheckIcon
} from "@/components/icons";
import { MessageCircle, Share2 } from "lucide-react";
import { differenceInYears, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { useTeamLogo } from "@/hooks/useTeamLogo";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { useVirtualWallet } from "@/hooks/useVirtualWallet";
import { useBadges } from "@/hooks/useBadges";

interface ProfileHeaderProps {
  user: any;
  profile: any;
  subscriptionStatus: any;
  userRoles: string[];
  onSignOut: () => void;
  onProfileUpdated: () => void;
}

export const ProfileHeader = ({ 
  user, 
  profile, 
  subscriptionStatus, 
  userRoles, 
  onSignOut,
  onProfileUpdated 
}: ProfileHeaderProps) => {
  const [shareOpen, setShareOpen] = useState(false);
  const isPremium = subscriptionStatus?.subscribed;
  const isAdmin = userRoles.includes('admin');
  const isElite = userRoles.includes('elite');
  
  const { logoUrl: teamLogoUrl } = useTeamLogo(profile?.favorite_team);
  const { unreadCount } = useUnreadMessages();
  const { stats } = useVirtualWallet();
  const { userBadges } = useBadges();

  // Check if user is verified (email confirmed)
  const isVerified = profile?.is_verified || user?.email_confirmed_at;

  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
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

  const getBorderColor = () => {
    if (isAdmin) return "ring-2 ring-red-500";
    if (isElite) return "ring-2 ring-yellow-500";
    if (isPremium) return "ring-2 ring-primary";
    return "ring-1 ring-border";
  };

  const getRoleBadge = () => {
    if (isAdmin) {
      return (
        <Badge className="bg-red-500/10 text-red-500 border-red-500/20">
          <ShieldIcon size={12} className="mr-1" />
          Admin
        </Badge>
      );
    }
    if (isElite) {
      return (
        <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
          <CrownIcon size={12} className="mr-1" />
          Elite
        </Badge>
      );
    }
    if (isPremium) {
      return (
        <Badge className="bg-primary/10 text-primary border-primary/20">
          <CrownIcon size={12} className="mr-1" />
          {subscriptionStatus.tier?.name || "Premium"}
        </Badge>
      );
    }
    return (
      <Badge variant="secondary">
        Plano Gratuito
      </Badge>
    );
  };

  const memberSince = profile?.created_at 
    ? new Date(profile.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : null;

  // Prepare stats for shareable card
  const shareableStats = {
    totalBets: stats?.total_bets || 0,
    wonBets: stats?.won_bets || 0,
    lostBets: stats?.lost_bets || 0,
    winRate: stats?.win_rate || 0,
    streak: 0,
  };

  const shareableBadges = userBadges?.slice(0, 4).map(b => ({
    icon: b.icon || "🏆",
    name: b.name || "Badge",
  })) || [];

  return (
    <Card className="p-6 md:p-8">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Avatar */}
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="relative">
            <Avatar className={cn("h-24 w-24 md:h-28 md:w-28", getBorderColor())}>
              <AvatarImage src={profile?.avatar_url || undefined} />
              <AvatarFallback className="text-2xl md:text-3xl bg-muted">
                {getInitials(profile?.full_name || user?.user_metadata?.full_name)}
              </AvatarFallback>
            </Avatar>
            {/* Verified Badge */}
            {isVerified && (
              <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                <div className="bg-primary rounded-full p-1">
                  <BadgeCheckIcon size={14} className="text-primary-foreground" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 text-center md:text-left space-y-3">
          {/* Name & Username */}
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <h1 className="text-2xl font-bold">
                {profile?.full_name || user?.user_metadata?.full_name || "Usuário"}
              </h1>
              {isVerified && (
                <CheckCircleIcon size={20} className="text-primary" />
              )}
            </div>
            {profile?.username && (
              <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-1">
                <AtSignIcon size={16} />
                {profile.username}
              </p>
            )}
          </div>

          {/* Bio */}
          {profile?.bio && (
            <p className="text-sm text-muted-foreground max-w-md">
              {profile.bio}
            </p>
          )}

          {/* Badges Row */}
          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            {getRoleBadge()}
            {isVerified && (
              <Badge variant="outline" className="border-primary/30 text-primary">
                <BadgeCheckIcon size={12} className="mr-1" />
                Verificado
              </Badge>
            )}
          </div>

          {/* Meta Info */}
          <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-muted-foreground">
            {profile?.location && (
              <span className="flex items-center gap-1">
                <MapPinIcon size={16} />
                {profile.location}
              </span>
            )}
            {profile?.favorite_team && (
              <span className="flex items-center gap-1.5">
                {teamLogoUrl ? (
                  <img 
                    src={teamLogoUrl} 
                    alt={profile.favorite_team} 
                    className="h-5 w-5 object-contain"
                  />
                ) : (
                  <HeartIcon size={16} className="text-red-500" />
                )}
                {profile.favorite_team}
              </span>
            )}
            {age && (
              <span className="flex items-center gap-1">
                <CalendarIcon size={16} />
                {age} anos
              </span>
            )}
            {(profile?.show_email || profile?.show_email === undefined) && user?.email && (
              <span className="flex items-center gap-1">
                <MailIcon size={16} />
                {user.email}
              </span>
            )}
          </div>

          {/* Member Since */}
          {memberSince && (
            <p className="text-xs text-muted-foreground">
              Membro desde {memberSince}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap md:flex-col gap-2 justify-center md:justify-start w-full md:w-auto">
          {isAdmin && (
            <Link to="/admin-profile" className="flex-1 md:flex-none">
              <Button variant="outline" size="sm" className="w-full border-red-500/50 text-red-500 hover:bg-red-500/10">
                <ShieldIcon size={16} className="mr-2" />
                <span className="hidden sm:inline">Perfil Admin</span>
                <span className="sm:hidden">Admin</span>
                <ChevronRightIcon size={16} className="ml-1" />
              </Button>
            </Link>
          )}
          
          {/* Messages Button with Unread Badge */}
          <Link to="/messages" className="flex-1 md:flex-none">
            <Button variant="outline" size="sm" className="w-full relative">
              <MessageCircle size={16} className="mr-2" />
              <span className="hidden sm:inline">Mensagens</span>
              <span className="sm:hidden">Chat</span>
              {unreadCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-2 -right-2 h-5 min-w-5 p-0 text-[10px] flex items-center justify-center animate-pulse"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Badge>
              )}
            </Button>
          </Link>

          {/* Share Profile Button */}
          <Dialog open={shareOpen} onOpenChange={setShareOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 md:flex-none">
                <Share2 size={16} className="mr-2" />
                <span className="hidden sm:inline">Compartilhar</span>
                <span className="sm:hidden">Share</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-0">
              <ShareableProfileCard 
                profile={profile || {}}
                stats={shareableStats}
                badges={shareableBadges}
              />
            </DialogContent>
          </Dialog>

          <div className="flex-1 md:flex-none">
            <RedeemKeyDialog />
          </div>
          <div className="flex-1 md:flex-none">
            <ProfileEditModal 
              profile={profile} 
              onProfileUpdated={onProfileUpdated}
            />
          </div>
          <Button variant="outline" size="sm" onClick={onSignOut} className="flex-1 md:flex-none">
            <LogoutIcon size={16} className="mr-2" />
            Sair
          </Button>
        </div>
      </div>
    </Card>
  );
};
