import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupBillSplitter } from "@/components/worldcup";

const WCDividirContaPage = () => (
  <WorldCupPageShell title="Dividir a Conta" backTo="/copa-2026/viajante">
    <WorldCupBillSplitter />
  </WorldCupPageShell>
);

export default WCDividirContaPage;
