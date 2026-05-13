import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Trophy, Plane, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  WorldCupHeader,
  WorldCupStatsCards,
  WorldCupBolaoPreview,
  WorldCupGroupTable,
  WorldCupBracketMini,
  WorldCupLeaderboardPreview,
  WorldCupBadgeGallery,
  WorldCupPredictionModal,
  WorldCupChampionPicker,
  WorldCupMatchTabs,
  WorldCupTouristHub,
  WorldCupInnovativeHub,
} from "@/components/worldcup";
import { useWorldCupMatches, useWorldCupTeamsByGroup, useWorldCupUserPredictions } from "@/hooks/useWorldCup";
import { useAuth } from "@/hooks/useAuth";

const WorldCupPreview = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: matches, isLoading: loadingMatches } = useWorldCupMatches("groups");
  const { data: groupATeams } = useWorldCupTeamsByGroup("A");
  const { data: userPredictions } = useWorldCupUserPredictions();

  // Modal states
  const [selectedMatch, setSelectedMatch] = useState<typeof displayMatches[0] | null>(null);
  const [showPredictionModal, setShowPredictionModal] = useState(false);
  const [showChampionPicker, setShowChampionPicker] = useState(false);
  const [activeTab, setActiveTab] = useState<"copa" | "exclusivo" | "visitante">("copa");

  // Convert user predictions to Set for quick lookup
  const userPredictionIds = useMemo(() => {
    return new Set(userPredictions?.map((p) => p.match_id) || []);
  }, [userPredictions]);

  // Convert DB matches to display format
  const displayMatches = useMemo(() => {
    return matches?.slice(0, 6).map((match) => ({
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
      stage: match.stage as "groups" | "round16" | "quarter" | "semi" | "final",
      group: match.group_letter || undefined,
      status: (match.status === "finished" ? "finished" : match.status === "live" ? "live" : "upcoming") as
        | "upcoming"
        | "live"
        | "finished",
      homeScore: match.home_score ?? undefined,
      awayScore: match.away_score ?? undefined,
      hasPrediction: userPredictionIds.has(match.id),
    })) || [];
  }, [matches, userPredictionIds]);

  // Convert group standings
  const groupStandings = useMemo(() => {
    return groupATeams?.map((team, index) => ({
      position: index + 1,
      team: {
        name: team.name,
        flag: team.flag_emoji,
        code: team.code,
      },
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
    })) || [];
  }, [groupATeams]);

  const handlePredict = (matchId: string) => {
    const match = displayMatches.find((m) => m.id === matchId);
    if (match) {
      setSelectedMatch(match);
      setShowPredictionModal(true);
    }
  };

  const handleSelectChampion = () => {
    setShowChampionPicker(true);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-background w-full max-w-full overflow-x-hidden">
      {/* Header navigation */}
      <motion.div 
        className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/50 safe-area-top"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex items-center gap-3 p-4 max-w-lg mx-auto">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-semibold text-foreground">Copa do Mundo 2026</h1>
            <p className="text-xs text-muted-foreground">
              {user ? "Modo completo" : "Faça login para participar"}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <div className="sticky top-[60px] z-40 bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="max-w-lg mx-auto px-4 py-2">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "copa" | "exclusivo" | "visitante")}>
            <TabsList className="grid w-full grid-cols-3 h-10">
              <TabsTrigger value="copa" className="gap-1.5 text-xs sm:text-sm">
                <Trophy className="h-4 w-4" />
                Copa
              </TabsTrigger>
              <TabsTrigger value="exclusivo" className="gap-1.5 text-xs sm:text-sm">
                <Sparkles className="h-4 w-4" />
                Exclusivo
              </TabsTrigger>
              <TabsTrigger value="visitante" className="gap-1.5 text-xs sm:text-sm">
                <Plane className="h-4 w-4" />
                Visitante
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Content */}
      <motion.div 
        className="max-w-lg mx-auto px-3 sm:px-4 space-y-4 sm:space-y-6 pb-24 w-full overflow-hidden"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {activeTab === "copa" ? (
          <>
            {/* World Cup Header with Countdown */}
            <motion.div variants={itemVariants}>
              <WorldCupHeader />
            </motion.div>

            {/* User Stats Cards */}
            <motion.section variants={itemVariants}>
              <h2 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                Suas Estatísticas
              </h2>
              <WorldCupStatsCards />
            </motion.section>

            {/* Bolão Preview */}
            <motion.section variants={itemVariants}>
              <h2 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                Meu Bolão
              </h2>
              <WorldCupBolaoPreview onSelectChampion={handleSelectChampion} />
            </motion.section>

            {/* Matches with Tabs */}
            <motion.section variants={itemVariants}>
              <h2 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                Jogos
              </h2>
              <WorldCupMatchTabs 
                onPredict={handlePredict} 
                userPredictions={userPredictionIds}
              />
            </motion.section>

            {/* Group Table Example */}
            <motion.section variants={itemVariants}>
              <h2 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                Tabela de Grupos
              </h2>
              <WorldCupGroupTable groupLetter="A" standings={groupStandings} />
            </motion.section>

            {/* Mini Bracket */}
            <motion.section variants={itemVariants}>
              <h2 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                Mata-Mata
              </h2>
              <WorldCupBracketMini />
            </motion.section>

            {/* Leaderboard Preview */}
            <motion.section variants={itemVariants}>
              <h2 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                Ranking
              </h2>
              <WorldCupLeaderboardPreview />
            </motion.section>

            {/* Badge Gallery */}
            <motion.section variants={itemVariants}>
              <h2 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                Badges
              </h2>
              <WorldCupBadgeGallery />
            </motion.section>
          </>
        ) : activeTab === "exclusivo" ? (
          <WorldCupInnovativeHub />
        ) : (
          <WorldCupTouristHub />
        )}

        {/* Footer note */}
        <motion.div 
          className="text-center py-6 text-sm text-muted-foreground"
          variants={itemVariants}
        >
          <p>Copa do Mundo 2026 - EUA, Canadá e México</p>
          <p className="text-xs mt-1">11 de junho a 19 de julho</p>
        </motion.div>
      </motion.div>

      {/* Prediction Modal */}
      <WorldCupPredictionModal
        match={selectedMatch}
        open={showPredictionModal}
        onOpenChange={setShowPredictionModal}
      />

      {/* Champion Picker */}
      <WorldCupChampionPicker
        open={showChampionPicker}
        onOpenChange={setShowChampionPicker}
      />
    </div>
  );
};

export default WorldCupPreview;
