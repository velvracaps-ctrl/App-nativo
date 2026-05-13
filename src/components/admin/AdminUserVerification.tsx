import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { SearchIcon, RefreshIcon, CheckCircleIcon } from '@/components/icons';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Local icon definitions
const BadgeCheckIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M12 2l2.4 2.4h3.4v3.4L20 10l-2.2 2.2v3.4h-3.4L12 18l-2.4-2.4H6.2v-3.4L4 10l2.2-2.2V4.4h3.4L12 2z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 10l2 2 4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const UserCheckIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M16 11l2 2 4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const UserXIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M17 8l5 5m0-5l-5 5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface UserProfile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  email: string;
  is_verified: boolean;
  created_at: string | null;
}

const AdminUserVerification = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  // Fetch all users
  const { data: users = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-users-verification'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, username, avatar_url, email, is_verified, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as UserProfile[];
    },
  });

  // Toggle verification mutation
  const toggleVerificationMutation = useMutation({
    mutationFn: async ({ userId, isVerified }: { userId: string; isVerified: boolean }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ is_verified: !isVerified })
        .eq('id', userId);

      if (error) throw error;

      // Create congratulation notification when user is verified
      if (!isVerified) {
        await supabase.from('user_notifications').insert({
          user_id: userId,
          type: 'verification',
          title: '🎉 Parabéns! Você foi verificado!',
          message: 'Sua conta agora possui o selo de verificação. Continue contribuindo com a comunidade!',
        });
      }

      return { userId, newStatus: !isVerified };
    },
    onSuccess: ({ newStatus }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users-verification'] });
      toast.success(newStatus ? '✅ Usuário verificado e notificado!' : '❌ Verificação removida');
    },
    onError: (error: Error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  // Filter users based on search
  const filteredUsers = users.filter(user => {
    const search = searchTerm.toLowerCase();
    return (
      user.full_name?.toLowerCase().includes(search) ||
      user.username?.toLowerCase().includes(search) ||
      user.email?.toLowerCase().includes(search)
    );
  });

  // Separate verified and unverified
  const verifiedUsers = filteredUsers.filter(u => u.is_verified);
  const unverifiedUsers = filteredUsers.filter(u => !u.is_verified);

  const getDisplayName = (user: UserProfile) => {
    if (user.username) return `@${user.username}`;
    if (user.full_name) return user.full_name;
    return user.email?.split('@')[0] || 'Usuário';
  };

  const getInitials = (user: UserProfile) => {
    const name = user.full_name || user.username || user.email || 'U';
    return name.slice(0, 2).toUpperCase();
  };

  const UserRow = ({ user }: { user: UserProfile }) => (
    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          {user.avatar_url && <AvatarImage src={user.avatar_url} />}
          <AvatarFallback className="bg-primary/10 text-primary text-sm">
            {getInitials(user)}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium">{getDisplayName(user)}</span>
            {user.is_verified && (
              <BadgeCheckIcon className="h-4 w-4 text-blue-500" />
            )}
          </div>
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </div>
      </div>
      <Button
        size="sm"
        variant={user.is_verified ? "destructive" : "default"}
        onClick={() => toggleVerificationMutation.mutate({ 
          userId: user.id, 
          isVerified: user.is_verified 
        })}
        disabled={toggleVerificationMutation.isPending}
        className="gap-2"
      >
        {user.is_verified ? (
          <>
            <UserXIcon className="h-4 w-4" />
            Remover
          </>
        ) : (
          <>
            <UserCheckIcon className="h-4 w-4" />
            Verificar
          </>
        )}
      </Button>
    </div>
  );

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BadgeCheckIcon className="h-5 w-5 text-blue-500" />
            Verificação de Usuários
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <CardTitle className="flex items-center gap-2">
            <BadgeCheckIcon className="h-5 w-5 text-blue-500" />
            Verificação de Usuários
            <Badge variant="secondary" className="ml-2">
              {verifiedUsers.length} verificados
            </Badge>
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetch()}
            className="gap-2"
          >
            <RefreshIcon className="h-4 w-4" />
            Atualizar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, username ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Verified Users Section */}
        {verifiedUsers.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BadgeCheckIcon className="h-4 w-4 text-blue-500" />
              Usuários Verificados ({verifiedUsers.length})
            </h4>
            <div className="space-y-2">
              {verifiedUsers.map(user => (
                <UserRow key={user.id} user={user} />
              ))}
            </div>
          </div>
        )}

        {/* Unverified Users Section */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">
            Outros Usuários ({unverifiedUsers.length})
          </h4>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {unverifiedUsers.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                {searchTerm ? 'Nenhum usuário encontrado' : 'Todos os usuários estão verificados'}
              </p>
            ) : (
              unverifiedUsers.slice(0, 20).map(user => (
                <UserRow key={user.id} user={user} />
              ))
            )}
            {unverifiedUsers.length > 20 && (
              <p className="text-center text-xs text-muted-foreground py-2">
                Mostrando 20 de {unverifiedUsers.length} usuários. Use a busca para encontrar mais.
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminUserVerification;
