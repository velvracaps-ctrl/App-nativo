import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupPredictionProfile } from "@/components/worldcup";

const WCPerfilPage = () => (
  <WorldCupPageShell title="Perfil de Previsões" subtitle="Seu desempenho na Copa">
    <WorldCupPredictionProfile />
  </WorldCupPageShell>
);

export default WCPerfilPage;
