-- Tabela para cache de notícias
CREATE TABLE public.news_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id TEXT UNIQUE,
  title TEXT NOT NULL,
  summary TEXT,
  category TEXT DEFAULT 'breaking',
  source TEXT,
  source_url TEXT,
  image_url TEXT,
  priority TEXT DEFAULT 'medium',
  published_at TIMESTAMPTZ,
  fetched_at TIMESTAMPTZ DEFAULT NOW(),
  views INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes para queries frequentes
CREATE INDEX idx_news_articles_published ON public.news_articles(published_at DESC);
CREATE INDEX idx_news_articles_category ON public.news_articles(category);
CREATE INDEX idx_news_articles_active ON public.news_articles(is_active) WHERE is_active = true;

-- RLS
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;

-- Notícias são públicas para leitura
CREATE POLICY "Notícias são públicas"
ON public.news_articles
FOR SELECT
USING (is_active = true);

-- Admins podem gerenciar notícias
CREATE POLICY "Admins podem gerenciar notícias"
ON public.news_articles
FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Qualquer um pode incrementar views (via trigger)
CREATE POLICY "Sistema pode atualizar views"
ON public.news_articles
FOR UPDATE
USING (true)
WITH CHECK (true);