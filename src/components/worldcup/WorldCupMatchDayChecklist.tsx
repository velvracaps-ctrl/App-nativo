import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  WCCheckSquareIcon,
  WCSquareIcon,
  WCAlertIcon,
  WCInfoIcon,
  WCShieldIcon,
  WCCameraIcon,
  WCPackageIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  critical: boolean;
  info?: string;
}

interface StadiumRules {
  name: string;
  clearBagPolicy: boolean;
  maxBagSize: string;
  prohibitedItems: string[];
  allowedItems: string[];
}

const stadiumRules: Record<string, StadiumRules> = {
  sofi: {
    name: "SoFi Stadium",
    clearBagPolicy: true,
    maxBagSize: "12\" x 6\" x 12\"",
    prohibitedItems: [
      "Mochilas opacas",
      "Guarda-chuvas",
      "Câmeras profissionais",
      "Garrafas de água (>500ml)",
      "Cadeiras dobráveis",
      "Drones",
    ],
    allowedItems: [
      "Bolsas transparentes",
      "Carteiras pequenas",
      "Celulares",
      "Carregadores portáteis (<10cm)",
      "Medicamentos necessários",
    ],
  },
  att: {
    name: "AT&T Stadium",
    clearBagPolicy: true,
    maxBagSize: "14\" x 14\" x 6\"",
    prohibitedItems: [
      "Mochilas",
      "Bolsas grandes",
      "Selfie sticks",
      "Tablets >7\"",
      "Comidas externas",
    ],
    allowedItems: [
      "Bolsas claras/transparentes",
      "Clutch bags 4.5\" x 6.5\"",
      "Binóculos",
      "Bandeiras pequenas",
    ],
  },
};

export const WorldCupMatchDayChecklist = () => {
  const [selectedStadium, setSelectedStadium] = useState<"sofi" | "att">("sofi");
  const [showRules, setShowRules] = useState(false);
  
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: "ticket", text: "Ingresso digital baixado (offline)", checked: false, critical: true },
    { id: "id", text: "Documento de identidade/Passaporte", checked: false, critical: true },
    { id: "bag", text: "Bolsa transparente (Clear Bag)", checked: false, critical: true, info: "Obrigatória neste estádio" },
    { id: "phone", text: "Celular carregado (100%)", checked: false, critical: true },
    { id: "charger", text: "Carregador portátil (<10cm)", checked: false, critical: false },
    { id: "water", text: "Garrafa vazia (para encher dentro)", checked: false, critical: false },
    { id: "sunscreen", text: "Protetor solar (jogo diurno)", checked: false, critical: false },
    { id: "cash", text: "Dinheiro/Cartão de crédito", checked: false, critical: true },
    { id: "transport", text: "Plano de transporte pós-jogo", checked: false, critical: false },
    { id: "hotel", text: "Endereço do hotel anotado", checked: false, critical: false },
  ]);

  const rules = stadiumRules[selectedStadium];
  const completedCount = checklist.filter((item) => item.checked).length;
  const criticalIncomplete = checklist.filter(
    (item) => item.critical && !item.checked
  ).length;

  const toggleItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
              <WCCheckSquareIcon className="h-4 w-4 text-emerald-400" />
            </div>
            Checklist Match-Day
          </div>
          <Badge
            variant={criticalIncomplete > 0 ? "destructive" : "default"}
            className="text-xs"
          >
            {completedCount}/{checklist.length}
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          📍 {rules.name} • Regras específicas do estádio
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Stadium Selector */}
        <div className="flex gap-2">
          <Button
            variant={selectedStadium === "sofi" ? "default" : "outline"}
            size="sm"
            className="flex-1"
            onClick={() => setSelectedStadium("sofi")}
          >
            SoFi Stadium
          </Button>
          <Button
            variant={selectedStadium === "att" ? "default" : "outline"}
            size="sm"
            className="flex-1"
            onClick={() => setSelectedStadium("att")}
          >
            AT&T Stadium
          </Button>
        </div>

        {/* Critical Alert */}
        {criticalIncomplete > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-lg bg-red-500/10 border border-red-500/30"
          >
            <div className="flex items-center gap-2">
              <WCAlertIcon className="h-4 w-4 text-red-400" />
              <span className="text-sm font-medium text-red-400">
                {criticalIncomplete} item(s) crítico(s) pendente(s)!
              </span>
            </div>
          </motion.div>
        )}

        {/* Clear Bag Policy Alert */}
        {rules.clearBagPolicy && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <div className="flex items-start gap-2">
              <WCPackageIcon className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-400">
                  Clear Bag Policy Obrigatória
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Tamanho máximo: {rules.maxBagSize}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Checklist Items */}
        <div className="space-y-2">
          {checklist.map((item) => (
            <motion.div
              key={item.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleItem(item.id)}
              className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                item.checked
                  ? "bg-emerald-500/10 border border-emerald-500/30"
                  : item.critical
                  ? "bg-muted/50 border border-red-500/20"
                  : "bg-muted/30 border border-border/50"
              }`}
            >
              {item.checked ? (
                <WCCheckSquareIcon className="h-5 w-5 text-emerald-400 shrink-0" />
              ) : (
                <WCSquareIcon className="h-5 w-5 text-muted-foreground shrink-0" />
              )}
              <div className="flex-1">
                <span
                  className={`text-sm ${
                    item.checked ? "line-through text-muted-foreground" : ""
                  }`}
                >
                  {item.text}
                </span>
                {item.info && !item.checked && (
                  <p className="text-[10px] text-amber-400 mt-0.5">
                    ⚠️ {item.info}
                  </p>
                )}
              </div>
              {item.critical && !item.checked && (
                <Badge variant="destructive" className="text-[10px]">
                  Crítico
                </Badge>
              )}
            </motion.div>
          ))}
        </div>

        {/* Stadium Rules Collapsible */}
        <Collapsible open={showRules} onOpenChange={setShowRules}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full gap-2">
                <WCInfoIcon className="h-4 w-4" />
              {showRules ? "Ocultar" : "Ver"} Regras do Estádio
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 space-y-4"
            >
              {/* Prohibited Items */}
              <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                <h4 className="text-sm font-medium text-red-400 flex items-center gap-2 mb-2">
                  <WCAlertIcon className="h-4 w-4" />
                  Itens Proibidos
                </h4>
                <ul className="space-y-1">
                  {rules.prohibitedItems.map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                      <span className="text-red-400">✗</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Allowed Items */}
              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                <h4 className="text-sm font-medium text-emerald-400 flex items-center gap-2 mb-2">
                  <WCShieldIcon className="h-4 w-4" />
                  Itens Permitidos
                </h4>
                <ul className="space-y-1">
                  {rules.allowedItems.map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                      <span className="text-emerald-400">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </CollapsibleContent>
        </Collapsible>

        {/* All Complete */}
        <AnimatePresence>
          {completedCount === checklist.length && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="p-4 rounded-lg bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 text-center"
            >
              <WCShieldIcon className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-emerald-400">
                Você está pronto para o jogo! 🎉
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};
