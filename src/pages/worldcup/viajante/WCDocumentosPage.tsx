import WorldCupPageShell from "@/components/worldcup/WorldCupPageShell";
import { WorldCupDocumentVault } from "@/components/worldcup";

const WCDocumentosPage = () => (
  <WorldCupPageShell title="Cofre de Documentos" backTo="/copa-2026/viajante">
    <WorldCupDocumentVault />
  </WorldCupPageShell>
);

export default WCDocumentosPage;
