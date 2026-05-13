import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupTransportStatus } from "@/components/worldcup";

const WCTransporteStatusPage = () => (
  <WorldCupPageShell title="Status do Transporte" backTo="/copa-2026/viajante">
    <WorldCupTransportStatus />
  </WorldCupPageShell>
);

export default WCTransporteStatusPage;
