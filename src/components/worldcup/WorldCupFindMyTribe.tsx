import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  WCUsersIcon,
  WCPinIcon,
  WCFlameIcon,
  WCRadioIcon,
  WCEyeIcon,
  WCEyeOffIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

interface HotSpot {
  id: string;
  name: string;
  type: "bar" | "plaza" | "fanzone" | "restaurant";
  country: string;
  flag: string;
  fans: number;
  distance: string;
  heat: "low" | "medium" | "high" | "fire";
  address: string;
  lastUpdate: string;
}

const mockHotSpots: HotSpot[] = [
  {
    id: "1",
    name: "O'Malley's Irish Pub",
    type: "bar",
    country: "Brasil",
    flag: "🇧🇷",
    fans: 127,
    distance: "0.3 mi",
    heat: "fire",
    address: "2845 N Henderson Ave, Dallas",
    lastUpdate: "2 min atrás",
  },
  {
    id: "2",
    name: "Klyde Warren Park",
    type: "plaza",
    country: "Brasil",
    flag: "🇧🇷",
    fans: 89,
    distance: "0.8 mi",
    heat: "high",
    address: "2012 Woodall Rodgers Fwy",
    lastUpdate: "5 min atrás",
  },
  {
    id: "3",
    name: "Deep Ellum Fan Zone",
    type: "fanzone",
    country: "Brasil",
    flag: "🇧🇷",
    fans: 234,
    distance: "1.2 mi",
    heat: "fire",
    address: "Main St & Malcolm X Blvd",
    lastUpdate: "1 min atrás",
  },
  {
    id: "4",
    name: "Fogo de Chão",
    type: "restaurant",
    country: "Brasil",
    flag: "🇧🇷",
    fans: 45,
    distance: "0.5 mi",
    heat: "medium",
    address: "2619 McKinney Ave",
    lastUpdate: "8 min atrás",
  },
];

const heatColors = {
  low: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  fire: "bg-red-500/20 text-red-400 border-red-500/30",
};

const heatLabels = {
  low: "Poucos",
  medium: "Moderado",
  high: "Lotado",
  fire: "🔥 Em Chamas",
};

const typeIcons = {
  bar: "🍺",
  plaza: "🌳",
  fanzone: "⚽",
  restaurant: "🍽️",
};

export const WorldCupFindMyTribe = () => {
  const [isSharing, setIsSharing] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("Brasil");
  const [showOnMap, setShowOnMap] = useState<string | null>(null);

  const countries = [
    { name: "Brasil", flag: "🇧🇷" },
    { name: "Argentina", flag: "🇦🇷" },
    { name: "México", flag: "🇲🇽" },
    { name: "USA", flag: "🇺🇸" },
  ];

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50 overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary/20 to-orange-500/20">
              <WCUsersIcon className="h-4 w-4 text-primary" />
            </div>
            Find My Tribe
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {isSharing ? "Visível" : "Oculto"}
            </span>
            <Switch
              checked={isSharing}
              onCheckedChange={setIsSharing}
              className="scale-75"
            />
          </div>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Encontre onde sua torcida está agora
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Country Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {countries.map((country) => (
            <Button
              key={country.name}
              variant={selectedCountry === country.name ? "default" : "outline"}
              size="sm"
              className="shrink-0 gap-1.5"
              onClick={() => setSelectedCountry(country.name)}
            >
              <span>{country.flag}</span>
              <span className="text-xs">{country.name}</span>
            </Button>
          ))}
        </div>

        {/* Privacy Notice */}
        <AnimatePresence>
          {isSharing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="p-2 rounded-lg bg-primary/10 border border-primary/20"
            >
              <div className="flex items-center gap-2 text-xs text-primary">
              <WCRadioIcon className="h-3 w-3 animate-pulse" />
                <span>Sua localização anônima está sendo compartilhada</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Heat Map Visualization */}
        <div className="relative h-32 rounded-xl bg-gradient-to-br from-muted/50 to-muted/30 border border-border/50 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-1">🗺️</div>
              <p className="text-xs text-muted-foreground">
                Mapa de Calor - Dallas
              </p>
            </div>
          </div>
          
          {/* Simulated heat spots */}
          <motion.div
            className="absolute top-4 right-8 w-12 h-12 rounded-full bg-red-500/40 blur-xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.6, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-6 left-12 w-8 h-8 rounded-full bg-orange-500/40 blur-lg"
            animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
          />
          <motion.div
            className="absolute top-8 left-1/3 w-6 h-6 rounded-full bg-yellow-500/40 blur-md"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.4, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1 }}
          />
        </div>

        {/* Hot Spots List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <WCFlameIcon className="h-4 w-4 text-orange-500" />
              Pontos Quentes
            </h4>
            <Badge variant="outline" className="text-xs">
              {mockHotSpots.length} locais
            </Badge>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {mockHotSpots.map((spot, index) => (
              <motion.div
                key={spot.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-3 rounded-lg bg-muted/30 border border-border/50 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{typeIcons[spot.type]}</span>
                      <span className="font-medium text-sm">{spot.name}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <WCPinIcon className="h-3 w-3" />
                      <span>{spot.distance}</span>
                      <span>•</span>
                      <span>{spot.address}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={`${heatColors[spot.heat]} border text-xs`}>
                      {heatLabels[spot.heat]}
                    </Badge>
                    <div className="flex items-center justify-end gap-1 mt-1">
                      <span className="text-lg">{spot.flag}</span>
                      <span className="text-sm font-bold text-primary">
                        {spot.fans}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/30">
                  <span className="text-[10px] text-muted-foreground">
                    Atualizado {spot.lastUpdate}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs gap-1"
                    onClick={() => setShowOnMap(spot.id)}
                  >
                    <WCEyeIcon className="h-3 w-3" />
                    Ver no Mapa
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-[10px] text-muted-foreground text-center">
          📍 Localizações são anônimas e agregadas. Sua privacidade é protegida.
        </p>
      </CardContent>
    </Card>
  );
};
