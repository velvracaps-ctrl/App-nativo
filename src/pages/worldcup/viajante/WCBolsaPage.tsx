import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupClearBagChecker } from "@/components/worldcup";

const WCBolsaPage = () => (
  <WorldCupPageShell title="Verificador de Bolsa" backTo="/copa-2026/viajante">
    <WorldCupClearBagChecker />
  </WorldCupPageShell>
);

export default WCBolsaPage;
