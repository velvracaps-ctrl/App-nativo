import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupTimezone } from "@/components/worldcup";

const WCTimezonePage = () => (
  <WorldCupPageShell title="Fuso Horário" backTo="/copa-2026/viajante">
    <WorldCupTimezone />
  </WorldCupPageShell>
);

export default WCTimezonePage;
