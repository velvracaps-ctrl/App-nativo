import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupFindMyTribe } from "@/components/worldcup";

const WCTriboPage = () => (
  <WorldCupPageShell title="Encontre sua Tribo" backTo="/copa-2026/viajante">
    <WorldCupFindMyTribe />
  </WorldCupPageShell>
);

export default WCTriboPage;
