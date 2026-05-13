import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WCGlobeIcon,
  WCChevronDownIcon,
  WCCheckIcon
} from "@/components/icons/WorldCupIcons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Country {
  code: string;
  name: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  tipRange: string;
  language: string;
}

const countries: Country[] = [
  {
    code: "USA",
    name: "Estados Unidos",
    flag: "🇺🇸",
    currency: "USD",
    currencySymbol: "$",
    tipRange: "18-22%",
    language: "English",
  },
  {
    code: "MEX",
    name: "México",
    flag: "🇲🇽",
    currency: "MXN",
    currencySymbol: "MX$",
    tipRange: "10-15%",
    language: "Español",
  },
  {
    code: "CAN",
    name: "Canadá",
    flag: "🇨🇦",
    currency: "CAD",
    currencySymbol: "C$",
    tipRange: "15-20%",
    language: "English/Français",
  },
];

interface WorldCupCountrySelectorProps {
  onCountryChange?: (country: Country) => void;
  variant?: "compact" | "full";
}

export const WorldCupCountrySelector = ({
  onCountryChange,
  variant = "full",
}: WorldCupCountrySelectorProps) => {
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);

  const handleSelect = (country: Country) => {
    setSelectedCountry(country);
    onCountryChange?.(country);
  };

  if (variant === "compact") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-1.5 h-8 px-2">
            <span className="text-lg">{selectedCountry.flag}</span>
            <WCChevronDownIcon className="h-3 w-3 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {countries.map((country) => (
            <DropdownMenuItem
              key={country.code}
              onClick={() => handleSelect(country)}
              className="flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <span className="text-lg">{country.flag}</span>
                <span>{country.name}</span>
              </span>
              {selectedCountry.code === country.code && (
                <WCCheckIcon className="h-4 w-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <motion.div
      className="p-3 rounded-xl bg-gradient-to-r from-primary/10 via-card to-red-500/10 border border-border/50"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <WCGlobeIcon className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Você está em:</span>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 h-8">
              <span className="text-lg">{selectedCountry.flag}</span>
              <span className="font-medium">{selectedCountry.name}</span>
            <WCChevronDownIcon className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {countries.map((country) => (
              <DropdownMenuItem
                key={country.code}
                onClick={() => handleSelect(country)}
                className="flex items-center justify-between py-2"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{country.flag}</span>
                  <div>
                    <p className="font-medium">{country.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {country.currency} • Gorjeta: {country.tipRange}
                    </p>
                  </div>
                </div>
                {selectedCountry.code === country.code && (
                  <WCCheckIcon className="h-4 w-4 text-primary" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Context Info */}
      <motion.div
        key={selectedCountry.code}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between mt-2 pt-2 border-t border-border/30 text-xs"
      >
        <div className="flex items-center gap-4">
          <span className="text-muted-foreground">
            💰 {selectedCountry.currency} ({selectedCountry.currencySymbol})
          </span>
          <span className="text-muted-foreground">
            💵 Gorjeta: {selectedCountry.tipRange}
          </span>
        </div>
        <span className="text-muted-foreground">
          🗣️ {selectedCountry.language}
        </span>
      </motion.div>
    </motion.div>
  );
};
