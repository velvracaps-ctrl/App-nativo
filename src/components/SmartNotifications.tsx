import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BellIcon, TrendUpIcon, AlertIcon, TrophyIcon, MessageIcon } from "@/components/icons";
import { useQueryClient } from "@tanstack/react-query";

export const SmartNotifications = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;

    // Subscribe to notifications in real-time
    const notificationsChannel = supabase
      .channel("smart-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "user_notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const notification = payload.new as any;
          
          // Show toast based on type
          switch (notification.type) {
            case "odds_change":
              toast.info(notification.title, {
                description: notification.message,
                icon: <TrendUpIcon className="h-4 w-4 text-primary" />,
                duration: 5000,
              });
              break;
            
            case "match_starting":
              toast.success(notification.title, {
                description: notification.message,
                icon: <BellIcon className="h-4 w-4 text-accent" />,
                duration: 6000,
              });
              break;
            
            case "bet_opportunity":
              toast(notification.title, {
                description: notification.message,
                icon: <TrophyIcon className="h-4 w-4 text-primary" />,
                className: "border-primary/50 bg-primary/5",
                duration: 8000,
              });
              break;
            
            case "bet_result":
              const isWin = notification.message.includes("ganhou");
              toast[isWin ? "success" : "error"](notification.title, {
                description: notification.message,
                duration: 6000,
              });
              break;
            
            default:
              toast(notification.title, {
                description: notification.message,
                icon: <AlertIcon className="h-4 w-4" />,
              });
          }

          // Mark as read after 3 seconds
          setTimeout(() => {
            supabase
              .from("user_notifications")
              .update({ is_read: true })
              .eq("id", notification.id)
              .then();
          }, 3000);
        }
      )
      .subscribe();

    // Subscribe to direct messages in real-time
    const messagesChannel = supabase
      .channel(`dm-notifications:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "user_messages",
          filter: `recipient_id=eq.${user.id}`,
        },
        async (payload) => {
          const message = payload.new as any;
          
          // Don't notify for messages sent by the user themselves
          if (message.sender_id === user.id) return;
          
          // Fetch sender info
          const { data: senderProfile } = await supabase
            .from("profiles")
            .select("full_name, username, avatar_url")
            .eq("id", message.sender_id)
            .single();
          
          const senderName = senderProfile?.full_name || senderProfile?.username || "Alguém";
          
          toast("Nova mensagem", {
            description: `${senderName}: ${message.message.substring(0, 50)}${message.message.length > 50 ? "..." : ""}`,
            icon: <MessageIcon className="h-4 w-4 text-primary" />,
            duration: 5000,
            action: {
              label: "Ver",
              onClick: () => {
                window.location.href = "/messages";
              },
            },
          });
          
          // Invalidate unread messages count
          queryClient.invalidateQueries({ queryKey: ["unread-messages-count"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(notificationsChannel);
      supabase.removeChannel(messagesChannel);
    };
  }, [user, queryClient]);

  return null; // Invisible component
};