import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartBarsIcon } from "@/components/icons";
import { UpgradeButton } from "./UpgradeButton";

interface DailyLimitNoticeProps {
  current: number;
  limit: number;
  type: "matches" | "predictions" | "bets";
}

export const DailyLimitNotice = ({ current, limit, type }: DailyLimitNoticeProps) => {
  const percentage = (current / limit) * 100;
  const remaining = limit - current;
  const isNearLimit = percentage >= 50;
  const isAtLimit = current >= limit;

  const getTypeLabel = () => {
    switch (type) {
      case "matches": return "análises";
      case "predictions": return "predições";
      case "bets": return "simulações";
      default: return "itens";
    }
  };

  // Don't show until user has used at least 50%
  if (!isNearLimit) return null;

  // At limit - neutral, respectful, professional
  if (isAtLimit) {
    return (
      <Card className="p-5 border-border/50 bg-card">
        <div className="text-center space-y-4">
          <div className="inline-flex p-2.5 rounded-full bg-muted">
            <ChartBarsIcon size={20} className="text-muted-foreground" />
          </div>
          
          <div className="space-y-1">
            <h4 className="font-medium">Você chegou ao limite da versão gratuita.</h4>
            <p className="text-sm text-muted-foreground">
              O Premium libera acesso completo às análises.
            </p>
          </div>
          
          <UpgradeButton variant="outline" className="w-full sm:w-auto">
            Ativar Premium
          </UpgradeButton>
        </div>
      </Card>
    );
  }

  // Near limit - gentle, neutral reminder
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50">
      <div className="flex items-center gap-3">
        <ChartBarsIcon size={16} className="text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          <span className="text-foreground font-medium">{remaining}</span> {getTypeLabel()} restantes
        </p>
      </div>
      
      <Badge variant="secondary" className="text-xs">
        {current}/{limit}
      </Badge>
    </div>
  );
};
