import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  WCShieldAlertIcon,
  WCFlameIcon,
  WCWheatIcon,
  WCMilkIcon,
  WCFishIcon,
  WCEggIcon,
  WCNutIcon,
  WCLeafIcon,
  WCAlertIcon,
  WCCheckIcon,
  WCCopyIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

const allergyOptions = [
  { id: "spicy", label: "Sem Pimenta", icon: WCFlameIcon, color: "text-red-400", bgColor: "bg-red-500/20" },
  { id: "gluten", label: "Sem Glúten", icon: WCWheatIcon, color: "text-amber-400", bgColor: "bg-amber-500/20" },
  { id: "lactose", label: "Sem Lactose", icon: WCMilkIcon, color: "text-blue-400", bgColor: "bg-blue-500/20" },
  { id: "seafood", label: "Sem Frutos do Mar", icon: WCFishIcon, color: "text-cyan-400", bgColor: "bg-cyan-500/20" },
  { id: "eggs", label: "Sem Ovos", icon: WCEggIcon, color: "text-yellow-400", bgColor: "bg-yellow-500/20" },
  { id: "nuts", label: "Sem Nozes/Amendoim", icon: WCNutIcon, color: "text-orange-400", bgColor: "bg-orange-500/20" },
  { id: "vegan", label: "Vegano", icon: WCLeafIcon, color: "text-green-400", bgColor: "bg-green-500/20" },
];

const translations = {
  spicy: {
    en: "No spicy food, please",
    es: "Sin comida picante, por favor",
  },
  gluten: {
    en: "I have celiac disease / gluten intolerance",
    es: "Tengo enfermedad celíaca / intolerancia al gluten",
  },
  lactose: {
    en: "I am lactose intolerant",
    es: "Soy intolerante a la lactosa",
  },
  seafood: {
    en: "I am allergic to seafood/shellfish",
    es: "Soy alérgico a los mariscos",
  },
  eggs: {
    en: "I am allergic to eggs",
    es: "Soy alérgico a los huevos",
  },
  nuts: {
    en: "I have a severe nut allergy",
    es: "Tengo alergia severa a las nueces",
  },
  vegan: {
    en: "I am vegan, no animal products",
    es: "Soy vegano, sin productos animales",
  },
};

export const WorldCupAllergyShield = () => {
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>([]);
  const [showCard, setShowCard] = useState(false);
  const [cardLanguage, setCardLanguage] = useState<"en" | "es">("en");

  const toggleAllergy = (id: string) => {
    setSelectedAllergies((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const copyToClipboard = () => {
    const text = selectedAllergies
      .map((id) => translations[id as keyof typeof translations][cardLanguage])
      .join("\n");
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: "Texto copiado para a área de transferência",
    });
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <div className="p-1.5 rounded-lg bg-orange-500/20">
            <WCShieldAlertIcon className="h-4 w-4 text-orange-400" />
          </div>
          Escudo de Alergias
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Allergy Selection */}
        <div className="grid grid-cols-2 gap-2">
          {allergyOptions.map((option) => {
            const isSelected = selectedAllergies.includes(option.id);
            return (
              <motion.button
                key={option.id}
                onClick={() => toggleAllergy(option.id)}
                className={`flex items-center gap-2 p-3 rounded-xl border transition-all ${
                  isSelected
                    ? `${option.bgColor} border-current ${option.color}`
                    : "bg-background/50 border-border/30 text-muted-foreground"
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <option.icon className={`h-4 w-4 ${isSelected ? option.color : ""}`} />
                <span className="text-xs font-medium flex-1 text-left">{option.label}</span>
                {isSelected && <WCCheckIcon className="h-3 w-3" />}
              </motion.button>
            );
          })}
        </div>

        {/* Alert Banner */}
        <AnimatePresence>
          {selectedAllergies.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/30"
            >
              <div className="flex items-center gap-2 mb-2">
              <WCAlertIcon className="h-4 w-4 text-orange-400" />
                <span className="text-sm font-medium text-orange-400">
                  {selectedAllergies.length} restrição(ões) ativa(s)
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {selectedAllergies.map((id) => {
                  const option = allergyOptions.find((o) => o.id === id);
                  return option ? (
                    <Badge
                      key={id}
                      variant="outline"
                      className={`text-[10px] ${option.color} border-current`}
                    >
                      {option.label}
                    </Badge>
                  ) : null;
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Generate Card Button */}
        {selectedAllergies.length > 0 && (
          <Button
            className="w-full"
            onClick={() => setShowCard(!showCard)}
          >
            {showCard ? "Ocultar Cartão" : "Gerar Cartão de Comunicação"}
          </Button>
        )}

        {/* Communication Card */}
        <AnimatePresence>
          {showCard && selectedAllergies.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-3"
            >
              {/* Language Toggle */}
              <div className="flex gap-2">
                <Button
                  variant={cardLanguage === "en" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setCardLanguage("en")}
                >
                  🇺🇸 English
                </Button>
                <Button
                  variant={cardLanguage === "es" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setCardLanguage("es")}
                >
                  🇲🇽 Español
                </Button>
              </div>

              {/* Card Content */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                <WCShieldAlertIcon className="h-5 w-5 text-orange-400" />
                    <span className="font-bold text-foreground">
                      {cardLanguage === "en" ? "Food Allergies" : "Alergias Alimentarias"}
                    </span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyToClipboard}>
                <WCCopyIcon className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  {selectedAllergies.map((id) => (
                    <p key={id} className="text-sm text-foreground">
                      • {translations[id as keyof typeof translations][cardLanguage]}
                    </p>
                  ))}
                </div>

                <p className="text-xs text-muted-foreground mt-4 pt-3 border-t border-border/30">
                  {cardLanguage === "en"
                    ? "Please ensure my food does not contain these ingredients. Thank you!"
                    : "Por favor asegúrese de que mi comida no contenga estos ingredientes. ¡Gracias!"}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};
