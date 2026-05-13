-- Criar tabela de países
CREATE TABLE IF NOT EXISTS public.countries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE, -- ISO code (BR, ES, EN, etc)
  flag_emoji TEXT NOT NULL,
  continent TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar tabela de ligas
CREATE TABLE IF NOT EXISTS public.leagues (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  logo_url TEXT,
  tier INTEGER NOT NULL DEFAULT 1, -- 1 = primeira divisão, 2 = segunda, etc
  is_popular BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leagues_country_id ON public.leagues(country_id);
CREATE INDEX IF NOT EXISTS idx_leagues_is_popular ON public.leagues(is_popular);

-- Habilitar RLS
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leagues ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para countries
DROP POLICY IF EXISTS "Países são públicos" ON public.countries;
CREATE POLICY "Países são públicos"
ON public.countries FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admins podem gerenciar países" ON public.countries;
CREATE POLICY "Admins podem gerenciar países"
ON public.countries FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Políticas RLS para leagues
DROP POLICY IF EXISTS "Ligas são públicas" ON public.leagues;
CREATE POLICY "Ligas são públicas"
ON public.leagues FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admins podem gerenciar ligas" ON public.leagues;
CREATE POLICY "Admins podem gerenciar ligas"
ON public.leagues FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Adicionar coluna league_id na tabela matches
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS league_id UUID REFERENCES public.leagues(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_matches_league_id ON public.matches(league_id);

-- Inserir países principais
INSERT INTO public.countries (name, code, flag_emoji, continent) VALUES
  ('Brasil', 'BR', '🇧🇷', 'América do Sul'),
  ('Inglaterra', 'GB-ENG', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'Europa'),
  ('Espanha', 'ES', '🇪🇸', 'Europa'),
  ('Itália', 'IT', '🇮🇹', 'Europa'),
  ('Alemanha', 'DE', '🇩🇪', 'Europa'),
  ('França', 'FR', '🇫🇷', 'Europa'),
  ('Portugal', 'PT', '🇵🇹', 'Europa'),
  ('Argentina', 'AR', '🇦🇷', 'América do Sul'),
  ('Holanda', 'NL', '🇳🇱', 'Europa'),
  ('Bélgica', 'BE', '🇧🇪', 'Europa'),
  ('Turquia', 'TR', '🇹🇷', 'Europa'),
  ('Escócia', 'GB-SCT', '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'Europa'),
  ('Rússia', 'RU', '🇷🇺', 'Europa'),
  ('Ucrânia', 'UA', '🇺🇦', 'Europa'),
  ('México', 'MX', '🇲🇽', 'América do Norte'),
  ('Estados Unidos', 'US', '🇺🇸', 'América do Norte'),
  ('Japão', 'JP', '🇯🇵', 'Ásia'),
  ('Coreia do Sul', 'KR', '🇰🇷', 'Ásia'),
  ('China', 'CN', '🇨🇳', 'Ásia'),
  ('Arábia Saudita', 'SA', '🇸🇦', 'Ásia'),
  ('Austrália', 'AU', '🇦🇺', 'Oceania'),
  ('África do Sul', 'ZA', '🇿🇦', 'África'),
  ('Egito', 'EG', '🇪🇬', 'África')
ON CONFLICT (code) DO NOTHING;

-- Inserir ligas principais (vou buscar os IDs dos países)
DO $$
DECLARE
  br_id UUID;
  en_id UUID;
  es_id UUID;
  it_id UUID;
  de_id UUID;
  fr_id UUID;
  pt_id UUID;
  ar_id UUID;
  nl_id UUID;
  be_id UUID;
  tr_id UUID;
  sc_id UUID;
  ru_id UUID;
  ua_id UUID;
  mx_id UUID;
  us_id UUID;
  jp_id UUID;
  kr_id UUID;
  cn_id UUID;
  sa_id UUID;
  au_id UUID;
  za_id UUID;
  eg_id UUID;
BEGIN
  SELECT id INTO br_id FROM public.countries WHERE code = 'BR';
  SELECT id INTO en_id FROM public.countries WHERE code = 'GB-ENG';
  SELECT id INTO es_id FROM public.countries WHERE code = 'ES';
  SELECT id INTO it_id FROM public.countries WHERE code = 'IT';
  SELECT id INTO de_id FROM public.countries WHERE code = 'DE';
  SELECT id INTO fr_id FROM public.countries WHERE code = 'FR';
  SELECT id INTO pt_id FROM public.countries WHERE code = 'PT';
  SELECT id INTO ar_id FROM public.countries WHERE code = 'AR';
  SELECT id INTO nl_id FROM public.countries WHERE code = 'NL';
  SELECT id INTO be_id FROM public.countries WHERE code = 'BE';
  SELECT id INTO tr_id FROM public.countries WHERE code = 'TR';
  SELECT id INTO sc_id FROM public.countries WHERE code = 'GB-SCT';
  SELECT id INTO ru_id FROM public.countries WHERE code = 'RU';
  SELECT id INTO ua_id FROM public.countries WHERE code = 'UA';
  SELECT id INTO mx_id FROM public.countries WHERE code = 'MX';
  SELECT id INTO us_id FROM public.countries WHERE code = 'US';
  SELECT id INTO jp_id FROM public.countries WHERE code = 'JP';
  SELECT id INTO kr_id FROM public.countries WHERE code = 'KR';
  SELECT id INTO cn_id FROM public.countries WHERE code = 'CN';
  SELECT id INTO sa_id FROM public.countries WHERE code = 'SA';
  SELECT id INTO au_id FROM public.countries WHERE code = 'AU';
  SELECT id INTO za_id FROM public.countries WHERE code = 'ZA';
  SELECT id INTO eg_id FROM public.countries WHERE code = 'EG';

  -- Brasil
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Brasileirão Série A', br_id, 1, true),
    ('Brasileirão Série B', br_id, 2, true),
    ('Copa do Brasil', br_id, 1, true),
    ('Copa Libertadores', br_id, 1, true),
    ('Copa Sul-Americana', br_id, 1, false);

  -- Inglaterra
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Premier League', en_id, 1, true),
    ('Championship', en_id, 2, true),
    ('FA Cup', en_id, 1, true),
    ('League Cup', en_id, 1, false),
    ('League One', en_id, 3, false);

  -- Espanha
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('La Liga', es_id, 1, true),
    ('Segunda División', es_id, 2, true),
    ('Copa del Rey', es_id, 1, true),
    ('Supercopa de España', es_id, 1, false);

  -- Itália
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Serie A', it_id, 1, true),
    ('Serie B', it_id, 2, true),
    ('Coppa Italia', it_id, 1, true),
    ('Supercoppa Italiana', it_id, 1, false);

  -- Alemanha
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Bundesliga', de_id, 1, true),
    ('2. Bundesliga', de_id, 2, true),
    ('DFB-Pokal', de_id, 1, true),
    ('DFL-Supercup', de_id, 1, false);

  -- França
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Ligue 1', fr_id, 1, true),
    ('Ligue 2', fr_id, 2, true),
    ('Coupe de France', fr_id, 1, true),
    ('Trophée des Champions', fr_id, 1, false);

  -- Portugal
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Primeira Liga', pt_id, 1, true),
    ('Segunda Liga', pt_id, 2, false),
    ('Taça de Portugal', pt_id, 1, true),
    ('Taça da Liga', pt_id, 1, false);

  -- Argentina
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Liga Profesional', ar_id, 1, true),
    ('Copa Argentina', ar_id, 1, false),
    ('Supercopa Argentina', ar_id, 1, false);

  -- Holanda
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Eredivisie', nl_id, 1, true),
    ('Eerste Divisie', nl_id, 2, false),
    ('KNVB Cup', nl_id, 1, false);

  -- Outros países
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('Pro League', be_id, 1, true),
    ('Süper Lig', tr_id, 1, true),
    ('Scottish Premiership', sc_id, 1, false),
    ('Premier League', ru_id, 1, false),
    ('Premier League', ua_id, 1, false),
    ('Liga MX', mx_id, 1, true),
    ('MLS', us_id, 1, true),
    ('J1 League', jp_id, 1, false),
    ('K League 1', kr_id, 1, false),
    ('Super League', cn_id, 1, false),
    ('Saudi Pro League', sa_id, 1, true),
    ('A-League', au_id, 1, false),
    ('Premier Division', za_id, 1, false),
    ('Egyptian Premier League', eg_id, 1, false);

  -- Competições Internacionais
  INSERT INTO public.leagues (name, country_id, tier, is_popular) VALUES
    ('UEFA Champions League', en_id, 1, true),
    ('UEFA Europa League', en_id, 1, true),
    ('UEFA Conference League', en_id, 1, false);
END $$;