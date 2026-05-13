import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupCollectibleCards } from "@/components/worldcup";

const WCBolaoCardsPage = () => (
  <WorldCupPageShell title="Cards Colecionáveis" backTo="/copa-2026/bolao">
    <WorldCupCollectibleCards />
  </WorldCupPageShell>
);

export default WCBolaoCardsPage;
