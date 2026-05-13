import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WCMapIcon,
  WCPinIcon,
  WCWifiIcon,
  WCDropletsIcon,
  WCHeartIcon,
  WCMusicIcon,
  WCCarIcon,
  WCHospitalIcon,
  WCBuildingIcon,
  WCUsersIcon,
  WCShieldIcon,
  WCChevronDownIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const mapZones = {
  green: {
    label: "Zonas Verdes",
    icon: WCMusicIcon,
    color: "text-green-400",
    bgColor: "bg-green-500/20",
    borderColor: "border-green-500/30",
    description: "Fan Fests & Tailgates",
    locations: [
      { name: "FIFA Fan Festival Miami", address: "Bayfront Park", distance: "2.3 km", capacity: "40,000" },
      { name: "Tailgate Village", address: "Parking Lot C", distance: "0.5 km", capacity: "10,000" },
      { name: "Brazilian Fan Zone", address: "Little Brazil", distance: "1.8 km", capacity: "5,000" },
    ],
  },
  blue: {
    label: "Zonas Azuis",
    icon: WCWifiIcon,
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-500/30",
    description: "Wi-Fi & Hidratação",
    locations: [
      { name: "Official FIFA Wi-Fi Hub", address: "Gate A Entrance", distance: "50 m", type: "Wi-Fi Grátis" },
      { name: "Hydration Station #1", address: "North Concourse", distance: "100 m", type: "Água Grátis" },
      { name: "Charging Lounge", address: "VIP Area B", distance: "200 m", type: "Carregadores" },
    ],
  },
  red: {
    label: "SOS Vermelho",
    icon: WCHospitalIcon,
    color: "text-red-400",
    bgColor: "bg-red-500/20",
    borderColor: "border-red-500/30",
    description: "Emergência & Consulados",
    locations: [
      { name: "Jackson Memorial Hospital", address: "1611 NW 12th Ave", distance: "4.2 km", phone: "(305) 585-1111" },
      { name: "Consulado do Brasil", address: "80 SW 8th St #2600", distance: "3.1 km", phone: "(305) 285-6200" },
      { name: "First Aid Station", address: "Gate D Medical", distance: "150 m", phone: "Internal" },
    ],
  },
};

const stadiumPins = [
  { x: 45, y: 30, type: "green", label: "Fan Fest" },
  { x: 70, y: 45, type: "blue", label: "Wi-Fi" },
  { x: 25, y: 60, type: "red", label: "Hospital" },
  { x: 55, y: 70, type: "green", label: "Tailgate" },
  { x: 80, y: 25, type: "blue", label: "Água" },
  { x: 35, y: 40, type: "red", label: "Consulado" },
];

export const WorldCupFanMap = () => {
  const [activeZone, setActiveZone] = useState<"green" | "blue" | "red" | null>(null);
  const [openZones, setOpenZones] = useState<string[]>(["green"]);

  const toggleZone = (zone: string) => {
    setOpenZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <div className="p-1.5 rounded-lg bg-primary/20">
            <WCMapIcon className="h-4 w-4 text-primary" />
          </div>
          Mapa de Torcida
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Interactive Map Placeholder */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden">
          {/* Grid Pattern */}
          <div className="absolute inset-0 opacity-20">
            <svg width="100%" height="100%">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          {/* Stadium Representation */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-24 h-16 rounded-full border-4 border-white/30 flex items-center justify-center">
              <span className="text-[10px] text-white/50">Estádio</span>
            </div>
          </div>

          {/* Map Pins */}
          {stadiumPins.map((pin, index) => (
            <motion.div
              key={index}
              className="absolute"
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.2 }}
            >
              <div
                className={`relative cursor-pointer ${
                  activeZone === pin.type || !activeZone ? "opacity-100" : "opacity-30"
                }`}
                onClick={() => setActiveZone(activeZone === pin.type ? null : pin.type as any)}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    pin.type === "green"
                      ? "bg-green-500"
                      : pin.type === "blue"
                      ? "bg-blue-500"
                      : "bg-red-500"
                  }`}
                >
                  <WCPinIcon className="h-3 w-3 text-white" />
                </div>
                <motion.div
                  className={`absolute inset-0 rounded-full ${
                    pin.type === "green"
                      ? "bg-green-500"
                      : pin.type === "blue"
                      ? "bg-blue-500"
                      : "bg-red-500"
                  }`}
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
            </motion.div>
          ))}

          {/* Legend */}
          <div className="absolute bottom-2 left-2 right-2 flex justify-center gap-2">
            {(["green", "blue", "red"] as const).map((zone) => (
              <button
                key={zone}
                onClick={() => setActiveZone(activeZone === zone ? null : zone)}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium transition-all ${
                  activeZone === zone
                    ? `${mapZones[zone].bgColor} ${mapZones[zone].color}`
                    : "bg-white/10 text-white/70 hover:bg-white/20"
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    zone === "green" ? "bg-green-500" : zone === "blue" ? "bg-blue-500" : "bg-red-500"
                  }`}
                />
                {mapZones[zone].label}
              </button>
            ))}
          </div>
        </div>

        {/* Zone Details */}
        <div className="space-y-2">
          {(Object.entries(mapZones) as [keyof typeof mapZones, typeof mapZones.green][]).map(
            ([key, zone]) => (
              <Collapsible
                key={key}
                open={openZones.includes(key)}
                onOpenChange={() => toggleZone(key)}
              >
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className={`w-full justify-between p-3 h-auto ${zone.bgColor} ${zone.borderColor} border rounded-xl hover:opacity-80`}
                  >
                    <div className="flex items-center gap-2">
                      <zone.icon className={`h-4 w-4 ${zone.color}`} />
                      <div className="text-left">
                        <p className={`text-sm font-medium ${zone.color}`}>{zone.label}</p>
                        <p className="text-xs text-muted-foreground">{zone.description}</p>
                      </div>
                    </div>
                    <WCChevronDownIcon
                      className={`h-4 w-4 ${zone.color} transition-transform ${
                        openZones.includes(key) ? "rotate-180" : ""
                      }`}
                    />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="mt-2 space-y-2 pl-2">
                    {zone.locations.map((location, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 rounded-lg bg-background/50 border border-border/30"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-medium text-foreground">{location.name}</p>
                            <p className="text-xs text-muted-foreground">{location.address}</p>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            {location.distance}
                          </Badge>
                        </div>
                        {"capacity" in location && (
                          <p className="text-[10px] text-muted-foreground mt-1">
                            <WCUsersIcon className="inline h-3 w-3 mr-1" />
                            Capacidade: {(location as { capacity: string }).capacity}
                          </p>
                        )}
                        {"type" in location && (
                          <Badge className="mt-1 text-[10px]" variant="secondary">
                            {(location as { type: string }).type}
                          </Badge>
                        )}
                        {"phone" in location && (
                          <p className="text-[10px] text-primary mt-1">📞 {(location as { phone: string }).phone}</p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )
          )}
        </div>
      </CardContent>
    </Card>
  );
};
