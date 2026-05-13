import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "./useAuth";

export interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
  sender?: {
    email: string;
    full_name: string | null;
  };
  recipient?: {
    email: string;
    full_name: string | null;
  };
}

export const useMessages = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchMessages = async () => {
    if (!user) {
      setMessages([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("user_messages")
        .select(`
          *,
          sender:sender_id (email, full_name),
          recipient:recipient_id (email, full_name)
        `)
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formattedMessages = (data || []).map(msg => ({
        ...msg,
        sender: Array.isArray(msg.sender) ? msg.sender[0] : msg.sender,
        recipient: Array.isArray(msg.recipient) ? msg.recipient[0] : msg.recipient,
      }));

      setMessages(formattedMessages);

      const unread = formattedMessages.filter(
        m => m.recipient_id === user.id && !m.is_read
      ).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Erro ao carregar mensagens");
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (data: {
    recipient_id: string;
    subject?: string;
    message: string;
  }) => {
    if (!user) {
      toast.error("Faça login para enviar mensagens");
      return false;
    }

    try {
      const { error } = await supabase.from("user_messages").insert({
        sender_id: user.id,
        recipient_id: data.recipient_id,
        subject: data.subject || null,
        message: data.message,
      });

      if (error) throw error;

      toast.success("Mensagem enviada!");
      fetchMessages();
      return true;
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Erro ao enviar mensagem");
      return false;
    }
  };

  const markAsRead = async (messageId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("user_messages")
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq("id", messageId)
        .eq("recipient_id", user.id);

      if (error) throw error;

      fetchMessages();
    } catch (error) {
      console.error("Error marking message as read:", error);
    }
  };

  useEffect(() => {
    fetchMessages();

    // Realtime subscription
    if (user) {
      const channel = supabase
        .channel("user_messages_changes")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "user_messages",
            filter: `recipient_id=eq.${user.id}`,
          },
          () => {
            fetchMessages();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  return { messages, loading, unreadCount, sendMessage, markAsRead, refetch: fetchMessages };
};
