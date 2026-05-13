import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupOfflineMode } from "@/components/worldcup";

const WCOfflinePage = () => (
  <WorldCupPageShell title="Modo Offline" backTo="/copa-2026/viajante">
    <WorldCupOfflineMode />
  </WorldCupPageShell>
);

export default WCOfflinePage;
