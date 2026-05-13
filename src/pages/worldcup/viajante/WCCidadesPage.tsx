import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupCityGuide } from "@/components/worldcup";

const WCCidadesPage = () => (
  <WorldCupPageShell title="Guia das Cidades" backTo="/copa-2026/viajante">
    <WorldCupCityGuide />
  </WorldCupPageShell>
);

export default WCCidadesPage;
