import { useState } from "react";
import { ArrowLeft, Send, MessageCircle, Users, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useDirectMessages, useConversationMessages, useMutualFollowers } from "@/hooks/useDirectMessages";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Check, CheckCheck, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

type View = "list" | "chat" | "new";

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<View>("list");
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [selectedRecipient, setSelectedRecipient] = useState<{
    id: string;
    name: string;
    avatar: string | null;
  } | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { conversations, loadingConversations, startConversation } = useDirectMessages();
  const { messages, loadingMessages, sendMessage } = useConversationMessages(selectedConversationId);
  const { mutualFollowers, isLoading: loadingMutual } = useMutualFollowers();

  const handleSelectConversation = (conv: typeof conversations[0]) => {
    setSelectedConversationId(conv.id);
    setSelectedRecipient({
      id: conv.otherUser.id,
      name: conv.otherUser.full_name || "Usuário",
      avatar: conv.otherUser.avatar_url,
    });
    setView("chat");
  };

  const handleStartNewChat = async (userId: string, name: string, avatar: string | null) => {
    const conversationId = await startConversation.mutateAsync(userId);
    if (conversationId) {
      setSelectedConversationId(conversationId);
      setSelectedRecipient({ id: userId, name, avatar });
      setView("chat");
    }
  };

  const handleBack = () => {
    setView("list");
    setSelectedConversationId(null);
    setSelectedRecipient(null);
    setInputValue("");
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !selectedRecipient) return;

    await sendMessage.mutateAsync({
      recipientId: selectedRecipient.id,
      message: inputValue.trim(),
    });
    setInputValue("");
  };

  const filteredMutualFollowers = mutualFollowers.filter(
    (f) =>
      f.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUnread = conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <div className="min-h-screen bg-background max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border max-w-full">
        <div className="flex items-center justify-between px-4 py-3">
          {view === "chat" && selectedRecipient ? (
            <>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={handleBack}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div 
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => navigate(`/profile/${selectedRecipient.id}`)}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={selectedRecipient.avatar || undefined} />
                    <AvatarFallback className="bg-primary/20 text-primary">
                      {selectedRecipient.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-semibold text-foreground">
                    {selectedRecipient.name}
                  </span>
                </div>
              </div>
            </>
          ) : view === "new" ? (
            <>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={handleBack}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <span className="font-semibold text-foreground">Nova Conversa</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-foreground">Mensagens</h1>
                {totalUnread > 0 && (
                  <Badge className="bg-primary text-primary-foreground">
                    {totalUnread}
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView("new")}
                className="text-primary"
              >
                <UserPlus className="h-5 w-5" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {view === "list" ? (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <ScrollArea className="h-[calc(100vh-73px)]">
              {loadingConversations ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-3">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[60vh] px-6 text-center">
                  <MessageCircle className="h-16 w-16 text-muted-foreground/30" />
                  <h3 className="text-lg font-semibold text-foreground mt-4">
                    Nenhuma conversa ainda
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                    Comece a conversar com pessoas que você segue e que te seguem de volta!
                  </p>
                  <Button
                    className="mt-4"
                    onClick={() => setView("new")}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Nova Conversa
                  </Button>
                </div>
              ) : (
                <div className="p-4 space-y-2">
                  {conversations.map((conv) => (
                    <motion.button
                      key={conv.id}
                      className="w-full p-3 rounded-xl bg-card hover:bg-card/80 border border-border/50 transition-all duration-200 flex items-center gap-3 text-left overflow-hidden"
                      onClick={() => handleSelectConversation(conv)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <Avatar className="h-12 w-12 flex-shrink-0">
                        <AvatarImage src={conv.otherUser.avatar_url || undefined} />
                        <AvatarFallback className="bg-primary/20 text-primary">
                          {(conv.otherUser.full_name || "U").slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0 overflow-hidden">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-foreground truncate flex-1 min-w-0">
                            {conv.otherUser.full_name || conv.otherUser.username || "Usuário"}
                          </span>
                          <span className="text-xs text-muted-foreground flex-shrink-0 whitespace-nowrap">
                            {formatDistanceToNow(new Date(conv.lastMessageAt), {
                              addSuffix: false,
                              locale: ptBR,
                            })}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm text-muted-foreground truncate flex-1 min-w-0">
                            {conv.lastMessage || "Nenhuma mensagem"}
                          </p>
                          {conv.unreadCount > 0 && (
                            <Badge className="h-5 min-w-[20px] px-1.5 bg-primary text-primary-foreground flex-shrink-0">
                              {conv.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </motion.div>
        ) : view === "new" ? (
          <motion.div
            key="new"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            {/* Info banner */}
            <div className="mx-4 mt-4 p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-sm text-primary">
                💬 Você só pode conversar com pessoas que seguem você de volta (follow mútuo).
              </p>
            </div>

            {/* Search */}
            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar seguidores mútuos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-card border-border/50"
                />
              </div>
            </div>

            <ScrollArea className="h-[calc(100vh-220px)]">
              {loadingMutual ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-3">
                      <Skeleton className="h-12 w-12 rounded-full" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  ))}
                </div>
              ) : filteredMutualFollowers.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[40vh] px-6 text-center">
                  <Users className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold text-foreground">
                    {searchQuery ? "Nenhum resultado" : "Nenhum follow mútuo"}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                    {searchQuery
                      ? "Tente buscar por outro nome"
                      : "Siga outros usuários e espere eles te seguirem de volta para poder conversar!"}
                  </p>
                  {!searchQuery && (
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => navigate("/community")}
                    >
                      Explorar Comunidade
                    </Button>
                  )}
                </div>
              ) : (
                <div className="px-4 space-y-2">
                  {filteredMutualFollowers.map((follower) => (
                    <motion.button
                      key={follower.id}
                      className="w-full p-3 rounded-xl bg-card hover:bg-card/80 border border-border/50 transition-all duration-200 flex items-center gap-3 text-left"
                      onClick={() =>
                        handleStartNewChat(
                          follower.id,
                          follower.full_name || "Usuário",
                          follower.avatar_url
                        )
                      }
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      disabled={startConversation.isPending}
                    >
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={follower.avatar_url || undefined} />
                        <AvatarFallback className="bg-primary/20 text-primary">
                          {(follower.full_name || "U").slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <span className="font-semibold text-foreground truncate block">
                          {follower.full_name || "Usuário"}
                        </span>
                        {follower.username && (
                          <span className="text-sm text-muted-foreground">
                            @{follower.username}
                          </span>
                        )}
                      </div>
                      <MessageCircle className="h-5 w-5 text-primary" />
                    </motion.button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col h-[calc(100vh-73px)] max-w-full overflow-hidden"
          >
            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              {loadingMessages ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}
                    >
                      <Skeleton className="h-12 w-48 rounded-2xl" />
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <MessageCircle className="h-12 w-12 text-muted-foreground/30 mb-4" />
                  <p className="text-muted-foreground">
                    Nenhuma mensagem ainda. Diga olá! 👋
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => {
                    const isMe = msg.sender_id === user?.id;
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] px-4 py-2.5 rounded-2xl break-words ${
                            isMe
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-card border border-border rounded-bl-md"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words overflow-hidden">{msg.message}</p>
                          <div
                            className={`flex items-center justify-end gap-1 mt-1 ${
                              isMe ? "text-primary-foreground/70" : "text-muted-foreground"
                            }`}
                          >
                            <span className="text-[10px]">
                              {new Date(msg.created_at).toLocaleTimeString("pt-BR", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {isMe &&
                              (msg.is_read ? (
                                <CheckCheck className="h-3 w-3" />
                              ) : (
                                <Check className="h-3 w-3" />
                              ))}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t border-border bg-background/95 backdrop-blur">
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Digite sua mensagem..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="flex-1 bg-card border-border/50 rounded-full px-4"
                />
                <Button
                  size="icon"
                  className="rounded-full h-10 w-10 bg-primary hover:bg-primary/90"
                  disabled={!inputValue.trim() || sendMessage.isPending}
                  onClick={handleSendMessage}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
