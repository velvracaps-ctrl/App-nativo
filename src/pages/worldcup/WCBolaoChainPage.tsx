import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupChainBets } from "@/components/worldcup";

const WCBolaoChainPage = () => (
  <WorldCupPageShell title="Chain Bets" backTo="/copa-2026/bolao">
    <WorldCupChainBets />
  </WorldCupPageShell>
);

export default WCBolaoChainPage;
