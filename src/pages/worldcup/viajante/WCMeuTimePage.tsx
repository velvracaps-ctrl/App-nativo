import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupMyTeam } from "@/components/worldcup";

const WCMeuTimePage = () => (
  <WorldCupPageShell title="Meu Time" backTo="/copa-2026/viajante">
    <WorldCupMyTeam />
  </WorldCupPageShell>
);

export default WCMeuTimePage;
