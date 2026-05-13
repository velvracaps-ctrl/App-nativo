import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupAllergyShield } from "@/components/worldcup";

const WCAlergiasPage = () => (
  <WorldCupPageShell title="Alerta de Alergias" backTo="/copa-2026/viajante">
    <WorldCupAllergyShield />
  </WorldCupPageShell>
);

export default WCAlergiasPage;
