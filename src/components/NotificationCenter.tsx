import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckIcon, TrendUpIcon, TargetIcon, AlertIcon, BadgeCheckIcon, BellIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

// Local icons not in proprietary set
const ActivityIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("text-current", className)}>
    <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const UserPlusIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("text-current", className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="8.5" cy="7" r="4" stroke="currentColor" strokeWidth={1.5}/>
    <line x1="20" y1="8" x2="20" y2="14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <line x1="23" y1="11" x2="17" y2="11" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

const BellRingingIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={cn("text-current", className)}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M2 8a10 10 0 0 1 2.26-6.33" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" opacity={0.6}/>
    <path d="M22 8a10 10 0 0 0-2.26-6.33" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" opacity={0.6}/>
  </svg>
);
import { useNotifications } from "@/hooks/useNotifications";
import { InfoDisclosure } from "@/components/native/InfoDisclosure";

export const NotificationCenter = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();

const getIcon = (type: string) => {
    switch (type) {
      case 'match_starting':
        return <ActivityIcon size={16} className="text-accent" />;
      case 'probability_change':
        return <TrendUpIcon size={16} className="text-primary" />;
      case 'bet_result':
        return <TargetIcon size={16} className="text-secondary" />;
      case 'new_follower':
        return <UserPlusIcon size={16} className="text-green-500" />;
      case 'verification':
        return <BadgeCheckIcon size={16} className="text-blue-500" />;
      default:
        return <AlertIcon size={16} className="text-muted-foreground" />;
    }
  };

  const formatTime = (date: string) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diff = now.getTime() - notifDate.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}min atrás`;
    if (hours < 24) return `${hours}h atrás`;
    return `${days}d atrás`;
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-10 w-10">
{unreadCount > 0 ? (
            <BellRingingIcon size={24} className="text-primary" />
          ) : (
            <BellIcon size={24} />
          )}
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-0.5 -right-0.5 h-5 w-5 p-0 flex items-center justify-center text-[10px] font-semibold animate-pulse"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="font-semibold">Notificações</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="h-8 text-xs"
            >
              <CheckIcon size={12} className="mr-1" />
              Marcar todas
            </Button>
          )}
        </div>

        <ScrollArea className="h-[400px]">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Carregando...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center">
              <BellIcon size={48} className="mx-auto mb-2 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                Nenhuma notificação
              </p>
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {notifications.map((notification) => (
                <InfoDisclosure
                  key={notification.id}
                  title={notification.title}
                  description={formatTime(notification.created_at)}
                  body={
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">{getIcon(notification.type)}</div>
                        <p className="text-sm text-foreground whitespace-pre-line">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  }
                  ctaLabel={notification.match_id ? "Ver partida" : undefined}
                  ctaHref={notification.match_id ? `/match/${notification.match_id}` : undefined}
                  onCta={() => {
                    if (!notification.is_read) markAsRead(notification.id);
                  }}
                >
                  <Card
                    className={cn(
                      "p-3 hover:bg-muted/50 transition-colors border-none shadow-none",
                      !notification.is_read && "bg-primary/5"
                    )}
                    onClick={() => {
                      if (!notification.is_read) markAsRead(notification.id);
                    }}
                  >
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 mt-1">{getIcon(notification.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium truncate">{notification.title}</p>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {formatTime(notification.created_at)}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  </Card>
                </InfoDisclosure>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};
