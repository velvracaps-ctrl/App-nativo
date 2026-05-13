import { useState } from "react";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useVirtualWallet } from "@/hooks/useVirtualWallet";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  TrendUpIcon, 
  TrendDownIcon, 
  TargetIcon, 
  ChartBarsIcon, 
  RefreshIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  LoginIcon, 
  LoaderIcon, 
  TrophyIcon, 
  RadioIcon,
  WalletValueIcon
} from "@/components/icons";

const Simulator = () => {
  const { user } = useAuth();
  const { wallet, bets, stats, loading, resetWallet } = useVirtualWallet();
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    await resetWallet();
    setResetting(false);
  };

  const formatCurrency = (value: number) => {
    return value.toFixed(2).replace('.', ',');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'won':
        return <CheckCircleIcon className="h-4 w-4 text-primary" />;
      case 'lost':
        return <XCircleIcon className="h-4 w-4 text-destructive" />;
      case 'pending':
        return <ClockIcon className="h-4 w-4 text-secondary" />;
      default:
        return <RadioIcon className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'won':
        return 'Ganhou';
      case 'lost':
        return 'Perdeu';
      case 'pending':
        return 'Pendente';
      default:
        return 'Cancelado';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-12">
          <Card className="p-12 text-center max-w-2xl mx-auto">
            <LoginIcon className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h1 className="text-3xl font-bold mb-4">Faça Login para Acessar o Simulador</h1>
            <p className="text-muted-foreground mb-6">
              O Modo Treino permite testar seus palpites com moedas virtuais antes de apostar dinheiro real.
            </p>
            <Link to="/auth">
              <Button variant="neon" size="lg">
                Fazer Login
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex justify-center items-center h-[60vh]">
          <LoaderIcon className="w-12 h-12 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-background">
      <Header />

      <div className="w-full max-w-full overflow-x-hidden px-4 py-8">
        {/* Hero Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <TrophyIcon className="h-8 w-8 text-accent" />
            <h1 className="text-4xl font-bold">Modo Treino</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Pratique suas estratégias sem arriscar dinheiro real. Aprenda, evolua e domine as apostas esportivas!
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 border-primary/30">
            <div className="flex items-center justify-between mb-2">
              <WalletValueIcon className="h-5 w-5 text-primary" />
              <span className="text-xs text-muted-foreground">SALDO VIRTUAL</span>
            </div>
            <div className="text-3xl font-bold text-primary">
              ${formatCurrency(wallet?.balance || 0)}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <ChartBarsIcon className="h-5 w-5 text-secondary" />
              <span className="text-xs text-muted-foreground">APOSTAS</span>
            </div>
            <div className="text-3xl font-bold">{stats?.total_bets || 0}</div>
            <div className="text-xs text-muted-foreground mt-1">
              {stats?.pending_bets || 0} pendentes
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <TargetIcon className="h-5 w-5 text-accent" />
              <span className="text-xs text-muted-foreground">TAXA DE ACERTO</span>
            </div>
            <div className="text-3xl font-bold text-accent">
              {stats?.win_rate.toFixed(1) || 0}%
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {stats?.won_bets || 0}W / {stats?.lost_bets || 0}L
            </div>
          </Card>

          <Card className={cn(
            "p-6",
            stats && stats.total_profit >= 0 ? "border-primary/30" : "border-destructive/30"
          )}>
            <div className="flex items-center justify-between mb-2">
              {stats && stats.total_profit >= 0 ? (
                <TrendUpIcon className="h-5 w-5 text-primary" />
              ) : (
                <TrendDownIcon className="h-5 w-5 text-destructive" />
              )}
              <span className="text-xs text-muted-foreground">LUCRO/PREJUÍZO</span>
            </div>
            <div className={cn(
              "text-3xl font-bold",
              stats && stats.total_profit >= 0 ? "text-primary" : "text-destructive"
            )}>
              {stats && stats.total_profit >= 0 ? '+' : ''}${formatCurrency(stats?.total_profit || 0)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              ROI: {stats?.roi.toFixed(1) || 0}%
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex gap-4 mb-8">
          <Link to="/" className="flex-1">
            <Button variant="neon" size="lg" className="w-full">
              <TargetIcon className="h-4 w-4 mr-2" />
              Fazer Aposta Virtual
            </Button>
          </Link>
          <Button
            variant="outline"
            size="lg"
            onClick={handleReset}
            disabled={resetting}
          >
            {resetting ? (
              <LoaderIcon className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshIcon className="h-4 w-4 mr-2" />
            )}
            Resetar Banca
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="history" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="history">Histórico</TabsTrigger>
            <TabsTrigger value="stats">Estatísticas</TabsTrigger>
          </TabsList>

          <TabsContent value="history" className="space-y-4">
            <h2 className="text-2xl font-bold">Histórico de Apostas</h2>
            {bets.length === 0 ? (
              <Card className="p-12 text-center">
                <RadioIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-bold mb-2">Nenhuma aposta ainda</h3>
                <p className="text-muted-foreground mb-6">
                  Comece a treinar fazendo suas primeiras apostas virtuais!
                </p>
                <Link to="/">
                  <Button variant="neon">Ver Partidas</Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-3">
                {bets.map((bet) => (
                  <Card key={bet.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusIcon(bet.status)}
                          <span className="font-bold text-lg">{bet.market_name}</span>
                          <Badge variant="outline" className="text-xs">
                            {bet.market_type}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Aposta: ${formatCurrency(parseFloat(bet.bet_amount.toString()))} • Odds: {bet.odds} • Retorno: ${formatCurrency(bet.potential_return)}
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            bet.status === 'won' ? 'default' :
                            bet.status === 'lost' ? 'destructive' :
                            'secondary'
                          }
                        >
                          {getStatusLabel(bet.status)}
                        </Badge>
                        {bet.status !== 'pending' && (
                          <div className={cn(
                            "text-sm font-bold mt-1",
                            bet.profit_loss >= 0 ? "text-primary" : "text-destructive"
                          )}>
                            {bet.profit_loss >= 0 ? '+' : ''}${formatCurrency(bet.profit_loss)}
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="stats" className="space-y-4">
            <h2 className="text-2xl font-bold">Estatísticas Detalhadas</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <ChartBarsIcon className="h-5 w-5 text-primary" />
                  Resumo Geral
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total de Apostas</span>
                    <span className="font-bold">{stats?.total_bets || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vitórias</span>
                    <span className="font-bold text-primary">{stats?.won_bets || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Derrotas</span>
                    <span className="font-bold text-destructive">{stats?.lost_bets || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pendentes</span>
                    <span className="font-bold text-secondary">{stats?.pending_bets || 0}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <TrendUpIcon className="h-5 w-5 text-accent" />
                  Performance
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Taxa de Acerto</span>
                    <span className="font-bold text-accent">{stats?.win_rate.toFixed(1) || 0}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">ROI</span>
                    <span className={cn(
                      "font-bold",
                      stats && stats.roi >= 0 ? "text-primary" : "text-destructive"
                    )}>
                      {stats?.roi.toFixed(1) || 0}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Lucro Total</span>
                    <span className={cn(
                      "font-bold",
                      stats && stats.total_profit >= 0 ? "text-primary" : "text-destructive"
                    )}>
                      {stats && stats.total_profit >= 0 ? '+' : ''}${formatCurrency(stats?.total_profit || 0)}
                    </span>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6 bg-accent/10 border-accent/30">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <TrophyIcon className="h-5 w-5 text-accent" />
                Dicas para Melhorar
              </h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Mantenha uma taxa de acerto acima de 55% para lucro consistente</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Aloque apenas 2-5% do capital por operação (gestão de risco)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Priorize análises com confiança "Alta" e probabilidade acima de 65%</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Evite apostas emocionais - siga sempre a análise de dados</span>
                </li>
              </ul>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Simulator;
