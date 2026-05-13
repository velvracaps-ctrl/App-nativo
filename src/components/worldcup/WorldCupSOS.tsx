import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WCAlertIcon,
  WCPhoneIcon,
  WCHospitalIcon,
  WCBuildingIcon,
  WCShieldIcon,
  WCPinIcon,
  WCExternalLinkIcon,
  WCCopyIcon,
  WCCheckIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const cities = [
  { id: "miami", name: "Miami", country: "USA" },
  { id: "losangeles", name: "Los Angeles", country: "USA" },
  { id: "newyork", name: "New York", country: "USA" },
  { id: "cdmx", name: "Cidade do México", country: "MEX" },
  { id: "toronto", name: "Toronto", country: "CAN" },
  { id: "vancouver", name: "Vancouver", country: "CAN" },
];

const emergencyData: Record<string, {
  emergency: string;
  police: string;
  ambulance: string;
  consulate: { name: string; address: string; phone: string };
  hospitals: { name: string; address: string; distance: string }[];
}> = {
  miami: {
    emergency: "911",
    police: "911",
    ambulance: "911",
    consulate: {
      name: "Consulado-Geral do Brasil em Miami",
      address: "80 SW 8th Street, Suite 2600, Miami, FL 33130",
      phone: "+1 (305) 285-6200",
    },
    hospitals: [
      { name: "Jackson Memorial Hospital", address: "1611 NW 12th Ave", distance: "5 km" },
      { name: "Mount Sinai Medical Center", address: "4300 Alton Rd", distance: "8 km" },
    ],
  },
  losangeles: {
    emergency: "911",
    police: "911",
    ambulance: "911",
    consulate: {
      name: "Consulado-Geral do Brasil em Los Angeles",
      address: "8484 Wilshire Blvd, Suite 730, Beverly Hills, CA 90211",
      phone: "+1 (323) 651-2664",
    },
    hospitals: [
      { name: "Cedars-Sinai Medical Center", address: "8700 Beverly Blvd", distance: "3 km" },
      { name: "UCLA Medical Center", address: "757 Westwood Plaza", distance: "10 km" },
    ],
  },
  newyork: {
    emergency: "911",
    police: "911",
    ambulance: "911",
    consulate: {
      name: "Consulado-Geral do Brasil em Nova York",
      address: "225 E 41st St, New York, NY 10017",
      phone: "+1 (917) 777-7777",
    },
    hospitals: [
      { name: "NYU Langone Health", address: "550 1st Avenue", distance: "4 km" },
      { name: "Mount Sinai Hospital", address: "1 Gustave L. Levy Pl", distance: "6 km" },
    ],
  },
  cdmx: {
    emergency: "911",
    police: "911",
    ambulance: "065",
    consulate: {
      name: "Embaixada do Brasil no México",
      address: "Lope de Armendáriz 130, Lomas de Chapultepec",
      phone: "+52 (55) 5201-4530",
    },
    hospitals: [
      { name: "Hospital ABC Santa Fe", address: "Carlos Graef Fernández 154", distance: "7 km" },
      { name: "Hospital Ángeles Pedregal", address: "Camino a Santa Teresa 1055", distance: "12 km" },
    ],
  },
  toronto: {
    emergency: "911",
    police: "911",
    ambulance: "911",
    consulate: {
      name: "Consulado-Geral do Brasil em Toronto",
      address: "77 Bloor St W, Suite 1109, Toronto, ON M5S 1M2",
      phone: "+1 (416) 922-2503",
    },
    hospitals: [
      { name: "Toronto General Hospital", address: "200 Elizabeth St", distance: "3 km" },
      { name: "St. Michael's Hospital", address: "36 Queen St E", distance: "2 km" },
    ],
  },
  vancouver: {
    emergency: "911",
    police: "911",
    ambulance: "911",
    consulate: {
      name: "Consulado-Geral do Brasil em Vancouver",
      address: "790 – 999 Canada Pl, Vancouver, BC V6C 3E1",
      phone: "+1 (604) 696-5311",
    },
    hospitals: [
      { name: "Vancouver General Hospital", address: "899 W 12th Ave", distance: "4 km" },
      { name: "St. Paul's Hospital", address: "1081 Burrard St", distance: "2 km" },
    ],
  },
};

export const WorldCupSOS = () => {
  const [selectedCity, setSelectedCity] = useState("miami");
  const [copied, setCopied] = useState<string | null>(null);

  const data = emergencyData[selectedCity];
  const city = cities.find((c) => c.id === selectedCity);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copiado!`);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleEmergencyCall = () => {
    window.location.href = `tel:${data.emergency}`;
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <div className="p-1.5 rounded-lg bg-red-500/20">
            <WCShieldIcon className="h-4 w-4 text-red-400" />
          </div>
          SOS & Segurança
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* City Selector */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">
            Sua localização
          </label>
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {cities.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  <span className="flex items-center gap-2">
                    <WCPinIcon className="h-3 w-3" />
                    {c.name}, {c.country}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Emergency Button */}
        <motion.div
          whileTap={{ scale: 0.98 }}
        >
          <Button
            onClick={handleEmergencyCall}
            className="w-full h-16 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold text-lg shadow-lg shadow-red-500/30"
          >
            <WCAlertIcon className="h-6 w-6 mr-3 animate-pulse" />
            EMERGÊNCIA: {data.emergency}
          </Button>
        </motion.div>

        {/* Quick Numbers */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="h-12 border-blue-500/30 hover:bg-blue-500/10"
            onClick={() => window.location.href = `tel:${data.police}`}
          >
            <WCPhoneIcon className="h-4 w-4 mr-2 text-blue-400" />
            <span className="text-xs">Polícia</span>
          </Button>
          <Button
            variant="outline"
            className="h-12 border-emerald-500/30 hover:bg-emerald-500/10"
            onClick={() => window.location.href = `tel:${data.ambulance}`}
          >
            <WCHospitalIcon className="h-4 w-4 mr-2 text-emerald-400" />
            <span className="text-xs">Ambulância</span>
          </Button>
        </div>

        {/* Brazilian Consulate */}
        <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
          <div className="flex items-start gap-3">
            <WCBuildingIcon className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-yellow-400">Consulado Brasileiro</p>
              <p className="text-xs text-muted-foreground mt-1">{data.consulate.name}</p>
              <p className="text-xs text-muted-foreground truncate">{data.consulate.address}</p>
              <div className="flex items-center gap-2 mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => handleCopy(data.consulate.phone, "Telefone")}
                >
                  {copied === "Telefone" ? (
                    <WCCheckIcon className="h-3 w-3 mr-1" />
                  ) : (
                    <WCCopyIcon className="h-3 w-3 mr-1" />
                  )}
                  {data.consulate.phone}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Nearby Hospitals */}
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-2">
            <WCHospitalIcon className="h-3 w-3" />
            Hospitais Próximos
          </h4>
          <div className="space-y-2">
            {data.hospitals.map((hospital, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{hospital.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{hospital.address}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-2">
                    <span className="text-xs text-primary font-medium">{hospital.distance}</span>
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <WCExternalLinkIcon className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-[10px] text-muted-foreground text-center">
          Em caso de emergência, ligue imediatamente. Os consulados podem ajudar com documentos perdidos e assistência consular.
        </p>
      </CardContent>
    </Card>
  );
};
