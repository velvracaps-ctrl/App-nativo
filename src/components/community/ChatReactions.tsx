import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { AVAILABLE_EMOJIS } from '@/hooks/useChatReactions';

// Local icon definition
const SmilePlusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8 14C8.5 15.5 10 17 12 17C14 17 15.5 15.5 16 14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <circle cx="9" cy="10" r="1" fill="currentColor"/>
    <circle cx="15" cy="10" r="1" fill="currentColor"/>
    <path d="M19 5V9" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M17 7H21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface ReactionCount {
  emoji: string;
  count: number;
  hasReacted: boolean;
}

interface ChatReactionsProps {
  reactions: ReactionCount[];
  onReact: (emoji: string) => void;
  disabled?: boolean;
  isOwnMessage?: boolean;
}

const ChatReactions: React.FC<ChatReactionsProps> = ({
  reactions,
  onReact,
  disabled = false,
  isOwnMessage = false
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [animatingEmoji, setAnimatingEmoji] = useState<string | null>(null);

  const handleReact = (emoji: string) => {
    setAnimatingEmoji(emoji);
    onReact(emoji);
    setShowPicker(false);
    
    // Reset animation after it completes
    setTimeout(() => setAnimatingEmoji(null), 400);
  };

  return (
    <div className={cn(
      "flex items-center gap-1 flex-wrap mt-1",
      isOwnMessage ? "justify-end" : "justify-start"
    )}>
      {/* Existing reactions */}
      {reactions.map(({ emoji, count, hasReacted }) => (
        <button
          key={emoji}
          onClick={() => !disabled && handleReact(emoji)}
          disabled={disabled}
          className={cn(
            "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs transition-all duration-200",
            hasReacted 
              ? "bg-primary/20 border border-primary/40" 
              : "bg-muted/50 border border-transparent hover:bg-muted",
            animatingEmoji === emoji && "animate-bounce-subtle",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <span className={cn(
            "text-sm transition-transform duration-200",
            animatingEmoji === emoji && "scale-125"
          )}>
            {emoji}
          </span>
          <span className="text-[10px] text-muted-foreground font-medium">
            {count}
          </span>
        </button>
      ))}

      {/* Add reaction button */}
      {!disabled && (
        <Popover open={showPicker} onOpenChange={setShowPicker}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <SmilePlusIcon className="text-muted-foreground" size={14} />
            </Button>
          </PopoverTrigger>
          <PopoverContent 
            className="w-auto p-2" 
            align={isOwnMessage ? "end" : "start"}
            side="top"
          >
            <div className="flex gap-1">
              {AVAILABLE_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleReact(emoji)}
                  className="p-1.5 rounded-lg hover:bg-muted transition-all duration-150 hover:scale-125 active:scale-95"
                >
                  <span className="text-lg">{emoji}</span>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};

export default ChatReactions;
