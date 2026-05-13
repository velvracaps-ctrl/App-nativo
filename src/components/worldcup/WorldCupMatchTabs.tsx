import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWorldCupMatches, useWorldCupAIPredictions, useAnalyzeWorldCupMatches, WorldCupAIPrediction } from "@/hooks/useWorldCup";
import { WorldCupMatchCard } from "./WorldCupMatchCard";
import { toast } from "sonner";
import { 
  WCCalendarIcon, 
  WorldCupTrophyIcon, 
  WCMeetupsIcon, 
  WCLoaderIcon, 
  WCBrainIcon, 
  WCSparklesIcon, 
  WCRefreshIcon 
} from "@/components/icons/WorldCupIcons";

interface WorldCupMatchTabsProps {
  onPredict?: (matchId: string) => void;
  userPredictions?: Set<string>;
}

type Stage = "groups" | "round16" | "quarter" | "semi" | "final";

const stageConfig: { value: Stage; label: string; icon: React.ReactNode }[] = [
  { value: "groups", label: "Grupos", icon: <WCMeetupsIcon className="h-3.5 w-3.5" size={14} /> },
  { value: "round16", label: "Oitavas", icon: <WorldCupTrophyIcon className="h-3.5 w-3.5" size={14} /> },
  { value: "quarter", label: "Quartas", icon: <WorldCupTrophyIcon className="h-3.5 w-3.5" size={14} /> },
  { value: "semi", label: "Semis", icon: <WorldCupTrophyIcon className="h-3.5 w-3.5" size={14} /> },
  { value: "final", label: "Final", icon: <WorldCupTrophyIcon className="h-3.5 w-3.5" size={14} /> },
];

export const WorldCupMatchTabs = ({ onPredict, userPredictions = new Set() }: WorldCupMatchTabsProps) => {
  const { data: allMatches, isLoading } = useWorldCupMatches();
  const { data: aiPredictions, isLoading: loadingAI } = useWorldCupAIPredictions();
  const analyzeMatches = useAnalyzeWorldCupMatches();

  // Create a map for quick lookup
  const aiPredictionMap = new Map<string, WorldCupAIPrediction>();
  aiPredictions?.forEach((pred) => {
    aiPredictionMap.set(pred.match_id, pred);
  });

  const getMatchesByStage = (stage: Stage) => {
    if (!allMatches) return [];
    return allMatches.filter((m) => m.stage === stage);
  };

  const getMatchCountByStage = (stage: Stage) => {
    return getMatchesByStage(stage).length;
  };

  const handleAnalyzeMatches = async () => {
    try {
      toast.loading("Gerando análises IA...", { id: "analyze" });
      const result = await analyzeMatches.mutateAsync();
      toast.success(`${result?.analyzed || 0} jogos analisados!`, { id: "analyze" });
    } catch (error) {
      toast.error("Erro ao gerar análises", { id: "analyze" });
    }
  };

  const convertMatch = (match: NonNullable<typeof allMatches>[0]) => ({
    id: match.id,
    homeTeam: {
      name: match.home_team?.name || "TBD",
      flag: match.home_team?.flag_emoji || "🏳️",
      code: match.home_team?.code || "TBD",
    },
    awayTeam: {
      name: match.away_team?.name || "TBD",
      flag: match.away_team?.flag_emoji || "🏳️",
      code: match.away_team?.code || "TBD",
    },
    date: new Date(match.match_date).toISOString().split("T")[0],
    time: new Date(match.match_date).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    venue: match.venue || "",
    stage: match.stage as Stage,
    group: match.group_letter || undefined,
    status: (match.status === "finished" ? "finished" : match.status === "live" ? "live" : "upcoming") as
      | "upcoming"
      | "live"
      | "finished",
    homeScore: match.home_score ?? undefined,
    awayScore: match.away_score ?? undefined,
    hasPrediction: userPredictions.has(match.id),
  });

  // Count matches with AI predictions
  const analyzedCount = allMatches?.filter((m) => aiPredictionMap.has(m.id)).length || 0;
  const pendingCount = (allMatches?.length || 0) - analyzedCount;

  return (
    <div className="space-y-4">
      {/* AI Analysis Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden flex items-center justify-between p-3 pl-[14px] rounded-lg border border-border/40 bg-gradient-to-br from-primary/[0.05] via-background to-background"
      >
        <div className="absolute left-0 top-3 bottom-3 w-[2px] rounded-full bg-primary/60" />
        <div className="flex items-center gap-2">
          <WCBrainIcon className="h-5 w-5 text-primary" size={20} />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/80">Análises IA</p>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
              <span className="flex items-center gap-1 tabular-nums">
                <WCSparklesIcon className="h-3 w-3 text-primary" size={12} />
                {analyzedCount} analisados
              </span>
              {pendingCount > 0 && (
                <span className="text-muted-foreground/80 tabular-nums">{pendingCount} pendentes</span>
              )}
            </div>
          </div>
        </div>
        
        {pendingCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleAnalyzeMatches}
            disabled={analyzeMatches.isPending}
            className="gap-1"
          >
            {analyzeMatches.isPending ? (
              <WCLoaderIcon className="h-4 w-4" size={16} />
            ) : (
              <WCRefreshIcon className="h-4 w-4" size={16} />
            )}
            Analisar
          </Button>
        )}
      </motion.div>

      <Tabs defaultValue="groups" className="w-full">
        <TabsList className="w-full h-auto flex-wrap gap-1 bg-muted/30 p-1 rounded-xl">
          {stageConfig.map((stage) => {
            const count = getMatchCountByStage(stage.value);
            return (
              <TabsTrigger
                key={stage.value}
                value={stage.value}
                className="flex-1 min-w-[60px] gap-1 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg py-2"
              >
                {stage.icon}
                <span className="hidden sm:inline">{stage.label}</span>
                <span className="sm:hidden">{stage.label.slice(0, 3)}</span>
                {count > 0 && (
                  <Badge variant="secondary" className="h-4 px-1 text-[10px] ml-0.5">
                    {count}
                  </Badge>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {stageConfig.map((stage) => (
          <TabsContent key={stage.value} value={stage.value} className="mt-4">
            {isLoading || loadingAI ? (
              <div className="flex items-center justify-center py-12">
                <WCLoaderIcon className="h-6 w-6 text-primary" size={24} />
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                {getMatchesByStage(stage.value).length > 0 ? (
                  getMatchesByStage(stage.value).map((match, index) => (
                    <motion.div
                      key={match.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <WorldCupMatchCard
                        match={convertMatch(match)}
                        aiPrediction={aiPredictionMap.get(match.id) || null}
                        onPredict={onPredict}
                        showAIAnalysis={true}
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <WCCalendarIcon className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" size={48} />
                    <p className="text-muted-foreground">
                      {stage.value === "groups"
                        ? "Jogos serão definidos em breve"
                        : "Jogos dependem da fase anterior"}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};
