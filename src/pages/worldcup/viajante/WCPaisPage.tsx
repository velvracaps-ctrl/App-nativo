import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupCountrySelector } from "@/components/worldcup";

const WCPaisPage = () => (
  <WorldCupPageShell title="País & Configuração" backTo="/copa-2026/viajante">
    <WorldCupCountrySelector />
  </WorldCupPageShell>
);

export default WCPaisPage;
