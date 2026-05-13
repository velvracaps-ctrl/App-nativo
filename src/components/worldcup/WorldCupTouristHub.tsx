import { useState } from "react";
import { motion } from "framer-motion";
import { TravelerIcon } from "@/components/icons/WorldCupIcons";
import { WorldCupTimezone } from "./WorldCupTimezone";
import { WorldCupCityGuide } from "./WorldCupCityGuide";
import { WorldCupCurrency } from "./WorldCupCurrency";
import { WorldCupPhrases } from "./WorldCupPhrases";
import { WorldCupMyTeam } from "./WorldCupMyTeam";
import { WorldCupTippingCalculator } from "./WorldCupTippingCalculator";
import { WorldCupStadiumTransport } from "./WorldCupStadiumTransport";
import { WorldCupSOS } from "./WorldCupSOS";
import { WorldCupVisaBorder } from "./WorldCupVisaBorder";
import { WorldCupDigitalTicket } from "./WorldCupDigitalTicket";
import { WorldCupMenuLens } from "./WorldCupMenuLens";
import { WorldCupAllergyShield } from "./WorldCupAllergyShield";
import { WorldCupFanMap } from "./WorldCupFanMap";
import { WorldCupDocumentVault } from "./WorldCupDocumentVault";
import { WorldCupCountrySelector } from "./WorldCupCountrySelector";
import { WorldCupFindMyTribe } from "./WorldCupFindMyTribe";
import { WorldCupTransportStatus } from "./WorldCupTransportStatus";
import { WorldCupMatchDayChecklist } from "./WorldCupMatchDayChecklist";
import { WorldCupTicketManager } from "./WorldCupTicketManager";
import { WorldCupClearBagChecker } from "./WorldCupClearBagChecker";
import { WorldCupBillSplitter } from "./WorldCupBillSplitter";
import { WorldCupOfflineMode } from "./WorldCupOfflineMode";
import { 
  WCCalendarIcon,
  WCShieldIcon,
  WCCurrencyIcon,
  WCMapIcon,
  WCGlobeIcon,
  WCChevronDownIcon,
} from "@/components/icons/WorldCupIcons";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Category {
  id: string;
  title: string;
  icon: string;
  items: React.ReactNode[];
}

interface WorldCupTouristHubProps {
  initialCategory?: string;
}

export const WorldCupTouristHub = ({ initialCategory }: WorldCupTouristHubProps) => {
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    gameday: initialCategory === "gameday" || (!initialCategory),
    safety: initialCategory === "safety",
    food: initialCategory === "food",
    transport: initialCategory === "transport",
    general: initialCategory === "general",
  });

  const toggleCategory = (id: string) => {
    setOpenCategories(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const categoryIcons: Record<string, React.ReactNode> = {
    gameday: <WCCalendarIcon className="h-4 w-4 text-amber-500" size={16} />,
    safety: <WCShieldIcon className="h-4 w-4 text-red-400" size={16} />,
    food: <WCCurrencyIcon className="h-4 w-4 text-emerald-400" size={16} />,
    transport: <WCMapIcon className="h-4 w-4 text-blue-400" size={16} />,
    general: <WCGlobeIcon className="h-4 w-4 text-purple-400" size={16} />,
  };

  const categories: Category[] = [
    {
      id: "gameday",
      title: "Dia do Jogo",
      icon: "",
      items: [
        <WorldCupCountrySelector key="country" />,
        <WorldCupOfflineMode key="offline" />,
        <WorldCupMatchDayChecklist key="checklist" />,
        <WorldCupTicketManager key="tickets" />,
        <WorldCupDigitalTicket key="digital" />,
        <WorldCupClearBagChecker key="bag" />,
      ],
    },
    {
      id: "safety",
      title: "Segurança & Documentos",
      icon: "",
      items: [
        <WorldCupDocumentVault key="docs" />,
        <WorldCupVisaBorder key="visa" />,
        <WorldCupSOS key="sos" />,
        <WorldCupFanMap key="map" />,
      ],
    },
    {
      id: "food",
      title: "Alimentação & Dinheiro",
      icon: "",
      items: [
        <WorldCupBillSplitter key="bill" />,
        <WorldCupMenuLens key="menu" />,
        <WorldCupAllergyShield key="allergy" />,
        <WorldCupTippingCalculator key="tip" />,
        <WorldCupCurrency key="currency" />,
      ],
    },
    {
      id: "transport",
      title: "Transporte & Social",
      icon: "",
      items: [
        <WorldCupTransportStatus key="transport" />,
        <WorldCupFindMyTribe key="tribe" />,
        <WorldCupStadiumTransport key="stadium" />,
      ],
    },
    {
      id: "general",
      title: "Informações Gerais",
      icon: "",
      items: [
        <WorldCupMyTeam key="team" />,
        <WorldCupTimezone key="tz" />,
        <WorldCupCityGuide key="city" />,
        <WorldCupPhrases key="phrases" />,
      ],
    },
  ];

  return (
    <div className="space-y-3 w-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
          <TravelerIcon className="h-5 w-5 text-primary" size={20} />
        </div>
        <div>
          <h2 className="font-semibold text-foreground text-sm">Hub do Visitante</h2>
          <p className="text-[11px] text-muted-foreground">
            {categories.reduce((acc, c) => acc + c.items.length, 0)} ferramentas para o viajante
          </p>
        </div>
      </div>

      {/* Category quick access */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide" style={{ minHeight: '44px' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setOpenCategories(prev => {
                const allClosed = Object.fromEntries(Object.keys(prev).map(k => [k, false]));
                return { ...allClosed, [cat.id]: true };
              });
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              openCategories[cat.id]
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-muted/40 text-muted-foreground border border-border/30 hover:bg-muted/60"
            }`}
          >
            {categoryIcons[cat.id]}
            {cat.title}
            <span className="text-[10px] opacity-60">({cat.items.length})</span>
          </button>
        ))}
      </div>

      {/* Categorized content */}
      {categories.map((category) => (
        <Collapsible
          key={category.id}
          open={openCategories[category.id]}
          onOpenChange={() => toggleCategory(category.id)}
        >
          <CollapsibleTrigger className="w-full flex items-center justify-between py-2.5 group">
            <div className="flex items-center gap-2">
              {categoryIcons[category.id]}
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {category.title}
              </h3>
              <span className="text-[10px] text-muted-foreground/60">
                {category.items.length}
              </span>
            </div>
            <WCChevronDownIcon 
              size={14} 
              className={`text-muted-foreground transition-transform duration-200 ${
                openCategories[category.id] ? "rotate-180" : ""
              }`} 
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="space-y-3 pb-2">
              {category.items.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  {item}
                </motion.div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
};
