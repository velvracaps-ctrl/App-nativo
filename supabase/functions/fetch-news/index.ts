import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NewsAPIArticle {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

// Palavras-chave de futebol para validar se é notícia de esporte
const footballKeywords = [
  // Times brasileiros
  'flamengo', 'corinthians', 'palmeiras', 'são paulo', 'santos', 'grêmio', 'internacional',
  'fluminense', 'botafogo', 'vasco', 'atlético', 'cruzeiro', 'bahia', 'fortaleza', 'athletico',
  'coritiba', 'goiás', 'ceará', 'sport', 'náutico', 'vitória', 'bragantino', 'cuiabá',
  // Competições
  'brasileirão', 'série a', 'série b', 'copa do brasil', 'libertadores', 'sulamericana',
  'copa america', 'champions league', 'premier league', 'la liga', 'bundesliga', 'serie a',
  'ligue 1', 'europa league', 'copa do mundo', 'world cup', 'copinha', 'estadual',
  // Termos gerais de futebol
  'futebol', 'football', 'soccer', 'gol', 'goal', 'artilheiro', 'técnico', 'treinador',
  'escalação', 'lineup', 'partida', 'match', 'jogo', 'game', 'rodada', 'campeonato',
  'torneio', 'final', 'semifinal', 'quartas', 'oitavas', 'classifica', 'rebaixa',
  'atacante', 'zagueiro', 'goleiro', 'meia', 'lateral', 'volante', 'striker', 'defender',
  'midfielder', 'goalkeeper', 'coach', 'manager', 'var', 'pênalti', 'penalty', 'cartão',
  'expuls', 'red card', 'yellow card', 'falta', 'foul', 'offside', 'impedimento',
  // Times europeus
  'real madrid', 'barcelona', 'manchester', 'liverpool', 'chelsea', 'arsenal', 'tottenham',
  'juventus', 'milan', 'inter', 'bayern', 'dortmund', 'psg', 'paris saint', 'benfica',
  'porto', 'sporting', 'ajax', 'napoli', 'roma', 'lazio', 'sevilla', 'valencia',
  // Seleções
  'seleção', 'brazil', 'argentina', 'england', 'france', 'germany', 'spain', 'italy',
  'portugal', 'netherlands', 'belgium', 'neymar', 'messi', 'mbappé', 'haaland', 'vini jr',
  'rodrygo', 'endrick', 'bellingham', 'salah', 'de bruyne'
];

// Palavras-chave que indicam NÃO ser futebol (exclusão)
const nonFootballKeywords = [
  // Outros esportes
  'vôlei', 'volei', 'basquete', 'tênis', 'tenis', 'natação', 'atletismo',
  'boxe', 'mma', 'ufc', 'f1', 'fórmula 1', 'formula 1', 'nascar', 'motogp',
  'ciclismo', 'golfe', 'golf', 'nba', 'nfl', 'mlb', 'nhl', 'beisebol', 'baseball',
  'rugby', 'críquete', 'cricket', 'handebol', 'polo aquático', 'esqui', 'snowboard',
  'surfe', 'surf', 'skate', 'esgrima', 'judô', 'judo', 'karatê', 'taekwondo',
  'ginástica', 'ginastica', 'hóquei', 'hockey',
  // Futebol americano / college football
  'college football', 'big ten', 'ncaa', 'sec football', 'acc football',
  'touchdown', 'quarterback', 'super bowl', 'nfl draft',
  // Política e economia
  'política', 'politica', 'economia', 'trump', 'lula', 'bolsonaro', 'congresso', 
  'senado', 'câmara', 'stf', 'eleição', 'eleicao', 'covid', 'pandemia', 
  'dólar', 'dolar', 'bitcoin', 'criptomoeda', 'inflação', 'inflacao', 'juros', 
  'selic', 'pib', 'governo', 'ministro', 'democracia', 'status quo', 'primárias',
  'venezuela', 'ucrânia', 'ucrania', 'russia', 'china', 'eua', 'israel', 'gaza',
  'herança do ps', 'debate único', '8 de fev',
  // Desastres e clima
  'terremoto', 'tsunami', 'vulcão', 'vulcao', 'incêndio', 'incendio', 'enchente',
  'relógio do juízo', 'meia-noite', 'apocalipse', 'nuclear', 'irã', 'ira',
  // Entretenimento
  'dorama', 'k-pop', 'kpop', 'anime', 'manga', 'netflix', 'série', 'serie', 'filme',
  'novela', 'reality', 'bbb', 'música', 'musica', 'show', 'concurso', 'vestibular',
  'enem', 'educação', 'educacao', 'escola', 'universidade', 'saúde', 'saude',
  'hospital', 'vacina', 'medicina', 'chuva', 'temporal', 'clima', 'temperatura'
];

// Verificar se a notícia é sobre futebol
function isFootballNews(title: string, description: string | null): boolean {
  const text = `${title} ${description || ''}`.toLowerCase();
  
  // Primeiro verificar se contém palavras de exclusão
  if (nonFootballKeywords.some(keyword => text.includes(keyword))) {
    return false;
  }
  
  // Depois verificar se contém palavras de futebol
  return footballKeywords.some(keyword => text.includes(keyword));
}

// Categorizar notícia baseado no conteúdo (PT-BR e EN)
function categorizeNews(title: string, description: string | null): string {
  const text = `${title} ${description || ''}`.toLowerCase();
  
  // Transferências - prioridade alta
  if (text.includes('transfer') || text.includes('sign') || text.includes('deal') || 
      text.includes('reforço') || text.includes('contratação') || text.includes('contrata') ||
      text.includes('acerto') || text.includes('negocia') || text.includes('emprest') ||
      text.includes('anuncia') || text.includes('oficializa') || text.includes('renova') ||
      text.includes('rescinde') || text.includes('deixa') || text.includes('sai')) {
    return 'transfer';
  }
  
  // Lesões
  if (text.includes('injur') || text.includes('lesão') || text.includes('lesion') ||
      text.includes('machuc') || text.includes('afastado') || text.includes('desfalque') ||
      text.includes('fora de combate') || text.includes('departamento médico') ||
      text.includes('cirurgia') || text.includes('recovery') || text.includes('recupera')) {
    return 'injury';
  }
  
  // Resultados - detectar jogos/placares
  if (text.includes('vitória') || text.includes('derrota') || text.includes('empate') ||
      text.includes('vence') || text.includes('perde') || text.includes('goleia') ||
      text.includes('x 0') || text.includes('x 1') || text.includes('x 2') || text.includes('x 3') ||
      text.includes('0 x') || text.includes('1 x') || text.includes('2 x') || text.includes('3 x') ||
      text.includes('beat') || text.includes('won') || text.includes('lost') ||
      text.includes('draw') || text.includes('score') || text.includes(' goals')) {
    return 'result';
  }
  
  // Análises/Táticas
  if (text.includes('análise') || text.includes('preview') || text.includes('predict') ||
      text.includes('tátic') || text.includes('escalação') || text.includes('tactic') ||
      text.includes('estratég') || text.includes('forma') || text.includes('prognóstico') ||
      text.includes('o que esperar') || text.includes('como jogar') || text.includes('lineup')) {
    return 'analysis';
  }
  
  // Breaking/Urgente - APENAS para notícias realmente urgentes
  if (text.includes('urgente') || text.includes('última hora') || text.includes('bomba') ||
      text.includes('breaking') || text.includes('exclusivo') || text.includes('confirmado') ||
      text.includes('oficial') || text.includes('just in') || text.includes('agora')) {
    return 'breaking';
  }
  
  // Live - jogos ao vivo
  if (text.includes('ao vivo') || text.includes('live') || text.includes('em andamento') ||
      text.includes('minuto a minuto') || text.includes('tempo real')) {
    return 'live';
  }
  
  // Default para notícias gerais de futebol
  return 'analysis';
}

// Determinar prioridade da notícia
function getPriority(title: string, description: string | null): string {
  const text = `${title} ${description || ''}`.toLowerCase();
  
  // Alta prioridade - notícias urgentes e exclusivas
  if (text.includes('urgente') || text.includes('última hora') || text.includes('bomba') ||
      text.includes('breaking') || text.includes('exclusivo') || text.includes('confirmed') ||
      text.includes('oficial') || text.includes('just in') || text.includes('confirma')) {
    return 'high';
  }
  
  // Média prioridade - anúncios e grandes movimentações
  if (text.includes('anuncia') || text.includes('apresenta') || text.includes('announce') ||
      text.includes('contrata') || text.includes('signs') || text.includes('renova') ||
      text.includes('rescinde') || text.includes('demite') || text.includes('sacked') ||
      text.includes('campeão') || text.includes('champion') || text.includes('título')) {
    return 'medium';
  }
  
  return 'low';
}

// Gerar ID único baseado no URL
function generateExternalId(url: string): string {
  const hash = url.split('').reduce((acc, char) => {
    const chr = char.charCodeAt(0);
    acc = ((acc << 5) - acc) + chr;
    return acc & acc;
  }, 0);
  return `news_${Math.abs(hash)}`;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const newsApiKey = Deno.env.get('NEWS_API_KEY');
    if (!newsApiKey) {
      console.error('NEWS_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'NEWS_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Fetching news from NewsAPI...');

    // Buscar apenas notícias de FUTEBOL em português e inglês
    const searchQueries = [
      { q: 'futebol brasileiro', lang: 'pt' },
      { q: 'brasileirão série a', lang: 'pt' },
      { q: 'copa libertadores', lang: 'pt' },
      { q: 'copa do brasil', lang: 'pt' },
      { q: 'flamengo OR corinthians OR palmeiras OR são paulo OR santos', lang: 'pt' },
      { q: 'grêmio OR internacional OR fluminense OR botafogo OR vasco', lang: 'pt' },
      { q: 'premier league football', lang: 'en' },
      { q: 'champions league football', lang: 'en' },
      { q: 'la liga football', lang: 'en' },
    ];
    const allArticles: NewsAPIArticle[] = [];

    for (const query of searchQueries) {
      try {
        const response = await fetch(
          `https://newsapi.org/v2/everything?q=${encodeURIComponent(query.q)}&language=${query.lang}&sortBy=publishedAt&pageSize=10`,
          {
            headers: {
              'X-Api-Key': newsApiKey,
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          console.error(`NewsAPI error for query "${query.q}":`, errorData);
          continue;
        }

        const data = await response.json();
        if (data.articles) {
          allArticles.push(...data.articles);
        }
      } catch (err) {
        console.warn(`Failed to fetch query "${query.q}":`, err);
      }
    }

    console.log(`Fetched ${allArticles.length} total articles`);

    // Filtrar artigos válidos, remover duplicatas e garantir que são sobre futebol
    const seenUrls = new Set<string>();
    const validArticles = allArticles.filter(article => {
      if (!article.title || article.title === '[Removed]') return false;
      if (!article.url) return false;
      if (seenUrls.has(article.url)) return false;
      // FILTRO CRÍTICO: só aceitar notícias de futebol
      if (!isFootballNews(article.title, article.description)) return false;
      seenUrls.add(article.url);
      return true;
    });

    console.log(`Processing ${validArticles.length} unique articles`);

    // Preparar artigos para inserção
    const articlesToInsert = validArticles.map(article => ({
      external_id: generateExternalId(article.url),
      title: article.title.slice(0, 500),
      summary: article.description?.slice(0, 1000) || null,
      category: categorizeNews(article.title, article.description),
      source: article.source.name,
      source_url: article.url,
      image_url: article.urlToImage,
      priority: getPriority(article.title, article.description),
      published_at: article.publishedAt,
      fetched_at: new Date().toISOString(),
      views: 0,
      is_active: true,
    }));

    // Inserir com upsert (atualiza se já existe)
    const { data: inserted, error: insertError } = await supabase
      .from('news_articles')
      .upsert(articlesToInsert, { 
        onConflict: 'external_id',
        ignoreDuplicates: false 
      })
      .select();

    if (insertError) {
      console.error('Error inserting articles:', insertError);
      return new Response(
        JSON.stringify({ success: false, error: insertError.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Limpar notícias antigas (mais de 7 dias)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { error: deleteError } = await supabase
      .from('news_articles')
      .delete()
      .lt('published_at', sevenDaysAgo.toISOString());

    if (deleteError) {
      console.warn('Error cleaning old articles:', deleteError);
    }

    console.log(`Successfully processed ${inserted?.length || 0} articles`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Processed ${inserted?.length || 0} articles`,
        count: inserted?.length || 0
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in fetch-news:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
