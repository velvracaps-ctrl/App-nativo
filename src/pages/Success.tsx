import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircleIcon, MicIcon, ArrowRightIcon } from "@/components/icons";
import { 
  SparkleIcon, 
  TrendUpIcon, 
  ZapIcon, 
  CrownIcon, 
  BellIcon, 
  ChartBarsIcon 
} from "@/components/icons";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";

const Success = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { subscriptionStatus, checkSubscription } = useSubscription();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verificar assinatura após checkout
    const verifySubscription = async () => {
      if (user) {
        await checkSubscription();
        setIsLoading(false);
      }
    };

    verifySubscription();
  }, [user, checkSubscription]);

  const isPremium = subscriptionStatus.tier?.name === 'Premium';
  const isElite = subscriptionStatus.tier?.name === 'Elite';

  const features = isPremium ? [
    {
      icon: <TrendUpIcon size={20} />,
      title: "Todos os Mercados",
      description: "Acesso a mais de 100 mercados por jogo"
    },
    {
      icon: <BellIcon size={20} />,
      title: "Alertas Personalizados",
      description: "Notificações em tempo real de mudanças importantes"
    },
    {
      icon: <ChartBarsIcon size={20} />,
      title: "Dashboard Avançado",
      description: "Estatísticas detalhadas e análise de performance"
    },
    {
      icon: <SparkleIcon size={20} />,
      title: "Análises Ilimitadas",
      description: "Sem limites diários de jogos ou predições"
    },
  ] : [
    {
      icon: <CrownIcon size={20} />,
      title: "Tudo do Premium",
      description: "Todos os recursos Premium incluídos"
    },
    {
      icon: <MicIcon size={20} />,
      title: "Briefings em Áudio",
      description: "Análises diárias de 5-10min por especialistas"
    },
    {
      icon: <ZapIcon size={20} />,
      title: "Alertas de Voz",
      description: "Notificações urgentes em áudio premium"
    },
    {
      icon: <ChartBarsIcon size={20} />,
      title: "API Exclusiva",
      description: "Integre com suas próprias ferramentas"
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Verificando sua assinatura...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <Header />

      <div className="w-full max-w-full overflow-x-hidden px-4 py-12">
        {/* Success Hero */}
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent mb-4 animate-bounce-slow">
            <CheckCircleIcon size={48} className="text-white" />
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Bem-vindo ao {isElite ? 'Elite' : 'Premium'}!
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Sua assinatura foi ativada com sucesso. Você agora tem acesso total a todos os recursos exclusivos.
            </p>
          </div>

          {/* Plan Badge */}
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-accent/10 to-primary/10 border border-accent/30 rounded-full px-6 py-3">
            {isElite ? <CrownIcon size={20} className="text-accent" /> : <SparkleIcon size={20} className="text-primary" />}
            <span className="font-semibold">
              Plano {isElite ? 'Elite' : 'Premium'} Ativo
            </span>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 gap-4 pt-8">
            {features.map((feature, idx) => (
              <Card key={idx} className="p-6 text-left border-border hover:border-primary/50 transition-all">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg text-primary">
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Next Steps */}
          <Card className="p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/30">
            <h2 className="text-2xl font-bold mb-6">Próximos Passos</h2>
            
            <div className="grid md:grid-cols-3 gap-4">
              <Button
                onClick={() => navigate('/')}
                variant="default"
                size="lg"
                className="w-full"
              >
                <TrendUpIcon size={16} className="mr-2" />
                Ver Palpites
              </Button>

              <Button
                onClick={() => navigate('/dashboard')}
                variant="outline"
                size="lg"
                className="w-full"
              >
                <ChartBarsIcon size={16} className="mr-2" />
                Meu Dashboard
              </Button>

              {isElite && (
                <Button
                  onClick={() => navigate('/audio')}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  <MicIcon size={16} className="mr-2" />
                  Briefings Áudio
                </Button>
              )}
            </div>
          </Card>

          {/* Special Offer for Premium to upgrade to Elite */}
          {isPremium && (
            <Card className="p-6 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/50">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <CrownIcon size={32} className="text-accent" />
                  <div className="text-left">
                    <h3 className="font-bold text-lg">Upgrade para Elite</h3>
                    <p className="text-sm text-muted-foreground">
                      Adicione briefings em áudio e suporte prioritário 24/7
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => navigate('/plans')}
                  className="bg-gradient-to-r from-accent to-primary hover:from-accent/90 hover:to-primary/90"
                >
                  Ver Upgrade
                  <ArrowRightIcon size={16} className="ml-2" />
                </Button>
              </div>
            </Card>
          )}

          {/* Support */}
          <div className="pt-8 text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Precisa de ajuda? Nossa equipe está pronta para te atender.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <a href="/insights/help-center">Central de Ajuda</a>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <a href="mailto:suporte@tipstermax.com?subject=Suporte%20TipsterMax">
                  Falar com Suporte
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Success;