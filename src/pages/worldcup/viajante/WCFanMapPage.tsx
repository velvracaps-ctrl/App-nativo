import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupFanMap } from "@/components/worldcup";

const WCFanMapPage = () => (
  <WorldCupPageShell title="Mapa de Torcedores" backTo="/copa-2026/viajante">
    <WorldCupFanMap />
  </WorldCupPageShell>
);

export default WCFanMapPage;
