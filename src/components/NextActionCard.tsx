import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendUpIcon } from "@/components/icons";
import { Link } from "react-router-dom";
import { useSubscription } from "@/hooks/useSubscription";

export const NextActionCard = () => {
  const { subscriptionStatus } = useSubscription();
  const isPremium = subscriptionStatus.subscribed && 
    (subscriptionStatus.tier?.name === 'Premium' || subscriptionStatus.tier?.name === 'Elite');

  if (isPremium) return null;

  return (
    <Card className="relative overflow-hidden border-border/40">
      <div className="p-4 blur-[5px] select-none pointer-events-none" aria-hidden="true">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-primary/10">
              <TrendUpIcon size={16} className="text-primary" />
            </div>
            <span className="font-medium text-sm">Análise Detalhada</span>
          </div>
          <span className="text-xs text-muted-foreground">Atualizado</span>
        </div>
        
        <div className="grid grid-cols-3 gap-2">
          <div className="p-2 rounded-md bg-muted/50 text-center">
            <div className="text-lg font-bold tabular-nums">72%</div>
            <div className="text-[10px] text-muted-foreground">Probabilidade</div>
          </div>
          <div className="p-2 rounded-md bg-muted/50 text-center">
            <div className="text-lg font-bold tabular-nums">2.5+</div>
            <div className="text-[10px] text-muted-foreground">Projeção</div>
          </div>
          <div className="p-2 rounded-md bg-muted/50 text-center">
            <div className="text-lg font-bold tabular-nums">Alta</div>
            <div className="text-[10px] text-muted-foreground">Confiança</div>
          </div>
        </div>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/70 backdrop-blur-[1px]">
        <div className="text-center space-y-3 px-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">Inteligência completa</p>
            <p className="text-xs text-muted-foreground">
              Modelos preditivos, contexto e fundamentos
            </p>
          </div>
          <Link to="/plans">
            <Button 
              size="sm" 
              variant="outline"
              className="border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/50"
            >
              Explorar Pro
            </Button>
          </Link>
          <p className="text-[10px] text-muted-foreground">
            7 dias para avaliar
          </p>
        </div>
      </div>
    </Card>
  );
};
