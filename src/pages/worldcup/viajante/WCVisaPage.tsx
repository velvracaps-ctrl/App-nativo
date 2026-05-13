import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupVisaBorder } from "@/components/worldcup";

const WCVisaPage = () => (
  <WorldCupPageShell title="Visto & Fronteira" backTo="/copa-2026/viajante">
    <WorldCupVisaBorder />
  </WorldCupPageShell>
);

export default WCVisaPage;
