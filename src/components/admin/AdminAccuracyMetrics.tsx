import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DownloadIcon, AccuracyTargetIcon } from "@/components/icons";

interface AccuracyItem {
  market: string;
  accuracy: number;
  predictions: number;
}

interface AdminAccuracyMetricsProps {
  loading: boolean;
  accuracyByMarket: AccuracyItem[];
  onExport: () => void;
}

export const AdminAccuracyMetrics = ({
  loading,
  accuracyByMarket,
  onExport,
}: AdminAccuracyMetricsProps) => {
  return (
    <Card className="p-6 mb-8 border-border">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Taxa de Acerto por Mercado</h2>
          <p className="text-xs text-muted-foreground mt-1">
            v2.0 — apenas palpites recomendados, premium e elite (exploratórios excluídos)
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onExport}
          disabled={accuracyByMarket.length === 0}
        >
          <DownloadIcon size={16} className="mr-2" />
          Exportar
        </Button>
      </div>
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12" />)}
        </div>
      ) : accuracyByMarket.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <AccuracyTargetIcon size={48} className="mx-auto mb-4 opacity-50" />
          <p>Nenhuma métrica de acurácia disponível ainda.</p>
          <p className="text-sm">Execute a validação de predições para gerar métricas.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {accuracyByMarket.map((item) => (
            <div key={item.market}>
              <div className="flex justify-between mb-2">
                <div className="flex-1">
                  <span className="font-medium">{item.market}</span>
                  <span className="text-sm text-muted-foreground ml-2">
                    ({item.predictions.toLocaleString()} predições)
                  </span>
                </div>
                <span className="font-bold text-primary">{item.accuracy}%</span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-secondary to-primary rounded-full transition-all"
                  style={{ width: `${item.accuracy}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
