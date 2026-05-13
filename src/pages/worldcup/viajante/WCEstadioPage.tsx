import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupStadiumTransport } from "@/components/worldcup";

const WCEstadioPage = () => (
  <WorldCupPageShell title="Transporte ao Estádio" backTo="/copa-2026/viajante">
    <WorldCupStadiumTransport />
  </WorldCupPageShell>
);

export default WCEstadioPage;
