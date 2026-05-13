import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { BrainIcon, ArrowRightIcon, ChartBarsIcon, BellIcon } from "@/components/icons";
import { Link } from "react-router-dom";

// Replaced gamified badges with value-focused Premium CTA
export const BadgeProgressWidget = () => {
  const { user } = useAuth();
  const { subscriptionStatus } = useSubscription();

  const isPremium = subscriptionStatus.subscribed;

  if (!user) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <BrainIcon size={20} className="text-primary" />
          </div>
          <h3 className="font-medium">Acesso completo</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Faça login para acessar análises personalizadas
        </p>
        <Link to="/auth">
          <Button variant="outline" size="sm" className="w-full">
            Entrar
          </Button>
        </Link>
      </Card>
    );
  }

  if (isPremium) {
    return (
      <Card className="p-5 border-primary/30 bg-primary/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-lg bg-primary/20">
            <BrainIcon size={20} className="text-primary" />
          </div>
          <div>
            <h3 className="font-medium">Acesso Premium</h3>
            <p className="text-xs text-muted-foreground">Todas as análises liberadas</p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ChartBarsIcon size={16} className="text-primary" />
            <span>54+ mercados disponíveis</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <BellIcon size={16} className="text-primary" />
            <span>Alertas em tempo real</span>
          </div>
        </div>
      </Card>
    );
  }

  // Free user - guide toward Premium
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <BrainIcon size={20} className="text-primary" />
        </div>
        <h3 className="font-medium">Mais inteligência</h3>
      </div>
      
      <p className="text-sm text-muted-foreground mb-4">
        Acesse todos os mercados e receba alertas personalizados
      </p>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <ChartBarsIcon size={16} className="text-primary" />
          <span>54+ mercados analisados</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <BellIcon size={16} className="text-primary" />
          <span>Alertas em tempo real</span>
        </div>
      </div>

      <Link to="/plans">
        <Button variant="default" size="sm" className="w-full gap-2">
          Explorar Premium
          <ArrowRightIcon size={16} />
        </Button>
      </Link>
    </Card>
  );
};
