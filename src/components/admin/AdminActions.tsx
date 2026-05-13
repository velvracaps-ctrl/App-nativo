import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ZapIcon, TrendUpIcon, DownloadIcon, RefreshIcon, KeyIcon } from "@/components/icons";
import { Link } from "react-router-dom";

interface AdminActionsProps {
  runningOrchestrator: boolean;
  fetchingMatches: boolean;
  generatingPredictions: boolean;
  metricsLoading: boolean;
  onRunOrchestrator: () => void;
  onFetchMatches: () => void;
  onGeneratePredictions: () => void;
  onExportReport: () => void;
  onRefresh: () => void;
}

export const AdminActions = ({
  runningOrchestrator,
  fetchingMatches,
  generatingPredictions,
  metricsLoading,
  onRunOrchestrator,
  onFetchMatches,
  onGeneratePredictions,
  onExportReport,
  onRefresh,
}: AdminActionsProps) => {
  return (
    <Card className="p-6 mb-8 border-accent/30 bg-accent/5">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <ZapIcon size={20} className="text-accent" />
        Ações Administrativas
      </h2>
      <div className="flex gap-4 flex-wrap">
        <Button
          variant="neon"
          onClick={onRunOrchestrator}
          disabled={runningOrchestrator}
          className="font-bold"
        >
          <ZapIcon size={16} className="mr-2" />
          {runningOrchestrator ? 'Executando Sistema...' : '🚀 Executar Sistema Completo'}
        </Button>
        <Button variant="outline" onClick={onFetchMatches} disabled={fetchingMatches}>
          <TrendUpIcon size={16} className="mr-2" />
          {fetchingMatches ? 'Buscando...' : 'Apenas Buscar Partidas'}
        </Button>
        <Button variant="outline" onClick={onGeneratePredictions} disabled={generatingPredictions}>
          <ZapIcon size={16} className="mr-2" />
          {generatingPredictions ? 'Gerando...' : 'Apenas Gerar Predições'}
        </Button>
        <Button variant="outline" onClick={onExportReport}>
          <DownloadIcon size={16} className="mr-2" />
          Exportar Relatório Completo
        </Button>
        <Button variant="outline" onClick={onRefresh} disabled={metricsLoading}>
          <RefreshIcon size={16} className={`mr-2 ${metricsLoading ? 'animate-spin' : ''}`} />
          Atualizar Dados
        </Button>
        <Link to="/partnership-keys">
          <Button variant="outline">
            <KeyIcon size={16} className="mr-2" />
            Chaves de Parceria
          </Button>
        </Link>
      </div>
    </Card>
  );
};
