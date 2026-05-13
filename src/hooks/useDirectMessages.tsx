import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface Conversation {
  id: string;
  otherUser: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    username: string | null;
  };
  lastMessage: string | null;
  lastMessageAt: string;
  unreadCount: number;
}

interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  message: string;
  created_at: string;
  is_read: boolean;
}

export function useDirectMessages() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all conversations
  const { data: conversations, isLoading: loadingConversations, refetch: refetchConversations } = useQuery({
    queryKey: ["conversations", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      // Get all conversations where user is participant
      const { data: convos, error: convosError } = await supabase
        .from("conversations")
        .select("*")
        .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
        .order("last_message_at", { ascending: false });

      if (convosError) throw convosError;
      if (!convos || convos.length === 0) return [];

      // Get other user IDs
      const otherUserIds = convos.map((c) =>
        c.user_a === user.id ? c.user_b : c.user_a
      );

      // Fetch profiles
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, username")
        .in("id", otherUserIds);

      // Get last message and unread count for each conversation
      const conversationsWithDetails: Conversation[] = await Promise.all(
        convos.map(async (conv) => {
          const otherUserId = conv.user_a === user.id ? conv.user_b : conv.user_a;
          const profile = profiles?.find((p) => p.id === otherUserId);

          // Get last message
          const { data: lastMsgData } = await supabase
            .from("user_messages")
            .select("message, created_at")
            .eq("conversation_id", conv.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

          // Get unread count
          const { count: unreadCount } = await supabase
            .from("user_messages")
            .select("*", { count: "exact", head: true })
            .eq("conversation_id", conv.id)
            .eq("recipient_id", user.id)
            .eq("is_read", false);

          return {
            id: conv.id,
            otherUser: {
              id: otherUserId,
              full_name: profile?.full_name || "Usuário",
              avatar_url: profile?.avatar_url || null,
              username: profile?.username || null,
            },
            lastMessage: lastMsgData?.message || null,
            lastMessageAt: lastMsgData?.created_at || conv.created_at,
            unreadCount: unreadCount || 0,
          };
        })
      );

      return conversationsWithDetails;
    },
    enabled: !!user?.id,
    staleTime: 10000,
  });

  // Check mutual follow
  const checkMutualFollow = useCallback(
    async (otherUserId: string): Promise<boolean> => {
      if (!user?.id) return false;

      const { data, error } = await supabase.rpc("check_mutual_follow", {
        user_a: user.id,
        user_b: otherUserId,
      });

      if (error) {
        console.error("Error checking mutual follow:", error);
        return false;
      }

      return data === true;
    },
    [user?.id]
  );

  // Start or get conversation
  const startConversation = useMutation({
    mutationFn: async (otherUserId: string) => {
      const { data, error } = await supabase.rpc("get_or_create_conversation", {
        other_user_id: otherUserId,
      });

      if (error) {
        if (error.message.includes("Mutual follow required")) {
          throw new Error("Vocês precisam se seguir mutuamente para conversar");
        }
        throw error;
      }

      return data as string;
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    conversations: conversations || [],
    loadingConversations,
    refetchConversations,
    checkMutualFollow,
    startConversation,
  };
}

export function useConversationMessages(conversationId: string | null) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch messages for a conversation
  const { data: messages, isLoading: loadingMessages, refetch: refetchMessages } = useQuery({
    queryKey: ["conversation-messages", conversationId],
    queryFn: async () => {
      if (!conversationId) return [];

      const { data, error } = await supabase
        .from("user_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as Message[];
    },
    enabled: !!conversationId,
    staleTime: 5000,
  });

  // Mark messages as read
  const markAsRead = useCallback(async () => {
    if (!conversationId || !user?.id) return;

    await supabase
      .from("user_messages")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("conversation_id", conversationId)
      .eq("recipient_id", user.id)
      .eq("is_read", false);

    queryClient.invalidateQueries({ queryKey: ["conversations"] });
  }, [conversationId, user?.id, queryClient]);

  // Send message with optimistic update
  const sendMessage = useMutation({
    mutationFn: async ({
      recipientId,
      message,
    }: {
      recipientId: string;
      message: string;
    }) => {
      if (!user?.id || !conversationId) throw new Error("Missing data");

      const { data, error } = await supabase
        .from("user_messages")
        .insert({
          sender_id: user.id,
          recipient_id: recipientId,
          message,
          conversation_id: conversationId,
        })
        .select()
        .single();

      if (error) {
        if (error.message.includes("row-level security")) {
          throw new Error("Vocês precisam se seguir mutuamente para conversar");
        }
        throw error;
      }

      // Update conversation timestamp
      await supabase
        .from("conversations")
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", conversationId);

      return data;
    },
    onMutate: async ({ recipientId, message }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["conversation-messages", conversationId] });

      // Snapshot previous value
      const previousMessages = queryClient.getQueryData<Message[]>(["conversation-messages", conversationId]);

      // Optimistically add the new message
      const optimisticMessage: Message = {
        id: `temp-${Date.now()}`,
        sender_id: user?.id || "",
        recipient_id: recipientId,
        message,
        created_at: new Date().toISOString(),
        is_read: false,
      };

      queryClient.setQueryData<Message[]>(
        ["conversation-messages", conversationId],
        (old = []) => [...old, optimisticMessage]
      );

      return { previousMessages };
    },
    onError: (error: Error, _, context) => {
      // Rollback on error
      if (context?.previousMessages) {
        queryClient.setQueryData(["conversation-messages", conversationId], context.previousMessages);
      }
      toast.error(error.message);
    },
    onSettled: () => {
      // Sync with server
      queryClient.invalidateQueries({ queryKey: ["conversation-messages", conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  // Subscribe to real-time updates
  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "user_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          refetchMessages();
          markAsRead();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, refetchMessages, markAsRead]);

  // Mark as read when viewing
  useEffect(() => {
    if (messages && messages.length > 0) {
      markAsRead();
    }
  }, [messages, markAsRead]);

  return {
    messages: messages || [],
    loadingMessages,
    sendMessage,
    refetchMessages,
  };
}

export function useMutualFollowers() {
  const { user } = useAuth();

  // Get users who have mutual follow with current user
  const { data: mutualFollowers, isLoading } = useQuery({
    queryKey: ["mutual-followers", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      // Get users I follow
      const { data: following } = await supabase
        .from("tipster_followers")
        .select("tipster_id")
        .eq("follower_id", user.id);

      if (!following || following.length === 0) return [];

      const followingIds = following.map((f) => f.tipster_id);

      // Get users who follow me back
      const { data: followers } = await supabase
        .from("tipster_followers")
        .select("follower_id")
        .eq("tipster_id", user.id)
        .in("follower_id", followingIds);

      if (!followers || followers.length === 0) return [];

      const mutualIds = followers.map((f) => f.follower_id);

      // Get profiles
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, username")
        .in("id", mutualIds);

      return profiles || [];
    },
    enabled: !!user?.id,
  });

  return {
    mutualFollowers: mutualFollowers || [],
    isLoading,
  };
}
