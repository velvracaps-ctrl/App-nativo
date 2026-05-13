import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WCCarIcon,
  WCTrainIcon,
  WCBusIcon,
  WCClockIcon,
  WCUsersIcon,
  WCAlertIcon,
  WCThumbsUpIcon,
  WCThumbsDownIcon,
  WCNavigationIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InfoDisclosure } from "@/components/native/InfoDisclosure";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface TransportOption {
  id: string;
  type: "uber" | "metro" | "bus" | "walk";
  name: string;
  icon: React.ReactNode;
  waitTime: number; // minutes
  crowdLevel: "empty" | "moderate" | "crowded" | "packed";
  votes: { up: number; down: number };
  lastReport: string;
  recommendation?: string;
}

const crowdColors = {
  empty: "text-emerald-400 bg-emerald-500/20",
  moderate: "text-yellow-400 bg-yellow-500/20",
  crowded: "text-orange-400 bg-orange-500/20",
  packed: "text-red-400 bg-red-500/20",
};

const crowdLabels = {
  empty: "Vazio",
  moderate: "Moderado",
  crowded: "Lotado",
  packed: "Caótico",
};

export const WorldCupTransportStatus = () => {
  const [stadium] = useState("AT&T Stadium");
  const [hasVoted, setHasVoted] = useState<Record<string, "up" | "down">>({});

  const [transportOptions, setTransportOptions] = useState<TransportOption[]>([
    {
      id: "uber",
      type: "uber",
      name: "Uber/Lyft",
      icon: <WCCarIcon className="h-5 w-5" />,
      waitTime: 45,
      crowdLevel: "packed",
      votes: { up: 23, down: 156 },
      lastReport: "2 min atrás",
      recommendation: "Surge pricing 4.2x. Considere alternativas.",
    },
    {
      id: "metro",
      type: "metro",
      name: "DART Rail",
      icon: <WCTrainIcon className="h-5 w-5" />,
      waitTime: 25,
      crowdLevel: "crowded",
      votes: { up: 89, down: 34 },
      lastReport: "1 min atrás",
    },
    {
      id: "bus",
      type: "bus",
      name: "Ônibus Circular",
      icon: <WCBusIcon className="h-5 w-5" />,
      waitTime: 10,
      crowdLevel: "moderate",
      votes: { up: 67, down: 12 },
      lastReport: "5 min atrás",
      recommendation: "✅ Melhor opção agora! Fan Zone → Hotel",
    },
    {
      id: "walk",
      type: "walk",
      name: "Caminhada",
      icon: <WCNavigationIcon className="h-5 w-5" />,
      waitTime: 0,
      crowdLevel: "empty",
      votes: { up: 145, down: 8 },
      lastReport: "agora",
      recommendation: "15 min até Fan Zone X com ônibus vazios",
    },
  ]);

  const handleVote = (optionId: string, vote: "up" | "down") => {
    if (hasVoted[optionId]) return;
    
    setHasVoted((prev) => ({ ...prev, [optionId]: vote }));
    setTransportOptions((prev) =>
      prev.map((opt) =>
        opt.id === optionId
          ? {
              ...opt,
              votes: {
                ...opt.votes,
                [vote === "up" ? "up" : "down"]: opt.votes[vote] + 1,
              },
            }
          : opt
      )
    );
  };

  const getWaitTimeColor = (minutes: number) => {
    if (minutes <= 10) return "text-emerald-400";
    if (minutes <= 25) return "text-yellow-400";
    if (minutes <= 45) return "text-orange-400";
    return "text-red-400";
  };

  const getReliabilityScore = (votes: { up: number; down: number }) => {
    const total = votes.up + votes.down;
    if (total === 0) return 50;
    return Math.round((votes.up / total) * 100);
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20">
              <WCClockIcon className="h-4 w-4 text-blue-400" />
            </div>
            Status de Saída
          </div>
          <Badge variant="outline" className="text-xs gap-1">
            <WCUsersIcon className="h-3 w-3" />
            247 reportando
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          📍 {stadium} • Tempo real colaborativo
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Alert Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30"
        >
          <div className="flex items-start gap-2">
            <WCAlertIcon className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-400">
                Alta demanda detectada
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Uber com preço dinâmico 4.2x. Metrô operando com atrasos de 15min.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Transport Options */}
        <div className="space-y-3">
          {transportOptions.map((option, index) => {
            const reliability = getReliabilityScore(option.votes);
            const userVote = hasVoted[option.id];

            return (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-3 rounded-lg border transition-all ${
                  option.recommendation?.includes("✅")
                    ? "bg-emerald-500/5 border-emerald-500/30"
                    : "bg-muted/30 border-border/50"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${crowdColors[option.crowdLevel]}`}>
                      {option.icon}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{option.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${crowdColors[option.crowdLevel]}`}
                        >
                          {crowdLabels[option.crowdLevel]}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {option.lastReport}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <WCClockIcon className="h-3 w-3 text-muted-foreground" />
                      <span
                        className={`text-lg font-bold ${getWaitTimeColor(
                          option.waitTime
                        )}`}
                      >
                        {option.waitTime === 0 ? "0" : option.waitTime}
                      </span>
                      <span className="text-xs text-muted-foreground">min</span>
                    </div>
                  </div>
                </div>

                {/* Recommendation */}
                {option.recommendation && (
                  <p className="text-xs text-muted-foreground mt-2 pl-11">
                    {option.recommendation}
                  </p>
                )}

                {/* Reliability & Voting */}
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/30">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">
                      Confiabilidade:
                    </span>
                    <Progress value={reliability} className="w-16 h-1.5" />
                    <span className="text-xs font-medium">{reliability}%</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-7 px-2 gap-1 ${
                        userVote === "up" ? "text-emerald-400" : ""
                      }`}
                      onClick={() => handleVote(option.id, "up")}
                      disabled={!!userVote}
                    >
                      <WCThumbsUpIcon className="h-3 w-3" />
                      <span className="text-xs">{option.votes.up}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-7 px-2 gap-1 ${
                        userVote === "down" ? "text-red-400" : ""
                      }`}
                      onClick={() => handleVote(option.id, "down")}
                      disabled={!!userVote}
                    >
                      <WCThumbsDownIcon className="h-3 w-3" />
                      <span className="text-xs">{option.votes.down}</span>
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Report Button */}
        <InfoDisclosure
          title="Reportar Status do Transporte"
          description="Compartilhe o que você está vivendo agora"
          body={
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                Reportes em tempo real ajudam outros torcedores a planejar deslocamentos com segurança durante a Copa 2026.
              </p>
              <p>
                Em breve você poderá enviar fotos, vídeos e atualizações diretamente do estádio. Por enquanto, acompanhe os reportes da comunidade.
              </p>
            </div>
          }
          ctaLabel="Abrir comunidade"
          ctaHref="/community"
        >
          <Button variant="outline" className="w-full gap-2">
            <WCUsersIcon className="h-4 w-4" />
            Reportar Status Atual
          </Button>
        </InfoDisclosure>

        <p className="text-[10px] text-muted-foreground text-center">
          🔄 Atualizado em tempo real por torcedores no estádio
        </p>
      </CardContent>
    </Card>
  );
};
