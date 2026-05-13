import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

interface PoolConfig {
  maxChannels: number;
  channelTTL: number; // ms
  reconnectDelay: number;
}

interface ChannelInfo {
  channel: RealtimeChannel;
  table: string;
  lastUsed: number;
  subscriptionCount: number;
}

// Pool global de canais - evita criar múltiplos canais para a mesma tabela
const channelPool = new Map<string, ChannelInfo>();

// Configuração do pool
const POOL_CONFIG: PoolConfig = {
  maxChannels: 10, // Máximo 10 canais simultâneos
  channelTTL: 5 * 60 * 1000, // 5 minutos sem uso = remove
  reconnectDelay: 3000, // 3s para reconectar
};

// Limpar canais não utilizados periodicamente
setInterval(() => {
  const now = Date.now();
  
  for (const [key, info] of channelPool.entries()) {
    if (info.subscriptionCount <= 0 && now - info.lastUsed > POOL_CONFIG.channelTTL) {
      console.log(`[POOL] Removendo canal inativo: ${key}`);
      supabase.removeChannel(info.channel).catch(() => {});
      channelPool.delete(key);
    }
  }
}, 60000); // Verificar a cada minuto

export const useConnectionPool = () => {
  const [activeChannels, setActiveChannels] = useState(0);
  const subscribedRef = useRef<Set<string>>(new Set());

  // Atualizar contagem de canais ativos
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveChannels(channelPool.size);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Obter ou criar canal para uma tabela
  const getChannel = useCallback((table: string): RealtimeChannel => {
    const key = `realtime-${table}`;
    
    if (channelPool.has(key)) {
      const info = channelPool.get(key)!;
      info.lastUsed = Date.now();
      info.subscriptionCount++;
      return info.channel;
    }

    // Verificar limite de canais
    if (channelPool.size >= POOL_CONFIG.maxChannels) {
      // Remover canal mais antigo não utilizado
      let oldestKey: string | null = null;
      let oldestTime = Date.now();
      
      for (const [k, info] of channelPool.entries()) {
        if (info.subscriptionCount <= 0 && info.lastUsed < oldestTime) {
          oldestTime = info.lastUsed;
          oldestKey = k;
        }
      }
      
      if (oldestKey) {
        const oldInfo = channelPool.get(oldestKey)!;
        supabase.removeChannel(oldInfo.channel).catch(() => {});
        channelPool.delete(oldestKey);
        console.log(`[POOL] Canal removido para liberar espaço: ${oldestKey}`);
      }
    }

    // Criar novo canal
    const channel = supabase.channel(key);
    
    channelPool.set(key, {
      channel,
      table,
      lastUsed: Date.now(),
      subscriptionCount: 1,
    });

    console.log(`[POOL] Novo canal criado: ${key} (total: ${channelPool.size})`);
    return channel;
  }, []);

  // Liberar subscription de um canal
  const releaseChannel = useCallback((table: string) => {
    const key = `realtime-${table}`;
    
    if (channelPool.has(key)) {
      const info = channelPool.get(key)!;
      info.subscriptionCount = Math.max(0, info.subscriptionCount - 1);
    }
  }, []);

  // Subscribe com pooling automático - tipagem específica para tabelas suportadas
  const subscribeToTable = useCallback((
    table: 'matches' | 'predictions' | 'prediction_results' | 'community_posts' | 'profiles',
    callback: (payload: any) => void,
    event: '*' | 'INSERT' | 'UPDATE' | 'DELETE' = '*'
  ) => {
    const subscriptionKey = `${table}-${event}`;
    
    // Evitar duplicatas
    if (subscribedRef.current.has(subscriptionKey)) {
      console.log(`[POOL] Subscription duplicada ignorada: ${subscriptionKey}`);
      return () => {};
    }

    subscribedRef.current.add(subscriptionKey);
    const channel = getChannel(table);

    // Usar tipagem correta para postgres_changes
    const subscription = channel
      .on(
        'postgres_changes' as any,
        { event, schema: 'public', table } as any,
        (payload: any) => {
          callback(payload);
        }
      )
      .subscribe((status: string) => {
        if (status === 'CHANNEL_ERROR') {
          console.warn(`[POOL] Erro no canal ${table}, tentando reconectar...`);
          setTimeout(() => {
            // Reconectar automaticamente
            releaseChannel(table);
            subscribedRef.current.delete(subscriptionKey);
            subscribeToTable(table, callback, event);
          }, POOL_CONFIG.reconnectDelay);
        }
      });

    return () => {
      subscribedRef.current.delete(subscriptionKey);
      releaseChannel(table);
    };
  }, [getChannel, releaseChannel]);

  // Limpar todas as subscriptions do componente
  const cleanup = useCallback(() => {
    for (const key of subscribedRef.current) {
      const table = key.split('-')[0];
      releaseChannel(table);
    }
    subscribedRef.current.clear();
  }, [releaseChannel]);

  // Estatísticas do pool
  const getPoolStats = useCallback(() => ({
    totalChannels: channelPool.size,
    maxChannels: POOL_CONFIG.maxChannels,
    channels: Array.from(channelPool.entries()).map(([key, info]) => ({
      key,
      table: info.table,
      subscriptions: info.subscriptionCount,
      lastUsed: new Date(info.lastUsed).toISOString(),
    })),
  }), []);

  return {
    subscribeToTable,
    getChannel,
    releaseChannel,
    cleanup,
    getPoolStats,
    activeChannels,
  };
};
