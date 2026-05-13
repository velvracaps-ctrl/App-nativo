import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WCCalculatorIcon,
  WCCurrencyIcon,
  WCPercentIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const countryTips = {
  USA: { min: 18, max: 22, default: 20, currency: "USD", symbol: "$" },
  MEX: { min: 10, max: 15, default: 12, currency: "MXN", symbol: "$" },
  CAN: { min: 15, max: 20, default: 18, currency: "CAD", symbol: "$" },
};

export const WorldCupTippingCalculator = () => {
  const [country, setCountry] = useState<"USA" | "MEX" | "CAN">("USA");
  const [billAmount, setBillAmount] = useState<string>("100");
  const [tipPercent, setTipPercent] = useState<number>(countryTips.USA.default);

  const config = countryTips[country];
  const bill = parseFloat(billAmount) || 0;
  const tipAmount = (bill * tipPercent) / 100;
  const totalAmount = bill + tipAmount;

  const handleCountryChange = (value: string) => {
    if (value && (value === "USA" || value === "MEX" || value === "CAN")) {
      setCountry(value);
      setTipPercent(countryTips[value].default);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <div className="p-1.5 rounded-lg bg-emerald-500/20">
            <WCCalculatorIcon className="h-4 w-4 text-emerald-400" />
          </div>
          Calculadora de Gorjeta
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Country Toggle */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">
            Selecione o país
          </label>
          <ToggleGroup
            type="single"
            value={country}
            onValueChange={handleCountryChange}
            className="justify-start"
          >
            <ToggleGroupItem value="USA" className="flex-1 gap-1.5">
              🇺🇸 EUA
            </ToggleGroupItem>
            <ToggleGroupItem value="MEX" className="flex-1 gap-1.5">
              🇲🇽 México
            </ToggleGroupItem>
            <ToggleGroupItem value="CAN" className="flex-1 gap-1.5">
              🇨🇦 Canadá
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* Bill Amount */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">
            Valor da conta ({config.currency})
          </label>
          <div className="relative">
            <WCCurrencyIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="number"
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              className="pl-9"
              placeholder="100.00"
            />
          </div>
        </div>

        {/* Tip Percentage Slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-muted-foreground">
              Gorjeta sugerida: {config.min}% - {config.max}%
            </label>
            <span className="text-sm font-semibold text-primary flex items-center gap-1">
              <WCPercentIcon className="h-3 w-3" />
              {tipPercent}%
            </span>
          </div>
          <Slider
            value={[tipPercent]}
            onValueChange={(value) => setTipPercent(value[0])}
            min={5}
            max={30}
            step={1}
            className="py-2"
          />
        </div>

        {/* Result */}
        <motion.div
          key={`${tipAmount}-${totalAmount}`}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="p-4 rounded-xl bg-primary/10 border border-primary/20"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Gorjeta</p>
              <p className="text-lg font-bold text-primary">
                {config.symbol}{tipAmount.toFixed(2)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-lg font-bold text-foreground">
                {config.symbol}{totalAmount.toFixed(2)}
              </p>
            </div>
          </div>
        </motion.div>

        <p className="text-[10px] text-muted-foreground text-center">
          {country === "USA" && "Nos EUA, gorjetas de 18-22% são esperadas em restaurantes."}
          {country === "MEX" && "No México, 10-15% é o padrão. Propinas são opcionais em bares."}
          {country === "CAN" && "No Canadá, 15-20% é comum. Similar aos EUA."}
        </p>
      </CardContent>
    </Card>
  );
};
