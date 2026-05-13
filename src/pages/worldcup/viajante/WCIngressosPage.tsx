import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupTicketManager } from "@/components/worldcup";

const WCIngressosPage = () => (
  <WorldCupPageShell title="Meus Ingressos" backTo="/copa-2026/viajante">
    <WorldCupTicketManager />
  </WorldCupPageShell>
);

export default WCIngressosPage;
