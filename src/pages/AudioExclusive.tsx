import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PremiumFeatureGate } from "@/components/PremiumFeatureGate";
import { PlayIcon, PauseIcon, DownloadIcon, ClockIcon, MicIcon, LockIcon } from "@/components/icons";
import { useState } from "react";
import { useSubscription } from "@/hooks/useSubscription";
import { Link } from "react-router-dom";

const AudioExclusive = () => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const { subscriptionStatus } = useSubscription();
  const hasEliteAccess = subscriptionStatus.productId === "prod_UUxfph6eFR9nBk";

  const briefings = [
    {
      id: "1",
      title: "Briefing Diário - Premier League",
      date: "Hoje, 08:00",
      duration: "8:32",
      description:
        "Análise completa dos 6 jogos de hoje com foco em Over 2.5 gols e escanteios. Destaque para Manchester City x Liverpool.",
    },
    {
      id: "2",
      title: "Briefing Diário - Champions League",
      date: "Ontem, 18:00",
      duration: "12:15",
      description:
        "Preview das oitavas de final com estatísticas detalhadas e mercados de maior probabilidade. PSG x Real Madrid em destaque.",
    },
    {
      id: "3",
      title: "Análise Brasileirão",
      date: "23/01, 10:00",
      duration: "6:45",
      description:
        "Rodada 38 com foco em rebaixamento e G4. Análise de Flamengo x Palmeiras e outros 4 jogos decisivos.",
    },
  ];

  const urgentAlerts = [
    {
      id: "1",
      title: "Alerta: Odds deslocadas 15% em Flamengo vs Palmeiras",
      time: "Há 5 minutos",
      market: "Over 2.5 Gols",
      confidence: 82,
    },
    {
      id: "2",
      title: "Lesão confirmada: Mbappé fora do próximo jogo",
      time: "Há 23 minutos",
      market: "PSG Vence",
      confidence: 68,
    },
    {
      id: "3",
      title: "Clima favorável para jogo aberto em Manchester",
      time: "Há 1 hora",
      market: "Ambos Marcam",
      confidence: 75,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <PremiumFeatureGate
        feature="Briefings em Áudio"
        description="Acesso exclusivo para membros Elite. Receba análises detalhadas em áudio todos os dias."
        requiredTier="elite"
        benefits={[
          "Briefings diários de 5-10 minutos",
          "Alertas de voz premium urgentes",
          "Análise profunda dos principais jogos",
          "Download para ouvir offline",
          "Suporte prioritário 24/7",
          "API para integração própria",
        ]}
      >
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-xl border border-primary/30 bg-gradient-to-br from-secondary/20 via-background to-background p-8 mb-8 shadow-[0_0_40px_hsl(var(--electric-orange)/0.3)]">
          <div className="relative z-10 max-w-3xl">
            <Badge className="bg-accent text-accent-foreground glow-orange mb-4">
              <LockIcon className="h-3 w-3 mr-1" size={12} />
              Exclusivo Elite
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Áudio Exclusivo
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              Briefings diários em áudio e alertas de voz urgentes. Conteúdo
              premium analisado por especialistas e IA avançada.
            </p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <MicIcon className="h-4 w-4 text-primary" size={16} />
                <span className="text-foreground/80">
                  3 novos briefings hoje
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-accent" size={16} />
                <span className="text-foreground/80">5 alertas urgentes</span>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Briefings */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <MicIcon className="h-6 w-6 text-primary" size={24} />
              Briefings Diários
            </h2>
            <Button variant="outline" size="sm" asChild>
              <a href="/insights/audio-archive">Ver Todos</a>
            </Button>
          </div>

          <div className="grid gap-4">
            {briefings.map((briefing) => (
              <Card
                key={briefing.id}
                className={`p-6 border-border transition-all duration-300 ${
                  hasEliteAccess
                    ? "hover:border-primary/50 hover:shadow-[0_0_20px_hsl(var(--neon-green)/0.2)]"
                    : "opacity-60"
                }`}
              >
                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                  {/* Play Button */}
                  <Button
                    variant="neon"
                    size="icon"
                    className="h-14 w-14 rounded-full flex-shrink-0"
                    onClick={() =>
                      hasEliteAccess &&
                      setPlayingId(
                        playingId === briefing.id ? null : briefing.id
                      )
                    }
                    disabled={!hasEliteAccess}
                  >
                    {hasEliteAccess ? (
                      playingId === briefing.id ? (
                        <PauseIcon className="h-6 w-6" size={24} />
                      ) : (
                        <PlayIcon className="h-6 w-6 ml-1" size={24} />
                      )
                    ) : (
                      <LockIcon className="h-6 w-6" size={24} />
                    )}
                  </Button>

                  {/* Content */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-lg mb-1">
                          {briefing.title}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{briefing.date}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <ClockIcon className="h-3 w-3" size={12} />
                            {briefing.duration}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={!hasEliteAccess}
                      >
                        <DownloadIcon className="h-4 w-4" size={16} />
                      </Button>
                    </div>
                    <p className="text-sm text-foreground/80">
                      {briefing.description}
                    </p>

                    {/* Fake Progress Bar (when playing) */}
                    {playingId === briefing.id && (
                      <div className="w-full h-1 bg-muted rounded-full overflow-hidden mt-3">
                        <div className="h-full w-1/3 bg-primary rounded-full animate-pulse" />
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Urgent Voice Alerts */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <MicIcon className="h-6 w-6 text-accent animate-pulse" size={24} />
              Alertas de Voz Urgentes
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {urgentAlerts.map((alert) => (
              <Card
                key={alert.id}
                className="p-5 border-accent/30 bg-accent/5 hover:border-accent/60 transition-all duration-300 hover:shadow-[0_0_20px_hsl(var(--electric-orange)/0.3)]"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <Badge className="bg-accent text-accent-foreground mb-2 animate-pulse-glow">
                        URGENTE
                      </Badge>
                      <h3 className="font-bold mb-1">{alert.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {alert.time}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="flex-shrink-0"
                    >
                      <PlayIcon className="h-4 w-4 text-accent" size={16} />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground/80">
                      {alert.market}
                    </span>
                    <Badge className="bg-primary/20 text-primary border-primary/50">
                      {alert.confidence}% confiança
                    </Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA for non-Elite */}
        {!hasEliteAccess && (
          <Card className="mt-12 p-8 text-center gradient-glow">
            <LockIcon className="h-12 w-12 mx-auto mb-4 text-foreground" size={48} />
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              Conteúdo Exclusivo Elite
            </h3>
            <p className="text-foreground/90 mb-6 max-w-2xl mx-auto">
              Essa área é exclusiva para assinantes Elite. Faça upgrade agora e
              tenha acesso a briefings diários, alertas de voz e muito mais.
            </p>
            <Link to="/plans">
              <Button variant="secondary" size="lg" className="glow-purple">
                Fazer Upgrade para Elite
              </Button>
            </Link>
          </Card>
        )}
      </div>
      </PremiumFeatureGate>
    </div>
  );
};

export default AudioExclusive;