import React from 'react';
import { DatabaseIcon, TargetIcon, ZapIcon, CheckCircleIcon, RefreshIcon } from '@/components/icons';
import { useEcosystemSync } from '@/hooks/useEcosystemSync';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export const HeaderStatusBar: React.FC = () => {
  const { status, runSync } = useEcosystemSync();

  return (
    <TooltipProvider>
      <div className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-border/40 bg-white/[0.02] backdrop-blur-sm text-[11px]">
        {/* Sync Status */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => runSync(true)}
              disabled={status.isRunning}
              className="p-0.5 hover:bg-primary/10 rounded-full transition-colors"
            >
              <RefreshIcon className={cn(
                "h-3 w-3",
                status.isRunning ? "animate-spin text-primary" : "text-primary"
              )} size={12} />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            {status.isRunning ? 'Sincronizando...' : 'Clique para sincronizar'}
          </TooltipContent>
        </Tooltip>

        <div className="h-3 w-px bg-border/60" />

        {/* Stats */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1 text-muted-foreground/90">
              <DatabaseIcon size={11} />
              <span className="font-semibold tabular-nums text-foreground/85">{status.stats.matches.toLocaleString()}</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>Total de partidas</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1 text-muted-foreground/90">
              <TargetIcon size={11} />
              <span className="font-semibold tabular-nums text-foreground/85">{status.stats.predictions.toLocaleString()}</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>Total de previsões</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1 text-muted-foreground/90">
              <CheckCircleIcon size={11} />
              <span className="font-semibold tabular-nums text-primary">{status.stats.accuracy.toFixed(1)}%</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>Taxa de acurácia</TooltipContent>
        </Tooltip>

        {status.stats.liveMatches > 0 && (
          <>
            <div className="h-3 w-px bg-border/60" />
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 text-primary">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                  </span>
                  <span className="font-semibold tabular-nums">{status.stats.liveMatches}</span>
                  <span className="text-[10px] uppercase tracking-wider opacity-80">Live</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>Jogos ao vivo</TooltipContent>
            </Tooltip>
          </>
        )}
      </div>
    </TooltipProvider>
  );
};