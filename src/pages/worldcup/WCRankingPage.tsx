import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupLeaderboardPreview } from "@/components/worldcup";

const WCRankingPage = () => (
  <WorldCupPageShell title="Ranking" subtitle="Top tipsters da Copa 2026">
    <WorldCupLeaderboardPreview />
  </WorldCupPageShell>
);

export default WCRankingPage;
