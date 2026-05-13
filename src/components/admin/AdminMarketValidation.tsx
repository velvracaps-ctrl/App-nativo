import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TargetIcon, RefreshIcon, ZapIcon } from "@/components/icons";

interface MarketValidationStats {
  market_name: string;
  total: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  avgBrierScore: number | null;
  avgProbability: number;
}

interface AdminMarketValidationProps {
  loading: boolean;
  revalidating: boolean;
  marketValidation: MarketValidationStats[];
  onRefresh: () => void;
  onRevalidateAll: () => void;
}

export const AdminMarketValidation = ({
  loading,
  revalidating,
  marketValidation,
  onRefresh,
  onRevalidateAll,
}: AdminMarketValidationProps) => {
  return (
    <Card className="p-6 mb-8 border-border">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <TargetIcon size={20} className="text-accent" />
          Validação de Predições por Mercado
        </h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            Mínimo 3 predições
          </Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={onRefresh}
            disabled={loading}
            className="gap-2"
          >
            <RefreshIcon size={16} className={loading ? 'animate-spin' : ''} />
            Recalcular
          </Button>
          <Button
            size="sm"
            variant="default"
            onClick={onRevalidateAll}
            disabled={revalidating}
            className="gap-2"
          >
            <ZapIcon size={16} className={revalidating ? 'animate-pulse' : ''} />
            {revalidating ? 'Revalidando...' : 'Revalidar Tudo'}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12" />)}
        </div>
      ) : marketValidation.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <TargetIcon size={48} className="mx-auto mb-4 opacity-50" />
          <p>Nenhum resultado de validação disponível ainda.</p>
          <p className="text-sm">Aguarde a finalização de partidas para ver os resultados.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mercado</TableHead>
                <TableHead className="text-center">Total</TableHead>
                <TableHead className="text-center">Acertos</TableHead>
                <TableHead className="text-center">Erros</TableHead>
                <TableHead className="text-center">Taxa de Acerto</TableHead>
                <TableHead className="text-center">Brier Score</TableHead>
                <TableHead className="text-center">Prob. Média</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {marketValidation.map((market, index) => (
                <TableRow key={market.market_name}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {index < 3 && (
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-yellow-500/20 text-yellow-500' :
                          index === 1 ? 'bg-gray-400/20 text-gray-400' :
                          'bg-orange-500/20 text-orange-500'
                        }`}>
                          {index + 1}
                        </span>
                      )}
                      {market.market_name}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{market.total}</TableCell>
                  <TableCell className="text-center text-green-500 font-medium">{market.correct}</TableCell>
                  <TableCell className="text-center text-red-500 font-medium">{market.incorrect}</TableCell>
                  <TableCell className="text-center">
                    <Badge className={
                      market.accuracy >= 70 ? 'bg-green-500/20 text-green-500 border-green-500/30' :
                      market.accuracy >= 50 ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' :
                      'bg-red-500/20 text-red-500 border-red-500/30'
                    }>
                      {market.accuracy.toFixed(1)}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center text-muted-foreground">
                    {market.avgBrierScore !== null ? market.avgBrierScore.toFixed(3) : '-'}
                  </TableCell>
                  <TableCell className="text-center text-muted-foreground">
                    {(market.avgProbability * 100).toFixed(1)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Summary Stats */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <div className="text-sm text-muted-foreground">Total Mercados</div>
              <div className="text-2xl font-bold">{marketValidation.length}</div>
            </div>
            <div className="p-4 bg-green-500/10 rounded-lg text-center">
              <div className="text-sm text-muted-foreground">Melhor Mercado</div>
              <div className="text-lg font-bold text-green-500">
                {marketValidation[0]?.market_name || '-'}
              </div>
              <div className="text-sm text-green-500/80">
                {marketValidation[0]?.accuracy.toFixed(1)}%
              </div>
            </div>
            <div className="p-4 bg-primary/10 rounded-lg text-center">
              <div className="text-sm text-muted-foreground">Média Geral</div>
              <div className="text-2xl font-bold text-primary">
                {marketValidation.length > 0 
                  ? (marketValidation.reduce((acc, m) => acc + m.accuracy, 0) / marketValidation.length).toFixed(1)
                  : 0}%
              </div>
            </div>
            <div className="p-4 bg-accent/10 rounded-lg text-center">
              <div className="text-sm text-muted-foreground">Total Validações</div>
              <div className="text-2xl font-bold text-accent">
                {marketValidation.reduce((acc, m) => acc + m.total, 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
