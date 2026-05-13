import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupDigitalTicket } from "@/components/worldcup";

const WCBilheteDigitalPage = () => (
  <WorldCupPageShell title="Bilhete Digital" backTo="/copa-2026/viajante">
    <WorldCupDigitalTicket />
  </WorldCupPageShell>
);

export default WCBilheteDigitalPage;
