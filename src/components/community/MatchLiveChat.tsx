import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MessageIcon, UsersIcon, CloseIcon } from '@/components/icons';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useMatchChat } from '@/hooks/useMatchChat';
import { useCommunityProfiles } from '@/hooks/useCommunityProfiles';
import { useAuth } from '@/hooks/useAuth';
import { useChatReactions } from '@/hooks/useChatReactions';
import ChatReactions from './ChatReactions';
import { cn } from '@/lib/utils';

// Local icon definitions
const SendIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M22 2L11 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const RadioIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="2" fill="currentColor"/>
    <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const MinimizeIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M4 14h6m0 0v6m0-6L3 21M20 10h-6m0 0V4m0 6l7-7" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface Match {
  id: string;
  home_team: string;
  away_team: string;
  home_score?: number | null;
  away_score?: number | null;
  status: string;
}

interface MatchLiveChatProps {
  match: Match;
  onClose?: () => void;
  minimized?: boolean;
  onToggleMinimize?: () => void;
}

const MatchLiveChat: React.FC<MatchLiveChatProps> = ({
  match,
  onClose,
  minimized = false,
  onToggleMinimize
}) => {
  const { user } = useAuth();
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { messages, isLoading, sendMessage, isSending } = useMatchChat(match.id);

  // Get unique user IDs from messages
  const userIds = useMemo(() => 
    [...new Set(messages.map(m => m.user_id))],
    [messages]
  );
  const messageIds = useMemo(() => messages.map(m => m.id), [messages]);
  
  const { getDisplayName, getInitials, profiles } = useCommunityProfiles(userIds);
  const { getReactionsForMessage, toggleReaction } = useChatReactions(messageIds);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!newMessage.trim() || isSending) return;
    sendMessage(newMessage);
    setNewMessage('');
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isLive = match.status === 'live' || match.status === 'in_progress';

  if (minimized) {
    return (
      <Card 
        className="fixed bottom-4 right-2 sm:right-4 p-3 cursor-pointer shadow-lg hover:shadow-xl transition-shadow z-50 bg-background/95 backdrop-blur max-w-[calc(100vw-1rem)]"
        onClick={onToggleMinimize}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <MessageIcon className="h-5 w-5 text-primary" />
            {isLive && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </div>
          <div className="text-sm">
            <p className="font-medium">{match.home_team} vs {match.away_team}</p>
            <p className="text-xs text-muted-foreground">{messages.length} mensagens</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-[500px] max-h-[70vh] shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="relative">
            <MessageIcon className="h-5 w-5 text-primary" />
            {isLive && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm">Chat ao Vivo</h3>
              {isLive && (
                <Badge variant="destructive" className="text-xs gap-1">
                  <RadioIcon className="h-3 w-3" />
                  AO VIVO
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {match.home_team} {match.home_score ?? 0} x {match.away_score ?? 0} {match.away_team}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <div className="flex items-center gap-1 text-xs text-muted-foreground mr-2">
            <UsersIcon className="h-3 w-3" />
            {userIds.length}
          </div>
          {onToggleMinimize && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleMinimize}>
              <MinimizeIcon className="h-4 w-4" />
            </Button>
          )}
          {onClose && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
              <CloseIcon className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
            <MessageIcon className="h-10 w-10 mb-2 opacity-40" />
            <p className="text-sm">Nenhuma mensagem ainda</p>
            <p className="text-xs">Seja o primeiro a comentar!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => {
              const isOwn = msg.user_id === user?.id;
              const profile = profiles[msg.user_id];
              const messageReactions = getReactionsForMessage(msg.id);

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 group ${isOwn ? 'flex-row-reverse' : ''}`}
                >
                  <Link to={`/user/${msg.user_id}`}>
                    <Avatar className="h-8 w-8 flex-shrink-0 hover:ring-2 hover:ring-primary/50 transition-all cursor-pointer">
                      {profile?.avatar_url && <AvatarImage src={profile.avatar_url} />}
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {getInitials(msg.user_id)}
                      </AvatarFallback>
                    </Avatar>
                  </Link>

                  <div className={`max-w-[75%] ${isOwn ? 'text-right' : ''}`}>
                    <div className="flex items-center gap-2 mb-0.5">
                      <Link 
                        to={`/user/${msg.user_id}`} 
                        className={`text-xs font-medium hover:text-primary transition-colors ${isOwn ? 'order-2' : ''}`}
                      >
                        {isOwn ? 'Você' : getDisplayName(msg.user_id)}
                      </Link>
                      <span className="text-[10px] text-muted-foreground">
                        {formatDistanceToNow(new Date(msg.created_at), { 
                          addSuffix: true, 
                          locale: ptBR 
                        })}
                      </span>
                    </div>
                    <div
                      className={`rounded-2xl px-3 py-2 text-sm ${
                        isOwn
                          ? 'bg-primary text-primary-foreground rounded-tr-sm'
                          : 'bg-muted rounded-tl-sm'
                      }`}
                    >
                      {msg.message}
                    </div>
                    
                    {/* Reactions */}
                    <ChatReactions
                      reactions={messageReactions}
                      onReact={(emoji) => toggleReaction(msg.id, emoji)}
                      disabled={!user}
                      isOwnMessage={isOwn}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Input */}
      {user ? (
        <div className="p-3 border-t bg-muted/20">
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Digite sua mensagem..."
              disabled={isSending}
              className="flex-1"
              maxLength={500}
            />
            <Button 
              onClick={handleSend} 
              disabled={!newMessage.trim() || isSending}
              size="icon"
            >
              <SendIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="p-3 border-t text-center text-sm text-muted-foreground">
          Faça login para participar do chat
        </div>
      )}
    </Card>
  );
};

export default MatchLiveChat;
