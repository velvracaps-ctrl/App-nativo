import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useWorldCupUserPredictions } from "@/hooks/useWorldCup";
import {
  WCProphetIcon,
  WCTargetIcon,
  WCFlameIcon,
  WCCrownIcon,
  WCSparklesIcon,
  WCZapIcon,
} from "@/components/icons";

interface ProphetLevel {
  name: string;
  icon: React.ReactNode;
  minAccuracy: number;
  color: string;
  bgColor: string;
  description: string;
}

const PROPHET_LEVELS: ProphetLevel[] = [
  { name: "Novato", icon: <WCProphetIcon className="h-5 w-5" />, minAccuracy: 0, color: "text-muted-foreground", bgColor: "bg-muted/10", description: "Começando a jornada" },
  { name: "Aprendiz", icon: <WCTargetIcon className="h-5 w-5" />, minAccuracy: 35, color: "text-blue-400", bgColor: "bg-blue-500/10", description: "Mostrando potencial" },
  { name: "Oráculo", icon: <WCProphetIcon className="h-5 w-5" />, minAccuracy: 50, color: "text-purple-400", bgColor: "bg-purple-500/10", description: "Visão aguçada" },
  { name: "Profeta", icon: <WCSparklesIcon className="h-5 w-5" />, minAccuracy: 65, color: "text-amber-400", bgColor: "bg-amber-500/10", description: "Previsões certeiras" },
  { name: "Lenda", icon: <WCCrownIcon className="h-5 w-5" />, minAccuracy: 80, color: "text-red-400", bgColor: "bg-gradient-to-r from-amber-500/20 to-red-500/20", description: "Mestre absoluto" },
];

const WorldCupProphetRanking = () => {
  const { user } = useAuth();
  const { data: predictions } = useWorldCupUserPredictions();

  if (!user) {
    return (
      <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
        <CardContent className="p-6 text-center">
          <WCProphetIcon className="h-12 w-12 mx-auto mb-4 text-amber-500/50" />
          <p className="text-muted-foreground">
            Faça login para ver seu ranking de Profeta
          </p>
        </CardContent>
      </Card>
    );
  }

  const totalPredictions = predictions?.length || 0;
  const correctPredictions = predictions?.filter(p => p.is_correct === true).length || 0;
  const accuracy = totalPredictions > 0 ? Math.round((correctPredictions / totalPredictions) * 100) : 0;

  const currentLevel = [...PROPHET_LEVELS].reverse().find(l => accuracy >= l.minAccuracy) || PROPHET_LEVELS[0];
  const nextLevel = PROPHET_LEVELS.find(l => l.minAccuracy > accuracy);
  const progressToNext = nextLevel
    ? ((accuracy - currentLevel.minAccuracy) / (nextLevel.minAccuracy - currentLevel.minAccuracy)) * 100
    : 100;

  if (totalPredictions === 0) {
    return (
      <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2">
            <WCProphetIcon className="h-5 w-5 text-amber-400" />
            Profeta da Copa
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/10 flex items-center justify-center">
              <WCProphetIcon className="h-7 w-7 text-amber-400/50" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Faça seu primeiro palpite</p>
              <p className="text-xs text-muted-foreground mt-1">
                Acerte palpites para subir de nível: de Novato a Lenda.
              </p>
            </div>
            {/* Level Path */}
            <div className="flex justify-between items-center pt-3 px-2">
              {PROPHET_LEVELS.map((level) => (
                <div key={level.name} className="flex flex-col items-center text-muted-foreground/30">
                  <div className={`p-1.5 rounded-full bg-muted/10`}>{level.icon}</div>
                  <span className="text-[9px] mt-1">{level.name}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <WCProphetIcon className="h-5 w-5 text-amber-400" />
          Profeta da Copa
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Level */}
        <div className={`p-4 rounded-xl ${currentLevel.bgColor} border border-border/10`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${currentLevel.bgColor} ${currentLevel.color}`}>
              {currentLevel.icon}
            </div>
            <div className="flex-1">
              <span className={`font-bold text-lg ${currentLevel.color}`}>{currentLevel.name}</span>
              <p className="text-xs text-muted-foreground">{currentLevel.description}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{accuracy}%</p>
              <p className="text-xs text-muted-foreground">precisão</p>
            </div>
          </div>
          {nextLevel && (
            <div className="mt-4 space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Próximo: {nextLevel.name}</span>
                <span>{nextLevel.minAccuracy}% necessário</span>
              </div>
              <Progress value={progressToNext} className="h-2" />
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-3 rounded-lg bg-card/50 text-center">
            <WCTargetIcon className="h-4 w-4 text-green-400 mx-auto mb-1" />
            <p className="text-lg font-bold">{correctPredictions}/{totalPredictions}</p>
            <p className="text-[10px] text-muted-foreground">Acertos</p>
          </div>
          <div className="p-3 rounded-lg bg-card/50 text-center">
            <WCFlameIcon className="h-4 w-4 text-orange-400 mx-auto mb-1" />
            <p className="text-lg font-bold">{accuracy}%</p>
            <p className="text-[10px] text-muted-foreground">Taxa</p>
          </div>
          <div className="p-3 rounded-lg bg-card/50 text-center">
            <WCZapIcon className="h-4 w-4 text-amber-400 mx-auto mb-1" />
            <p className="text-lg font-bold">{totalPredictions}</p>
            <p className="text-[10px] text-muted-foreground">Palpites</p>
          </div>
        </div>

        {/* Level Path */}
        <div className="flex justify-between items-center pt-2">
          {PROPHET_LEVELS.map((level) => (
            <div
              key={level.name}
              className={`flex flex-col items-center ${
                accuracy >= level.minAccuracy ? level.color : "text-muted-foreground/30"
              }`}
            >
              <div className={`p-1.5 rounded-full ${accuracy >= level.minAccuracy ? level.bgColor : "bg-muted/10"}`}>
                {level.icon}
              </div>
              <span className="text-[9px] mt-1">{level.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default WorldCupProphetRanking;
