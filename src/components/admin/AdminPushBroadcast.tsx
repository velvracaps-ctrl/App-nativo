import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Send } from "lucide-react";

/**
 * Painel admin para enviar push notifications em broadcast (FCM/APNs).
 * Requer FCM_SERVER_KEY configurado no backend.
 */
export const AdminPushBroadcast = () => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<"all" | "premium" | "elite" | "free">("all");
  const [url, setUrl] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) {
      toast.error("Título e mensagem são obrigatórios");
      return;
    }
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-push-notification", {
        body: {
          title: title.trim(),
          body: body.trim(),
          audience,
          url: url.trim() || undefined,
        },
      });
      if (error) throw error;
      toast.success(
        `Enviado: ${data?.sent ?? 0} entregue(s), ${data?.failed ?? 0} falha(s)`
      );
      setTitle("");
      setBody("");
      setUrl("");
    } catch (e) {
      toast.error("Falha ao enviar: " + (e as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-base">Broadcast de Push Notifications</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Envia notificação para todos os dispositivos nativos (iOS/Android) cadastrados.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="push-title">Título</Label>
        <Input
          id="push-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Novo palpite Elite disponível"
          maxLength={60}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="push-body">Mensagem</Label>
        <Textarea
          id="push-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Confira agora os palpites de alta confiança."
          maxLength={180}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="push-url">URL ao tocar (opcional)</Label>
        <Input
          id="push-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="/marketplace ou /news"
        />
      </div>

      <div className="space-y-2">
        <Label>Público</Label>
        <Select value={audience} onValueChange={(v) => setAudience(v as typeof audience)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os usuários</SelectItem>
            <SelectItem value="elite">Apenas Elite</SelectItem>
            <SelectItem value="premium">Apenas Premium</SelectItem>
            <SelectItem value="free">Apenas Free</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button onClick={handleSend} disabled={sending} className="w-full">
        {sending ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Enviando...
          </>
        ) : (
          <>
            <Send className="h-4 w-4 mr-2" /> Enviar broadcast
          </>
        )}
      </Button>

      <p className="text-[10px] text-muted-foreground leading-relaxed">
        Requer FCM Server Key configurado nos secrets do backend. Apenas
        dispositivos nativos (apps iOS/Android instalados) recebem.
      </p>
    </Card>
  );
};
