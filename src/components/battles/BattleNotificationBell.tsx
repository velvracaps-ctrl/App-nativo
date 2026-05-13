import React from 'react';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BellIcon, TrophyIcon, CloseIcon, CheckIcon } from '@/components/icons';
import { useBattleNotifications } from '@/hooks/useBattleNotifications';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const SwordsIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M14.5 17.5L3 6V3H6L17.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13 19L19 13" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 16L22 22" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9.5 17.5L21 6V3H18L6.5 14.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 16L2 22" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CheckCheckIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M18 6L9.5 15.5L6 12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 6L13.5 15.5L12 14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const BattleNotificationBell = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useBattleNotifications();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'battle_accepted':
        return <SwordsIcon size={16} className="text-orange-500" />;
      case 'battle_won':
        return <TrophyIcon size={16} className="text-green-500" />;
      case 'battle_lost':
        return <CloseIcon size={16} className="text-red-500" />;
      case 'battle_challenge':
        return <SwordsIcon size={16} className="text-primary" />;
      default:
        return <BellIcon size={16} />;
    }
  };

  const getNotificationColor = (type: string, isRead: boolean) => {
    if (isRead) return 'bg-muted/30';
    
    switch (type) {
      case 'battle_won':
        return 'bg-green-500/10 border-l-2 border-green-500';
      case 'battle_lost':
        return 'bg-red-500/10 border-l-2 border-red-500';
      case 'battle_accepted':
        return 'bg-orange-500/10 border-l-2 border-orange-500';
      case 'battle_challenge':
        return 'bg-primary/10 border-l-2 border-primary';
      default:
        return 'bg-muted/50';
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <SwordsIcon size={20} />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h4 className="font-semibold flex items-center gap-2">
            <SwordsIcon size={16} />
            Notificações de Batalha
          </h4>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 text-xs gap-1"
              onClick={markAllAsRead}
            >
              <CheckCheckIcon size={12} />
              Marcar todas
            </Button>
          )}
        </div>
        
        <ScrollArea className="h-[300px]">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <SwordsIcon size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhuma notificação</p>
              <p className="text-xs">Suas batalhas aparecerão aqui</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  className={cn(
                    "w-full p-4 text-left hover:bg-muted/50 transition-colors",
                    getNotificationColor(notification.type, notification.is_read)
                  )}
                  onClick={() => !notification.is_read && markAsRead(notification.id)}
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-sm",
                        !notification.is_read && "font-semibold"
                      )}>
                        {notification.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.created_at), { 
                          addSuffix: true, 
                          locale: ptBR 
                        })}
                      </p>
                    </div>
                    {!notification.is_read && (
                      <div className="flex-shrink-0">
                        <div className="h-2 w-2 rounded-full bg-primary" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

export default BattleNotificationBell;