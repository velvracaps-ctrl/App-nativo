// Mapeamento de features por plano
export type PlanTier = 'free' | 'premium' | 'elite';

export interface Feature {
  id: string;
  name: string;
  icon: string;
  path: string;
  requiredTier: PlanTier;
  description: string;
  benefits: string[];
  category: 'main' | 'premium' | 'advanced';
}

export const FEATURES: Feature[] = [
  // Main Features - Free (Todos têm acesso)
  {
    id: 'matches',
    name: 'Jogos',
    icon: 'Trophy',
    path: '/',
    requiredTier: 'free',
    description: 'Veja todos os jogos e predições básicas',
    benefits: ['Palpites básicos', 'Até 10 jogos/dia', 'Análise automática'],
    category: 'main',
  },
  {
    id: 'simulator',
    name: 'Modo Treino',
    icon: 'Target',
    path: '/simulator',
    requiredTier: 'free',
    description: 'Treine suas apostas sem risco',
    benefits: ['Carteira virtual', 'Sem limite de apostas', 'Histórico completo'],
    category: 'main',
  },
  {
    id: 'community',
    name: 'Comunidade',
    icon: 'Users',
    path: '/community',
    requiredTier: 'free',
    description: 'Interaja com outros apostadores',
    benefits: ['Rankings públicos', 'Compartilhamento de tips', 'Discussões'],
    category: 'main',
  },
  {
    id: 'profile',
    name: 'Perfil',
    icon: 'User',
    path: '/profile',
    requiredTier: 'free',
    description: 'Gerencie seu perfil e configurações',
    benefits: ['Dados pessoais', 'Histórico básico', 'Configurações'],
    category: 'main',
  },
  {
    id: 'news',
    name: 'Notícias',
    icon: 'Newspaper',
    path: '/news',
    requiredTier: 'free',
    description: 'Últimas notícias do futebol mundial',
    benefits: ['Transferências', 'Lesões', 'Resultados', 'Análises'],
    category: 'main',
  },
  
  // Premium Features
  {
    id: 'dashboard',
    name: 'Dashboard Avançado',
    icon: 'LayoutDashboard',
    path: '/dashboard',
    requiredTier: 'premium',
    description: 'Estatísticas detalhadas e gráficos de performance',
    benefits: [
      'Gráficos de performance',
      'Análise de ROI',
      'Relatórios semanais',
      'Histórico ilimitado',
    ],
    category: 'premium',
  },
  {
    id: 'marketplace',
    name: 'Apostas Premium',
    icon: 'TrendingUp',
    path: '/marketplace',
    requiredTier: 'premium',
    description: 'Acesse tips de tipsters verificados',
    benefits: [
      'Tips de profissionais verificados',
      'Todos os mercados (escanteios, cartões)',
      'Alertas personalizados push',
      'Sem anúncios',
    ],
    category: 'premium',
  },
  {
    id: 'stats',
    name: 'Estatísticas Avançadas',
    icon: 'BarChart',
    path: '/stats',
    requiredTier: 'premium',
    description: 'Análise profunda de estatísticas',
    benefits: [
      'Estatísticas detalhadas por liga',
      'Comparação de times',
      'Tendências e padrões',
      'Exportação de dados',
    ],
    category: 'premium',
  },
  {
    id: 'predictions-unlimited',
    name: 'Predições Ilimitadas',
    icon: 'Zap',
    path: '/',
    requiredTier: 'premium',
    description: 'Acesso ilimitado a todas as predições',
    benefits: [
      'Sem limite de jogos por dia',
      'Todas as ligas disponíveis',
      'Predições em tempo real',
      'Histórico completo',
    ],
    category: 'premium',
  },
  
  // Elite Features
  {
    id: 'audio',
    name: 'Áudio Elite',
    icon: 'Headphones',
    path: '/audio',
    requiredTier: 'elite',
    description: 'Briefings diários em áudio (5-10min)',
    benefits: [
      'Briefings diários em áudio',
      'Alertas de voz premium',
      'Análises exclusivas',
      'Acesso antecipado',
    ],
    category: 'advanced',
  },
  {
    id: 'api',
    name: 'API Integração',
    icon: 'Code',
    path: '/api',
    requiredTier: 'elite',
    description: 'API para integração própria',
    benefits: [
      'API REST completa',
      'Webhooks personalizados',
      'Suporte técnico dedicado',
      'Documentação exclusiva',
    ],
    category: 'advanced',
  },
  {
    id: 'advanced-analytics',
    name: 'Análises Combinadas',
    icon: 'BarChart3',
    path: '/advanced-analytics',
    requiredTier: 'elite',
    description: 'Análise de apostas combinadas e surebets',
    benefits: [
      'Surebets automáticas',
      'Apostas combinadas otimizadas',
      'Calculadora de value bets',
      'Relatórios personalizados',
    ],
    category: 'advanced',
  },
  {
    id: 'ai-chat',
    name: 'Chat com IA',
    icon: 'MessageSquare',
    path: '/',
    requiredTier: 'elite',
    description: 'Converse com IA sobre jogos específicos',
    benefits: [
      'Análise personalizada por IA',
      'Perguntas ilimitadas',
      'Insights exclusivos',
      'Contexto histórico completo',
    ],
    category: 'advanced',
  },
  {
    id: 'partnership-keys',
    name: 'Chaves de Parceria',
    icon: 'Key',
    path: '/partnership-keys',
    requiredTier: 'elite',
    description: 'Gerencie chaves de acesso para parceiros',
    benefits: [
      'Criação de chaves premium',
      'Distribuição para parceiros',
      'Controle de acesso',
      'Relatórios de uso',
    ],
    category: 'advanced',
  },
];

// Helper para verificar acesso a uma feature
export const hasFeatureAccess = (
  feature: Feature,
  userTier: PlanTier | null
): boolean => {
  if (!userTier) return feature.requiredTier === 'free';
  
  const tierOrder: PlanTier[] = ['free', 'premium', 'elite'];
  const userTierIndex = tierOrder.indexOf(userTier);
  const requiredTierIndex = tierOrder.indexOf(feature.requiredTier);
  
  return userTierIndex >= requiredTierIndex;
};

// Obter tier do usuário a partir do subscription status
export const getUserTier = (subscriptionTier: string | null | undefined): PlanTier => {
  if (!subscriptionTier) return 'free';
  if (subscriptionTier.toLowerCase() === 'elite') return 'elite';
  if (subscriptionTier.toLowerCase() === 'premium') return 'premium';
  return 'free';
};
