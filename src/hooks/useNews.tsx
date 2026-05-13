import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface NewsArticle {
  id: string;
  external_id: string | null;
  title: string;
  summary: string | null;
  category: string | null;
  source: string | null;
  source_url: string | null;
  image_url: string | null;
  priority: string | null;
  published_at: string | null;
  fetched_at: string | null;
  views: number | null;
  is_active: boolean | null;
}

export function useNews() {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { toast } = useToast();

  const fetchNews = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('news_articles')
        .select('*')
        .eq('is_active', true)
        .order('published_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      setNews(data || []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const syncNews = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('fetch-news');
      
      if (error) throw error;
      
      if (data?.success) {
        toast({
          title: 'Notícias atualizadas',
          description: `${data.count} notícias sincronizadas`,
        });
        await fetchNews();
      }
    } catch (error) {
      console.error('Error syncing news:', error);
      toast({
        title: 'Erro ao sincronizar',
        description: 'Não foi possível atualizar as notícias',
        variant: 'destructive',
      });
    }
  }, [fetchNews, toast]);

  const incrementViews = useCallback(async (articleId: string) => {
    try {
      const article = news.find(n => n.id === articleId);
      if (article) {
        await supabase
          .from('news_articles')
          .update({ views: (article.views || 0) + 1 })
          .eq('id', articleId);
      }
    } catch (error) {
      console.error('Error incrementing views:', error);
    }
  }, [news]);

  // Initial fetch
  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // Polling every 5 minutes
  useEffect(() => {
    const interval = setInterval(fetchNews, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchNews]);

  return {
    news,
    isLoading,
    lastUpdated,
    fetchNews,
    syncNews,
    incrementViews,
  };
}
