import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  WCPinIcon,
  WCTrainIcon,
  WCThermometerIcon,
  WCUtensilsIcon,
  WCChevronRightIcon,
  WCPlaneIcon,
  WCCarIcon,
  WCAlertIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HostCity {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  flag: string;
  stadium: string;
  capacity: number;
  weather: {
    avgTemp: string;
    condition: string;
  };
  transport: string[];
  tips: string[];
  nearbyFood: string[];
  emergencyNumber: string;
  currency: string;
  language: string;
  image?: string;
}

const HOST_CITIES: HostCity[] = [
  // USA
  {
    id: "nyc",
    name: "Nova York/Nova Jersey",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "MetLife Stadium",
    capacity: 82500,
    weather: { avgTemp: "22-28°C", condition: "Quente e úmido" },
    transport: ["Metrô NJ Transit", "Ônibus express do Manhattan", "Uber/Lyft"],
    tips: ["Reserve transporte com antecedência", "Chegue 3h antes do jogo", "Leve protetor solar"],
    nearbyFood: ["American Dream Mall", "Times Square (40min)", "Newark Downtown"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês",
  },
  {
    id: "la",
    name: "Los Angeles",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "SoFi Stadium",
    capacity: 70000,
    weather: { avgTemp: "20-26°C", condition: "Ensolarado" },
    transport: ["Metro C Line", "Shuttle do LAX", "Uber/Lyft"],
    tips: ["Trânsito intenso - saia cedo", "Estacionamento caro ($60+)", "Área de Inglewood"],
    nearbyFood: ["Hollywood Park", "Randy's Donuts", "Restaurantes locais"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês/Espanhol",
  },
  {
    id: "miami",
    name: "Miami",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "Hard Rock Stadium",
    capacity: 65000,
    weather: { avgTemp: "28-33°C", condition: "Muito quente e úmido" },
    transport: ["Brightline train", "Shuttle bus", "Uber/Lyft"],
    tips: ["Hidrate-se bastante", "Protetor solar obrigatório", "Evite ficar no sol"],
    nearbyFood: ["Aventura Mall", "South Beach (30min)", "Little Havana"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês/Espanhol",
  },
  {
    id: "dallas",
    name: "Dallas",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "AT&T Stadium",
    capacity: 80000,
    weather: { avgTemp: "28-35°C", condition: "Muito quente e seco" },
    transport: ["DART Rail", "Shuttle", "Uber/Lyft"],
    tips: ["Estádio com ar-condicionado", "Teto retrátil", "Chegue para ver a estrutura"],
    nearbyFood: ["Arlington Entertainment District", "Fort Worth Stockyards"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês",
  },
  {
    id: "atlanta",
    name: "Atlanta",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "Mercedes-Benz Stadium",
    capacity: 71000,
    weather: { avgTemp: "25-32°C", condition: "Quente e úmido" },
    transport: ["MARTA Rail", "Shuttle", "Uber/Lyft"],
    tips: ["Comida e bebida baratas no estádio", "Downtown walkable", "Visite o Aquário"],
    nearbyFood: ["Centennial Park area", "Ponce City Market", "Downtown"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês",
  },
  {
    id: "houston",
    name: "Houston",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "NRG Stadium",
    capacity: 72000,
    weather: { avgTemp: "28-35°C", condition: "Muito quente e úmido" },
    transport: ["MetroRail", "Park & Ride", "Uber/Lyft"],
    tips: ["Estádio com ar-condicionado", "Hidrate-se", "Visite o Space Center"],
    nearbyFood: ["NRG Park area", "Montrose neighborhood", "Downtown"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês/Espanhol",
  },
  {
    id: "philly",
    name: "Filadélfia",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "Lincoln Financial Field",
    capacity: 69000,
    weather: { avgTemp: "22-28°C", condition: "Quente" },
    transport: ["SEPTA Broad Street Line", "Shuttle", "Uber/Lyft"],
    tips: ["Fãs apaixonados", "Centro histórico", "Cheesesteak obrigatório"],
    nearbyFood: ["Xfinity Live!", "Reading Terminal Market", "South Street"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês",
  },
  {
    id: "seattle",
    name: "Seattle",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "Lumen Field",
    capacity: 69000,
    weather: { avgTemp: "18-24°C", condition: "Ameno, pode chover" },
    transport: ["Link Light Rail", "Bus", "Uber/Lyft"],
    tips: ["Leve casaco para chuva", "Pike Place Market", "Coffee culture"],
    nearbyFood: ["Pioneer Square", "Pike Place Market", "Capitol Hill"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês",
  },
  {
    id: "sf",
    name: "San Francisco Bay",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "Levi's Stadium",
    capacity: 71000,
    weather: { avgTemp: "18-25°C", condition: "Ameno, neblina matinal" },
    transport: ["Caltrain", "VTA Light Rail", "Uber/Lyft"],
    tips: ["Leve camadas de roupa", "Visite SF de trem", "Vale do Silício"],
    nearbyFood: ["Santana Row", "San Jose Downtown", "SF Chinatown"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês",
  },
  {
    id: "boston",
    name: "Boston",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "Gillette Stadium",
    capacity: 65000,
    weather: { avgTemp: "20-26°C", condition: "Ameno" },
    transport: ["Commuter Rail", "Shuttle from Boston", "Uber/Lyft"],
    tips: ["Estádio fora da cidade (Foxborough)", "Reserve transporte", "Histórico"],
    nearbyFood: ["Patriot Place", "Boston Downtown", "Cambridge"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês",
  },
  {
    id: "kc",
    name: "Kansas City",
    country: "Estados Unidos",
    countryCode: "US",
    flag: "🇺🇸",
    stadium: "Arrowhead Stadium",
    capacity: 76000,
    weather: { avgTemp: "25-32°C", condition: "Quente" },
    transport: ["Shuttle", "Park & Ride", "Uber/Lyft"],
    tips: ["BBQ imperdível", "Fãs intensos", "Tailgate culture"],
    nearbyFood: ["Power & Light District", "Country Club Plaza", "BBQ spots"],
    emergencyNumber: "911",
    currency: "USD",
    language: "Inglês",
  },
  // Canada
  {
    id: "toronto",
    name: "Toronto",
    country: "Canadá",
    countryCode: "CA",
    flag: "🇨🇦",
    stadium: "BMO Field",
    capacity: 45000,
    weather: { avgTemp: "20-26°C", condition: "Ameno" },
    transport: ["TTC Streetcar", "GO Transit", "Uber"],
    tips: ["Cidade multicultural", "CN Tower", "Fácil de andar a pé"],
    nearbyFood: ["Liberty Village", "Kensington Market", "St. Lawrence Market"],
    emergencyNumber: "911",
    currency: "CAD",
    language: "Inglês/Francês",
  },
  {
    id: "vancouver",
    name: "Vancouver",
    country: "Canadá",
    countryCode: "CA",
    flag: "🇨🇦",
    stadium: "BC Place",
    capacity: 54000,
    weather: { avgTemp: "18-22°C", condition: "Ameno, pode chover" },
    transport: ["SkyTrain", "Bus", "Uber"],
    tips: ["Natureza incrível", "Montanhas + mar", "Muito seguro"],
    nearbyFood: ["Granville Island", "Gastown", "Yaletown"],
    emergencyNumber: "911",
    currency: "CAD",
    language: "Inglês",
  },
  // Mexico
  {
    id: "cdmx",
    name: "Cidade do México",
    country: "México",
    countryCode: "MX",
    flag: "🇲🇽",
    stadium: "Estadio Azteca",
    capacity: 87000,
    weather: { avgTemp: "18-25°C", condition: "Ameno, altitude alta" },
    transport: ["Metrô Linha 2", "Metrobús", "Uber/DiDi"],
    tips: ["Altitude 2.200m - aclimatize-se", "Lendário", "História do futebol"],
    nearbyFood: ["Coyoacán", "Roma Norte", "Condesa"],
    emergencyNumber: "911",
    currency: "MXN",
    language: "Espanhol",
  },
  {
    id: "guadalajara",
    name: "Guadalajara",
    country: "México",
    countryCode: "MX",
    flag: "🇲🇽",
    stadium: "Estadio Akron",
    capacity: 49850,
    weather: { avgTemp: "22-28°C", condition: "Quente e seco" },
    transport: ["Mi Macro", "Uber/DiDi"],
    tips: ["Berço do mariachi e tequila", "Centro histórico lindo", "Tlaquepaque"],
    nearbyFood: ["Tlaquepaque", "Zona Rosa", "Centro"],
    emergencyNumber: "911",
    currency: "MXN",
    language: "Espanhol",
  },
  {
    id: "monterrey",
    name: "Monterrey",
    country: "México",
    countryCode: "MX",
    flag: "🇲🇽",
    stadium: "Estadio BBVA",
    capacity: 53500,
    weather: { avgTemp: "28-38°C", condition: "Muito quente" },
    transport: ["Metrorrey", "Uber/DiDi"],
    tips: ["Muito calor - hidrate-se", "Montanhas incríveis", "Cidade industrial moderna"],
    nearbyFood: ["Barrio Antiguo", "San Pedro", "Santa Lucía"],
    emergencyNumber: "911",
    currency: "MXN",
    language: "Espanhol",
  },
];

export const WorldCupCityGuide = () => {
  const [selectedCity, setSelectedCity] = useState<HostCity | null>(null);

  const groupedCities = {
    "🇺🇸 Estados Unidos": HOST_CITIES.filter((c) => c.countryCode === "US"),
    "🇨🇦 Canadá": HOST_CITIES.filter((c) => c.countryCode === "CA"),
    "🇲🇽 México": HOST_CITIES.filter((c) => c.countryCode === "MX"),
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <WCPinIcon className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">Cidades-Sede</h3>
            <p className="text-[10px] text-muted-foreground">16 cidades em 3 países</p>
          </div>
        </div>

        <div className="space-y-3">
          {Object.entries(groupedCities).map(([country, cities]) => (
            <div key={country}>
              <p className="text-xs font-medium text-muted-foreground mb-2">{country}</p>
              <div className="flex flex-wrap gap-2">
                {cities.map((city) => (
                  <Sheet key={city.id}>
                    <SheetTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs gap-1 hover:bg-primary/10 hover:border-primary/50"
                        onClick={() => setSelectedCity(city)}
                      >
                        {city.name.split("/")[0]}
                        <WCChevronRightIcon className="h-3 w-3" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[85vh] rounded-t-xl">
                      <SheetHeader className="pb-4 border-b border-border/50">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{city.flag}</span>
                          <div>
                            <SheetTitle className="text-xl">{city.name}</SheetTitle>
                            <p className="text-sm text-muted-foreground">{city.country}</p>
                          </div>
                        </div>
                      </SheetHeader>

                      <ScrollArea className="h-[calc(85vh-100px)] mt-4">
                        <div className="space-y-6 pr-4">
                          {/* Stadium */}
                          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                            <h4 className="font-semibold text-foreground mb-2">🏟️ Estádio</h4>
                            <p className="text-lg font-bold text-primary">{city.stadium}</p>
                            <p className="text-sm text-muted-foreground">
                              Capacidade: {city.capacity.toLocaleString()} lugares
                            </p>
                          </div>

                          {/* Weather */}
                          <div className="p-4 rounded-xl bg-background border border-border/50">
                            <div className="flex items-center gap-2 mb-2">
                              <WCThermometerIcon className="h-4 w-4 text-orange-500" />
                              <h4 className="font-semibold text-foreground">Clima em Junho/Julho</h4>
                            </div>
                            <p className="text-2xl font-bold text-foreground">{city.weather.avgTemp}</p>
                            <p className="text-sm text-muted-foreground">{city.weather.condition}</p>
                          </div>

                          {/* Transport */}
                          <div className="p-4 rounded-xl bg-background border border-border/50">
                            <div className="flex items-center gap-2 mb-3">
                              <WCTrainIcon className="h-4 w-4 text-blue-500" />
                              <h4 className="font-semibold text-foreground">Como Chegar</h4>
                            </div>
                            <div className="space-y-2">
                              {city.transport.map((t, i) => (
                                <div key={i} className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                  <span className="text-sm text-muted-foreground">{t}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Tips */}
                          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                            <div className="flex items-center gap-2 mb-3">
                              <WCAlertIcon className="h-4 w-4 text-amber-500" />
                              <h4 className="font-semibold text-foreground">Dicas Importantes</h4>
                            </div>
                            <div className="space-y-2">
                              {city.tips.map((tip, i) => (
                                <div key={i} className="flex items-start gap-2">
                                  <span className="text-amber-500">•</span>
                                  <span className="text-sm text-muted-foreground">{tip}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Food */}
                          <div className="p-4 rounded-xl bg-background border border-border/50">
                            <div className="flex items-center gap-2 mb-3">
                              <WCUtensilsIcon className="h-4 w-4 text-emerald-500" />
                              <h4 className="font-semibold text-foreground">Onde Comer</h4>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {city.nearbyFood.map((food, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {food}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          {/* Quick Info */}
                          <div className="grid grid-cols-3 gap-2">
                            <div className="p-3 rounded-lg bg-background border border-border/50 text-center">
                              <p className="text-[10px] text-muted-foreground uppercase">Moeda</p>
                              <p className="font-bold text-foreground">{city.currency}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-background border border-border/50 text-center">
                              <p className="text-[10px] text-muted-foreground uppercase">Idioma</p>
                              <p className="font-bold text-foreground text-xs">{city.language}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-center">
                              <p className="text-[10px] text-muted-foreground uppercase">Emergência</p>
                              <p className="font-bold text-red-500">{city.emergencyNumber}</p>
                            </div>
                          </div>
                        </div>
                      </ScrollArea>
                    </SheetContent>
                  </Sheet>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
