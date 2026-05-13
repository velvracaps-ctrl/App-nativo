import { useMemo, useState } from "react";
import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupMatchTabs, WorldCupPredictionModal } from "@/components/worldcup";
import { useWorldCupMatches, useWorldCupUserPredictions } from "@/hooks/useWorldCup";

const WCJogosPage = () => {
  const { data: matches } = useWorldCupMatches("groups");
  const { data: userPredictions } = useWorldCupUserPredictions();
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const userPredictionIds = useMemo(
    () => new Set(userPredictions?.map((p) => p.match_id) || []),
    [userPredictions],
  );

  const handlePredict = (matchId: string) => {
    const m = matches?.find((x) => x.id === matchId);
    if (!m) return;
    setSelectedMatch({
      id: m.id,
      homeTeam: { name: m.home_team?.name || "TBD", flag: m.home_team?.flag_emoji || "🏳️", code: m.home_team?.code || "TBD" },
      awayTeam: { name: m.away_team?.name || "TBD", flag: m.away_team?.flag_emoji || "🏳️", code: m.away_team?.code || "TBD" },
      date: new Date(m.match_date).toISOString().split("T")[0],
      time: new Date(m.match_date).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      venue: m.venue || "",
      stage: m.stage,
      group: m.group_letter || undefined,
      status: m.status === "finished" ? "finished" : m.status === "live" ? "live" : "upcoming",
      homeScore: m.home_score ?? undefined,
      awayScore: m.away_score ?? undefined,
      hasPrediction: userPredictionIds.has(m.id),
    });
    setOpen(true);
  };

  return (
    <WorldCupPageShell title="Jogos & Análises" subtitle="Todos os jogos da Copa">
      <WorldCupMatchTabs onPredict={handlePredict} userPredictions={userPredictionIds} />
      <WorldCupPredictionModal match={selectedMatch} open={open} onOpenChange={setOpen} />
    </WorldCupPageShell>
  );
};

export default WCJogosPage;
