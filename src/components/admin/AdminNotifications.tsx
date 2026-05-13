import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BellIcon, UsersIcon, CrownIcon, SparkleIcon, RefreshIcon } from "@/components/icons";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

// Local icon definitions
const SendIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M22 2L11 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const InfoIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M12 16V12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <circle cx="12" cy="8" r="1" fill="currentColor"/>
  </svg>
);

interface RecentNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  created_at: string;
  recipientCount?: number;
}

const NOTIFICATION_TYPES = [
  { value: 'announcement', label: 'Anúncio', icon: InfoIcon },
  { value: 'promotion', label: 'Promoção', icon: SparkleIcon },
  { value: 'system', label: 'Sistema', icon: BellIcon },
];

const TARGET_AUDIENCES = [
  { value: 'all', label: 'Todos os Usuários', icon: UsersIcon },
  { value: 'premium', label: 'Usuários Premium', icon: CrownIcon },
  { value: 'elite', label: 'Usuários Elite', icon: SparkleIcon },
  { value: 'free', label: 'Usuários Free', icon: UsersIcon },
];

const AdminNotifications = () => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("announcement");
  const [audience, setAudience] = useState("all");
  const [sending, setSending] = useState(false);
  const [recentNotifications, setRecentNotifications] = useState<RecentNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecentNotifications = useCallback(async () => {
    setLoading(true);
    try {
      // Get unique notifications by title/message (admin sent)
      const { data, error } = await supabase
        .from('user_notifications')
        .select('id, title, message, type, created_at')
        .in('type', ['announcement', 'promotion', 'system'])
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      // Group by title to get unique notifications
      const uniqueMap = new Map<string, RecentNotification>();
      (data || []).forEach(n => {
        const key = `${n.title}-${n.message}`;
        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, { ...n, recipientCount: 1 });
        } else {
          const existing = uniqueMap.get(key)!;
          existing.recipientCount = (existing.recipientCount || 0) + 1;
        }
      });

      setRecentNotifications(Array.from(uniqueMap.values()).slice(0, 10));
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecentNotifications();
  }, [fetchRecentNotifications]);

  const handleSendNotification = async () => {
    if (!title.trim() || !message.trim()) {
      toast.error('Preencha título e mensagem');
      return;
    }

    setSending(true);
    try {
      // Usar RPC segura para enviar notificações (validação server-side)
      const { data, error } = await supabase.rpc('admin_send_notification', {
        p_title: title.trim(),
        p_message: message.trim(),
        p_type: type,
        p_audience: audience
      });

      if (error) throw error;

      const result = data as { success: boolean; message: string; count?: number };
      
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(`✅ ${result.message} (${result.count} usuários)`);
      setTitle("");
      setMessage("");
      fetchRecentNotifications();
    } catch (error) {
      console.error('Error sending notification:', error);
      toast.error('Erro ao enviar notificação');
    } finally {
      setSending(false);
    }
  };

  const getTypeIcon = (notifType: string) => {
    const found = NOTIFICATION_TYPES.find(t => t.value === notifType);
    const Icon = found?.icon || BellIcon;
    return <Icon size={16} />;
  };

  return (
    <Card className="p-6 border-border">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <BellIcon size={20} className="text-accent" />
          Enviar Notificações
        </h2>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Send Form */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Título</label>
            <Input
              placeholder="Título da notificação..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Mensagem</label>
            <Textarea
              placeholder="Conteúdo da notificação..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              maxLength={500}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Tipo</label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NOTIFICATION_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>
                      <div className="flex items-center gap-2">
                        <t.icon size={16} />
                        {t.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Público</label>
              <Select value={audience} onValueChange={setAudience}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TARGET_AUDIENCES.map(a => (
                    <SelectItem key={a.value} value={a.value}>
                      <div className="flex items-center gap-2">
                        <a.icon size={16} />
                        {a.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={handleSendNotification} 
            disabled={sending || !title.trim() || !message.trim()}
            className="w-full"
          >
            <SendIcon size={16} className="mr-2" />
            {sending ? 'Enviando...' : 'Enviar Notificação'}
          </Button>
        </div>

        {/* Recent Notifications */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-muted-foreground">Notificações Recentes</h3>
            <Button variant="ghost" size="sm" onClick={fetchRecentNotifications} disabled={loading}>
              <RefreshIcon size={12} className={loading ? 'animate-spin' : ''} />
            </Button>
          </div>
          
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="text-center py-4 text-muted-foreground">Carregando...</div>
            ) : recentNotifications.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                Nenhuma notificação enviada ainda.
              </div>
            ) : (
              recentNotifications.map((notif) => (
                <div key={notif.id} className="p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      {getTypeIcon(notif.type)}
                      <div>
                        <div className="font-medium text-sm">{notif.title}</div>
                        <div className="text-xs text-muted-foreground line-clamp-2">{notif.message}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {notif.recipientCount}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: ptBR })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default AdminNotifications;