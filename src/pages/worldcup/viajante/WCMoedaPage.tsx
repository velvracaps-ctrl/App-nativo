import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupCurrency } from "@/components/worldcup";

const WCMoedaPage = () => (
  <WorldCupPageShell title="Conversor de Moeda" backTo="/copa-2026/viajante">
    <WorldCupCurrency />
  </WorldCupPageShell>
);

export default WCMoedaPage;
