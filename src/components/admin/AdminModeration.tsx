import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageIcon, FlagIcon, RefreshIcon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

// Local icons for moderation-specific actions
const TrashIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M3 6H5H21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M19 6V20C19 21.1 18.1 22 17 22H7C5.9 22 5 21.1 5 20V6M8 6V4C8 2.9 8.9 2 10 2H14C15.1 2 16 2.9 16 4V6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M10 11V17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M14 11V17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface CommunityPost {
  id: string;
  user_id: string;
  prediction: string;
  confidence: string;
  reasoning: string | null;
  likes_count: number;
  comments_count: number;
  created_at: string;
  user_email?: string;
}

interface ChatMessage {
  id: string;
  match_id: string;
  user_id: string;
  message: string;
  created_at: string;
  user_email?: string;
}

const AdminModeration = () => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'post' | 'message'; id: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch posts
      const { data: postsData, error: postsError } = await supabase
        .from('community_posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (postsError) throw postsError;

      // Fetch chat messages
      const { data: messagesData, error: messagesError } = await supabase
        .from('match_chat_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (messagesError) throw messagesError;

      // Get user emails for posts and messages
      const userIds = new Set<string>();
      postsData?.forEach(p => userIds.add(p.user_id));
      messagesData?.forEach(m => userIds.add(m.user_id));

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, email')
        .in('id', Array.from(userIds));

      const emailMap = new Map(profiles?.map(p => [p.id, p.email]) || []);

      setPosts((postsData || []).map(p => ({ ...p, user_email: emailMap.get(p.user_id) })));
      setMessages((messagesData || []).map(m => ({ ...m, user_email: emailMap.get(m.user_id) })));
    } catch (error) {
      console.error('Error fetching moderation data:', error);
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      const table = deleteTarget.type === 'post' ? 'community_posts' : 'match_chat_messages';
      const { error } = await supabase.from(table).delete().eq('id', deleteTarget.id);

      if (error) throw error;

      toast.success(`${deleteTarget.type === 'post' ? 'Post' : 'Mensagem'} removido(a)!`);
      fetchData();
    } catch (error) {
      console.error('Error deleting:', error);
      toast.error('Erro ao remover');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <Card className="p-6 border-border">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FlagIcon size={20} className="text-destructive" />
          Moderação de Conteúdo
        </h2>
        <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
          <RefreshIcon size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      <Tabs defaultValue="posts">
        <TabsList className="mb-4">
          <TabsTrigger value="posts" className="gap-2">
            <MessageIcon size={16} />
            Posts ({posts.length})
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-2">
            <MessageIcon size={16} />
            Chat ({messages.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          {loading ? (
            <div className="text-center py-8">Carregando...</div>
          ) : posts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageIcon size={48} className="mx-auto mb-4 opacity-50" />
              <p>Nenhum post encontrado.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Predição</TableHead>
                  <TableHead>Confiança</TableHead>
                  <TableHead>Engajamento</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell className="text-sm text-muted-foreground">
                      {post.user_email || post.user_id.slice(0, 8)}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">{post.prediction}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{post.confidence}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      ❤️ {post.likes_count} 💬 {post.comments_count}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: ptBR })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive/80"
                        onClick={() => setDeleteTarget({ type: 'post', id: post.id })}
                      >
                        <TrashIcon size={16} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>

        <TabsContent value="chat">
          {loading ? (
            <div className="text-center py-8">Carregando...</div>
          ) : messages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageIcon size={48} className="mx-auto mb-4 opacity-50" />
              <p>Nenhuma mensagem encontrada.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Mensagem</TableHead>
                  <TableHead>Match ID</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.map((msg) => (
                  <TableRow key={msg.id}>
                    <TableCell className="text-sm text-muted-foreground">
                      {msg.user_email || msg.user_id.slice(0, 8)}
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">{msg.message}</TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {msg.match_id.slice(0, 8)}...
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true, locale: ptBR })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive/80"
                        onClick={() => setDeleteTarget({ type: 'message', id: msg.id })}
                      >
                        <TrashIcon size={16} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este {deleteTarget?.type === 'post' ? 'post' : 'mensagem'}? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600"
              disabled={deleting}
            >
              {deleting ? 'Removendo...' : 'Remover'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default AdminModeration;
