import { motion } from "framer-motion";
import { 
  WCAlertIcon,
  WCDocumentIcon,
  WCPlaneIcon,
  WCChevronRightIcon,
  WCExternalLinkIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const borderAlerts = [
  {
    id: 1,
    type: "warning",
    title: "Cruzando para o México?",
    description: "Brasileiros precisam de visto para entrar no México. Verifique os requisitos antes de viajar.",
    action: "Ver requisitos",
    link: "#",
  },
  {
    id: 2,
    type: "info",
    title: "ESTA para os EUA",
    description: "Lembre-se de renovar seu ESTA se expirar em menos de 72h. Aprovação leva até 24h.",
    action: "Verificar ESTA",
    link: "#",
  },
  {
    id: 3,
    type: "success",
    title: "eTA Canadá ativo",
    description: "Seu eTA canadense está válido até dezembro de 2027. Nenhuma ação necessária.",
    action: null,
    link: null,
  },
];

const countryRequirements = [
  {
    country: "EUA",
    flag: "🇺🇸",
    document: "ESTA ou Visto B1/B2",
    processing: "Até 72h",
    validity: "2 anos",
    notes: "ESTA obrigatório mesmo em trânsito",
  },
  {
    country: "México",
    flag: "🇲🇽",
    document: "Visto Turista",
    processing: "2-4 semanas",
    validity: "10 anos",
    notes: "Entrevista presencial pode ser necessária",
  },
  {
    country: "Canadá",
    flag: "🇨🇦",
    document: "eTA",
    processing: "Minutos a dias",
    validity: "5 anos",
    notes: "Aplicação 100% online",
  },
];

export const WorldCupVisaBorder = () => {
  const getAlertStyle = (type: string) => {
    switch (type) {
      case "warning":
        return "bg-yellow-500/10 border-yellow-500/30 text-yellow-400";
      case "info":
        return "bg-blue-500/10 border-blue-500/30 text-blue-400";
      case "success":
        return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
      default:
        return "bg-muted/30 border-border/50";
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <WCAlertIcon className="h-5 w-5 text-yellow-400" />;
      case "info":
        return <WCPlaneIcon className="h-5 w-5 text-blue-400" />;
      case "success":
        return <WCDocumentIcon className="h-5 w-5 text-emerald-400" />;
      default:
        return <WCAlertIcon className="h-5 w-5" />;
    }
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-500/20">
            <WCDocumentIcon className="h-4 w-4 text-purple-400" />
          </div>
          <h3 className="font-semibold text-base">Visto & Fronteiras</h3>
        </div>

        {/* Alerts */}
        <div className="space-y-2">
          {borderAlerts.map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-3 rounded-xl border ${getAlertStyle(alert.type)}`}
            >
              <div className="flex items-start gap-3">
                {getAlertIcon(alert.type)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground">{alert.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{alert.description}</p>
                  {alert.action && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs mt-2 -ml-2"
                    >
                      {alert.action}
                      <WCChevronRightIcon className="h-3 w-3 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Country Requirements Grid */}
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-3">
            Resumo de Requisitos
          </h4>
          <div className="space-y-2">
            {countryRequirements.map((req, index) => (
              <motion.div
                key={req.country}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{req.flag}</span>
                    <span className="font-medium text-sm">{req.country}</span>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {req.processing}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div>
                    <span className="text-foreground font-medium">{req.document}</span>
                  </div>
                  <div className="text-right">
                    Validade: {req.validity}
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1.5 italic">
                  {req.notes}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <Button variant="outline" className="w-full" size="sm" asChild>
          <a
            href="https://www.gov.br/mre/pt-br/assuntos/portal-consular"
            target="_blank"
            rel="noopener noreferrer"
          >
            <WCExternalLinkIcon className="h-3 w-3 mr-2" />
            Acessar Portal Consular
          </a>
        </Button>
      </CardContent>
    </Card>
  );
};
