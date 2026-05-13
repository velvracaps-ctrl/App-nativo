import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WCPinIcon,
  WCCarIcon,
  WCTrainIcon,
  WCClockIcon,
  WCCurrencyIcon,
  WCNavigationIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const stadiums = [
  { id: "hardrock", name: "Hard Rock Stadium", city: "Miami", country: "USA" },
  { id: "metlife", name: "MetLife Stadium", city: "New Jersey", country: "USA" },
  { id: "azteca", name: "Estadio Azteca", city: "Cidade do México", country: "MEX" },
  { id: "bmo", name: "BMO Field", city: "Toronto", country: "CAN" },
  { id: "sofi", name: "SoFi Stadium", city: "Los Angeles", country: "USA" },
  { id: "atandt", name: "AT&T Stadium", city: "Dallas", country: "USA" },
];

const transportData: Record<string, { uber: { time: string; cost: string }; transit: { time: string; cost: string }; safety: number }> = {
  hardrock: { uber: { time: "25 min", cost: "$35-45" }, transit: { time: "55 min", cost: "$2.25" }, safety: 85 },
  metlife: { uber: { time: "30 min", cost: "$40-55" }, transit: { time: "45 min", cost: "$3.00" }, safety: 90 },
  azteca: { uber: { time: "35 min", cost: "$15-20" }, transit: { time: "50 min", cost: "$0.30" }, safety: 70 },
  bmo: { uber: { time: "20 min", cost: "C$25-35" }, transit: { time: "35 min", cost: "C$3.35" }, safety: 92 },
  sofi: { uber: { time: "40 min", cost: "$45-60" }, transit: { time: "70 min", cost: "$1.75" }, safety: 80 },
  atandt: { uber: { time: "25 min", cost: "$30-40" }, transit: { time: "60 min", cost: "$2.50" }, safety: 88 },
};

export const WorldCupStadiumTransport = () => {
  const [selectedStadium, setSelectedStadium] = useState("hardrock");

  const stadium = stadiums.find((s) => s.id === selectedStadium);
  const transport = transportData[selectedStadium];

  const getSafetyColor = (score: number) => {
    if (score >= 85) return "text-emerald-400";
    if (score >= 70) return "text-yellow-400";
    return "text-red-400";
  };

  const getSafetyLabel = (score: number) => {
    if (score >= 85) return "Muito Seguro";
    if (score >= 70) return "Moderado";
    return "Atenção";
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <div className="p-1.5 rounded-lg bg-blue-500/20">
            <WCNavigationIcon className="h-4 w-4 text-blue-400" />
          </div>
          Como Chegar ao Estádio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stadium Selector */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">
            Selecione o estádio
          </label>
          <Select value={selectedStadium} onValueChange={setSelectedStadium}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {stadiums.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  <span className="flex items-center gap-2">
                    <WCPinIcon className="h-3 w-3" />
                    {s.name} - {s.city}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Stadium Info */}
        {stadium && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <div>
              <p className="font-medium text-sm">{stadium.name}</p>
              <p className="text-xs text-muted-foreground">{stadium.city}, {stadium.country}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Safety Score</p>
              <p className={`font-bold ${getSafetyColor(transport.safety)}`}>
                {transport.safety}/100
              </p>
              <Badge variant="outline" className={`text-[10px] ${getSafetyColor(transport.safety)}`}>
                {getSafetyLabel(transport.safety)}
              </Badge>
            </div>
          </div>
        )}

        {/* Transport Comparison */}
        <div className="grid grid-cols-2 gap-3">
          {/* Uber */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-3">
              <WCCarIcon className="h-5 w-5 text-white" />
              <span className="font-semibold text-sm">Uber/Táxi</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <WCClockIcon className="h-3 w-3 text-muted-foreground" />
                <span>{transport.uber.time}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <WCCurrencyIcon className="h-3 w-3 text-muted-foreground" />
                <span className="text-emerald-400 font-medium">{transport.uber.cost}</span>
              </div>
            </div>
          </motion.div>

          {/* Public Transit */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/30"
          >
            <div className="flex items-center gap-2 mb-3">
              <WCTrainIcon className="h-5 w-5 text-primary" />
              <span className="font-semibold text-sm">Transporte</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <WCClockIcon className="h-3 w-3 text-muted-foreground" />
                <span>{transport.transit.time}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <WCCurrencyIcon className="h-3 w-3 text-muted-foreground" />
                <span className="text-emerald-400 font-medium">{transport.transit.cost}</span>
              </div>
            </div>
          </motion.div>
        </div>

        <p className="text-[10px] text-muted-foreground text-center">
          Tempos estimados do centro da cidade. Considere trânsito em dias de jogo.
        </p>
      </CardContent>
    </Card>
  );
};
