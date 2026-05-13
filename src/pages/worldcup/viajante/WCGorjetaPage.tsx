import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupTippingCalculator } from "@/components/worldcup";

const WCGorjetaPage = () => (
  <WorldCupPageShell title="Calculadora de Gorjeta" backTo="/copa-2026/viajante">
    <WorldCupTippingCalculator />
  </WorldCupPageShell>
);

export default WCGorjetaPage;
