import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupSOS } from "@/components/worldcup";

const WCSosPage = () => (
  <WorldCupPageShell title="SOS Emergência" backTo="/copa-2026/viajante">
    <WorldCupSOS />
  </WorldCupPageShell>
);

export default WCSosPage;
