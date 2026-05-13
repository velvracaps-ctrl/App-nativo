import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { MessageIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

// Local Send icon (not in proprietary set)
const SendIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("text-current", className)}>
    <path d="M22 2L11 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Comment {
  id: string;
  message: string;
  created_at: string;
  user_id: string;
  profiles?: {
    full_name: string | null;
    email: string;
  };
}

interface MatchCommentsProps {
  matchId: string;
}

export const MatchComments = ({ matchId }: MatchCommentsProps) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;

    const fetchComments = async () => {
      const { data, error } = await supabase
        .from("match_chat_messages")
        .select("*")
        .eq("match_id", matchId)
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) {
        console.error("Error fetching comments:", error);
        return;
      }

      // Fetch profiles separately
      if (data && data.length > 0) {
        const userIds = [...new Set(data.map(c => c.user_id))];
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, full_name, email")
          .in("id", userIds);

        const commentsWithProfiles = data.map(comment => ({
          ...comment,
          profiles: profiles?.find(p => p.id === comment.user_id) || null
        }));

        setComments(commentsWithProfiles as Comment[]);
      }
    };

    fetchComments();

    // Realtime subscription
    const channel = supabase
      .channel(`match-comments-${matchId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "match_chat_messages",
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          setComments((prev) => [payload.new as Comment, ...prev]);
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [matchId, expanded]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    setLoading(true);
    try {
      const { error } = await supabase.from("match_chat_messages").insert({
        match_id: matchId,
        user_id: user.id,
        message: newComment.trim(),
      });

      if (error) throw error;

      setNewComment("");
      toast.success("Comentário enviado!");
    } catch (error) {
      console.error("Error posting comment:", error);
      toast.error("Erro ao enviar comentário");
    } finally {
      setLoading(false);
    }
  };

  const getUserInitials = (comment: Comment) => {
    const name = comment.profiles?.full_name || comment.profiles?.email || "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (!expanded) {
    return (
      <Button
        variant="outline"
        onClick={() => setExpanded(true)}
        className="w-full"
      >
        <MessageIcon size={16} className="mr-2" />
        Ver comentários ({comments.length})
      </Button>
    );
  }

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <MessageIcon size={20} />
          Comentários
        </h3>
        <Button variant="ghost" size="sm" onClick={() => setExpanded(false)}>
          Fechar
        </Button>
      </div>

      {user && (
        <form onSubmit={handleSubmit} className="space-y-2">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Adicione um comentário..."
            rows={2}
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !newComment.trim()} size="sm">
            <SendIcon size={16} className="mr-2" />
            Enviar
          </Button>
        </form>
      )}

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {getUserInitials(comment)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {comment.profiles?.full_name || comment.profiles?.email?.split("@")[0] || "Usuário"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(comment.created_at), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{comment.message}</p>
            </div>
          </div>
        ))}

        {comments.length === 0 && (
          <p className="text-center text-muted-foreground text-sm py-8">
            Seja o primeiro a comentar!
          </p>
        )}
      </div>
    </Card>
  );
};
