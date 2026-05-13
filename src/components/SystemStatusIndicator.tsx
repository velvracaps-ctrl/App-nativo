import { useState, useEffect } from 'react';
import { CheckCircleIcon, AlertIcon, LoaderIcon } from '@/components/icons';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// Local RadioIcon
const RadioIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <path d="M16.24 7.76C17.05 8.57 17.54 9.71 17.54 10.95C17.54 12.19 17.05 13.33 16.24 14.14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M7.76 16.24C6.95 15.43 6.46 14.29 6.46 13.05C6.46 11.81 6.95 10.67 7.76 9.86" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M19.07 4.93C20.74 6.6 21.75 8.91 21.75 11.44C21.75 13.97 20.74 16.28 19.07 17.95" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M4.93 19.07C3.26 17.4 2.25 15.09 2.25 12.56C2.25 10.03 3.26 7.72 4.93 6.05" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);

interface SystemStatus {
  database: 'online' | 'offline' | 'checking';
  sync: 'online' | 'offline' | 'checking';
  lastSync: Date | null;
}

export const SystemStatusIndicator = () => {
  const [status, setStatus] = useState<SystemStatus>({
    database: 'checking',
    sync: 'checking',
    lastSync: null,
  });

  useEffect(() => {
    const checkStatus = async () => {
      try {
        // Check database connectivity
        const { error: dbError } = await supabase
          .from('matches')
          .select('id')
          .limit(1);

        setStatus(prev => ({
          ...prev,
          database: dbError ? 'offline' : 'online',
        }));

        // Check last sync from matches updated_at
        const { data: syncData } = await supabase
          .from('matches')
          .select('updated_at')
          .order('updated_at', { ascending: false })
          .limit(1)
          .single();

        if (syncData?.updated_at) {
          const lastSyncDate = new Date(syncData.updated_at);
          const now = new Date();
          const diffMinutes = (now.getTime() - lastSyncDate.getTime()) / (1000 * 60);
          
          setStatus(prev => ({
            ...prev,
            sync: diffMinutes < 10 ? 'online' : 'offline',
            lastSync: lastSyncDate,
          }));
        } else {
          setStatus(prev => ({ ...prev, sync: 'offline' }));
        }
      } catch {
        setStatus({
          database: 'offline',
          sync: 'offline',
          lastSync: null,
        });
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 30000); // Check every 30s

    return () => clearInterval(interval);
  }, []);

  const isAllOnline = status.database === 'online' && status.sync === 'online';
  const isChecking = status.database === 'checking' || status.sync === 'checking';

  const formatLastSync = () => {
    if (!status.lastSync) return 'Nunca';
    const diff = Math.floor((Date.now() - status.lastSync.getTime()) / 1000);
    if (diff < 60) return `${diff}s atrás`;
    if (diff < 3600) return `${Math.floor(diff / 60)}min atrás`;
    return `${Math.floor(diff / 3600)}h atrás`;
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn(
            "flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium transition-colors cursor-default",
            isChecking && "bg-muted text-muted-foreground",
            isAllOnline && "bg-emerald-500/10 text-emerald-500",
            !isChecking && !isAllOnline && "bg-destructive/10 text-destructive"
          )}>
            {isChecking ? (
              <LoaderIcon size={12} className="animate-spin" />
            ) : isAllOnline ? (
              <CheckCircleIcon size={12} />
            ) : (
              <AlertIcon size={12} />
            )}
            <span className="hidden sm:inline">
              {isChecking ? 'Verificando...' : isAllOnline ? 'Sistema OK' : 'Verificar'}
            </span>
            <RadioIcon className={cn(
              isAllOnline && "animate-pulse"
            )} size={12} />
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="w-48">
          <div className="space-y-2 text-xs">
            <div className="font-semibold">Status do Sistema</div>
            <div className="flex items-center justify-between">
              <span>Banco de Dados</span>
              <span className={cn(
                status.database === 'online' ? 'text-emerald-500' : 
                status.database === 'checking' ? 'text-muted-foreground' : 'text-destructive'
              )}>
                {status.database === 'online' ? '● Online' : 
                 status.database === 'checking' ? '○ Verificando' : '● Offline'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Sincronização</span>
              <span className={cn(
                status.sync === 'online' ? 'text-emerald-500' : 
                status.sync === 'checking' ? 'text-muted-foreground' : 'text-destructive'
              )}>
                {status.sync === 'online' ? '● Ativo' : 
                 status.sync === 'checking' ? '○ Verificando' : '● Inativo'}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Última Sync</span>
              <span>{formatLastSync()}</span>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};