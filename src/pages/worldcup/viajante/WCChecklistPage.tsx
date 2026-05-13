import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupMatchDayChecklist } from "@/components/worldcup";

const WCChecklistPage = () => (
  <WorldCupPageShell title="Checklist do Jogo" backTo="/copa-2026/viajante">
    <WorldCupMatchDayChecklist />
  </WorldCupPageShell>
);

export default WCChecklistPage;
