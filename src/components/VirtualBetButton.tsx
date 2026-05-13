import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVirtualWallet } from "@/hooks/useVirtualWallet";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { TargetIcon, WalletValueIcon, TrendUpIcon, LoaderIcon } from "@/components/icons";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface VirtualBetButtonProps {
  matchId: string;
  predictionId?: string;
  marketName: string;
  marketType: string;
  probability: number;
  odds?: number;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline" | "neon";
  className?: string;
}

export const VirtualBetButton = ({
  matchId,
  predictionId,
  marketName,
  marketType,
  probability,
  odds = 1.5,
  size = "default",
  variant = "outline",
  className
}: VirtualBetButtonProps) => {
  const { user } = useAuth();
  const { wallet, placeBet } = useVirtualWallet();
  const [open, setOpen] = useState(false);
  const [betAmount, setBetAmount] = useState("");
  const [placing, setPlacing] = useState(false);

  const probPercent = Math.round(probability * 100);
  const calculatedOdds = odds || (100 / probPercent).toFixed(2);
  const potentialReturn = betAmount ? (parseFloat(betAmount) * parseFloat(calculatedOdds.toString())).toFixed(2) : "0.00";

  const handlePlaceBet = async () => {
    if (!user) {
      toast.error("Faça login para usar o simulador");
      return;
    }

    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Valor inválido");
      return;
    }

    if (!wallet || amount > wallet.balance) {
      toast.error("Saldo insuficiente");
      return;
    }

    setPlacing(true);
    try {
      await placeBet(
        matchId,
        predictionId || null,
        marketName,
        marketType,
        amount,
        parseFloat(calculatedOdds.toString())
      );
      
      toast.success(`Simulação registrada! Retorno potencial: $${potentialReturn}`);
      setOpen(false);
      setBetAmount("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro na simulação");
    } finally {
      setPlacing(false);
    }
  };

  const quickAmounts = [10, 25, 50, 100];

  if (!user) {
    return (
      <Link to="/auth">
        <Button size={size} variant="outline" className={className}>
          <TargetIcon className="h-4 w-4 mr-2" size={16} />
          Login para Simular
        </Button>
      </Link>
    );
  }

  return (
    <>
      <Button
        size={size}
        variant={variant}
        onClick={() => setOpen(true)}
        className={cn("gap-2", className)}
      >
        <TargetIcon className="h-4 w-4" size={16} />
        Simular
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TargetIcon className="h-5 w-5 text-primary" size={20} />
              Simulação de Análise
            </DialogTitle>
            <DialogDescription>
              Teste sua estratégia sem risco! Valide suas decisões com dados.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Saldo Atual */}
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <WalletValueIcon className="h-4 w-4 text-primary" size={16} />
                <span className="text-sm font-medium">Saldo Virtual</span>
              </div>
              <span className="text-lg font-bold text-primary">
                ${wallet?.balance.toFixed(2) || "0.00"}
              </span>
            </div>

            {/* Detalhes da Análise */}
            <div className="space-y-2 p-3 border border-border rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Mercado</span>
                <span className="font-medium">{marketName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Probabilidade</span>
                <span className="font-bold text-primary">{probPercent}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Odds</span>
                <span className="font-bold text-accent">{calculatedOdds}</span>
              </div>
            </div>

            {/* Valor da Simulação */}
            <div className="space-y-2">
              <Label htmlFor="bet-amount">Valor da Simulação ($)</Label>
              <Input
                id="bet-amount"
                type="number"
                placeholder="0.00"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                min="0"
                step="0.01"
              />
              <div className="flex gap-2 flex-wrap">
                {quickAmounts.map((amount) => (
                  <Button
                    key={amount}
                    size="sm"
                    variant="outline"
                    onClick={() => setBetAmount(amount.toString())}
                    disabled={!wallet || amount > wallet.balance}
                  >
                    ${amount}
                  </Button>
                ))}
              </div>
            </div>

            {/* Retorno Potencial */}
            {betAmount && parseFloat(betAmount) > 0 && (
              <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/30 rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendUpIcon className="h-4 w-4 text-primary" size={16} />
                  <span className="text-sm font-medium">Retorno Potencial</span>
                </div>
                <span className="text-xl font-bold text-primary">
                  ${potentialReturn}
                </span>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                className="flex-1"
                disabled={placing}
              >
                Cancelar
              </Button>
              <Button
                variant="neon"
                onClick={handlePlaceBet}
                className="flex-1"
                disabled={!betAmount || parseFloat(betAmount) <= 0 || placing}
              >
                {placing ? (
                  <>
                    <LoaderIcon className="h-4 w-4 mr-2" size={16} />
                    Processando...
                  </>
                ) : (
                  <>
                    <TargetIcon className="h-4 w-4 mr-2" size={16} />
                    Confirmar Simulação
                  </>
                )}
              </Button>
            </div>

            {/* Link para Simulador */}
            <div className="text-center pt-2 border-t border-border">
              <Link to="/simulator">
                <Button variant="link" size="sm" className="text-xs">
                  Ver histórico completo no Modo Treino →
                </Button>
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
