import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UsersIcon, CheckIcon } from "@/components/icons";
import { useAuth } from "@/hooks/useAuth";
import { useFollowers } from "@/hooks/useFollowers";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

// Local icon
const CopyIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth={1.5}/>
  </svg>
);

interface UserProfile {
  id: string;
  username: string | null;
  avatar_url: string | null;
  full_name: string | null;
}

export const ProfileSocial = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [openFollowers, setOpenFollowers] = useState(false);
  const [openFollowing, setOpenFollowing] = useState(false);
  const [copied, setCopied] = useState(false);

  const userId = user?.id;
  const profileUrl = userId ? `${window.location.origin}/profile/${userId}` : '';

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        throw error;
      }
      return data as UserProfile;
    },
    enabled: !!userId,
  });

  const {
    followers,
    following,
    loadingFollowing,
    loadingFollowers,
    followersCount,
    followingCount,
  } = useFollowers();

  // Fetch follower profiles
  const { data: followerProfiles = [] } = useQuery({
    queryKey: ['follower-profiles', followers],
    queryFn: async () => {
      if (!followers.length) return [];
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_url, full_name')
        .in('id', followers);
      
      if (error) {
        console.error("Error fetching follower profiles:", error);
        return [];
      }
      return data as UserProfile[];
    },
    enabled: followers.length > 0,
  });

  // Fetch following profiles
  const { data: followingProfiles = [] } = useQuery({
    queryKey: ['following-profiles', following],
    queryFn: async () => {
      if (!following.length) return [];
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_url, full_name')
        .in('id', following);
      
      if (error) {
        console.error("Error fetching following profiles:", error);
        return [];
      }
      return data as UserProfile[];
    },
    enabled: following.length > 0,
  });

  const handleCopyClick = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    toast({
      title: "Link copiado!",
      description: "O link do perfil foi copiado para a área de transferência.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  if (profileLoading || !userId) {
    return <Card className="p-6 border-accent/30 bg-accent/5">Carregando...</Card>;
  }

  if (!profile) {
    return <Card className="p-6 border-accent/30 bg-accent/5">Perfil não encontrado.</Card>;
  }

  return (
    <Card className="p-6 border-accent/30 bg-accent/5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <UsersIcon size={20} className="text-accent" />
          Social
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handleCopyClick} disabled={copied}>
            {copied ? <CheckIcon className="h-4 w-4" size={16} /> : <CopyIcon className="h-4 w-4" size={16} />}
          </Button>
          <Link to={`/profile/${userId}`}>
            <Button variant="outline" size="sm">
              Ver Perfil
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <Avatar>
          {profile.avatar_url ? (
            <AvatarImage src={profile.avatar_url} alt={profile.username || 'User'} />
          ) : (
            <AvatarFallback>{profile.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
          )}
        </Avatar>
        <div>
          <h3 className="text-lg font-semibold">{profile.full_name || profile.username || 'Usuário'}</h3>
          <p className="text-sm text-muted-foreground">@{profile.username || 'usuario'}</p>
        </div>
      </div>

      <div className="flex justify-between mb-4">
        <Dialog open={openFollowers} onOpenChange={setOpenFollowers}>
          <DialogTrigger asChild>
            <Button variant="ghost">
              Seguidores <Badge className="ml-2">{followersCount}</Badge>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Seguidores</DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-[300px] w-full">
              {loadingFollowers ? (
                <p className="text-sm text-muted-foreground p-2">Carregando...</p>
              ) : followerProfiles.length > 0 ? (
                followerProfiles.map((follower) => (
                  <div key={follower.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        {follower.avatar_url ? (
                          <AvatarImage src={follower.avatar_url} alt={follower.username || 'User'} />
                        ) : (
                          <AvatarFallback>{follower.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                        )}
                      </Avatar>
                      <div>
                        <p className="text-sm font-semibold">{follower.full_name || follower.username}</p>
                        <p className="text-xs text-muted-foreground">@{follower.username}</p>
                      </div>
                    </div>
                    <Link to={`/profile/${follower.id}`}>
                      <Button variant="outline" size="sm">
                        Ver
                      </Button>
                    </Link>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground p-2">Nenhum seguidor ainda.</p>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>

        <Dialog open={openFollowing} onOpenChange={setOpenFollowing}>
          <DialogTrigger asChild>
            <Button variant="ghost">
              Seguindo <Badge className="ml-2">{followingCount}</Badge>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Seguindo</DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-[300px] w-full">
              {loadingFollowing ? (
                <p className="text-sm text-muted-foreground p-2">Carregando...</p>
              ) : followingProfiles.length > 0 ? (
                followingProfiles.map((followed) => (
                  <div key={followed.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        {followed.avatar_url ? (
                          <AvatarImage src={followed.avatar_url} alt={followed.username || 'User'} />
                        ) : (
                          <AvatarFallback>{followed.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                        )}
                      </Avatar>
                      <div>
                        <p className="text-sm font-semibold">{followed.full_name || followed.username}</p>
                        <p className="text-xs text-muted-foreground">@{followed.username}</p>
                      </div>
                    </div>
                    <Link to={`/profile/${followed.id}`}>
                      <Button variant="outline" size="sm">
                        Ver
                      </Button>
                    </Link>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground p-2">Você não está seguindo ninguém ainda.</p>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
};