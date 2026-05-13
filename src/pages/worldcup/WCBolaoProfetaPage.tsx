import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupProphetRanking } from "@/components/worldcup";

const WCBolaoProfetaPage = () => (
  <WorldCupPageShell title="Ranking de Profeta" backTo="/copa-2026/bolao">
    <WorldCupProphetRanking />
  </WorldCupPageShell>
);

export default WCBolaoProfetaPage;
