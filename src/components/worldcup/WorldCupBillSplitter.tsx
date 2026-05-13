import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { 
  WCCalculatorIcon,
  WCUsersIcon,
  WCCurrencyIcon,
  WCPercentIcon,
  WCSplitIcon,
  WCRefreshIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Badge } from "@/components/ui/badge";

const exchangeRates = {
  USD: 1,
  BRL: 5.15,
  MXN: 17.2,
  CAD: 1.36,
};

const tipPresets = {
  USA: [18, 20, 25],
  MEX: [10, 12, 15],
  CAN: [15, 18, 20],
};

const currencySymbols = {
  USD: "$",
  BRL: "R$",
  MXN: "$",
  CAD: "$",
};

export const WorldCupBillSplitter = () => {
  const [country, setCountry] = useState<"USA" | "MEX" | "CAN">("USA");
  const [billAmount, setBillAmount] = useState<string>("150");
  const [tipPercent, setTipPercent] = useState<number>(20);
  const [numPeople, setNumPeople] = useState<number>(4);
  const [showConversions, setShowConversions] = useState(true);

  const bill = parseFloat(billAmount) || 0;
  const tipAmount = (bill * tipPercent) / 100;
  const totalAmount = bill + tipAmount;
  const perPerson = totalAmount / numPeople;

  const conversions = useMemo(() => {
    return {
      BRL: perPerson * exchangeRates.BRL,
      MXN: perPerson * exchangeRates.MXN,
      CAD: perPerson * exchangeRates.CAD,
      USD: perPerson,
    };
  }, [perPerson]);

  const handleCountryChange = (value: string) => {
    if (value && (value === "USA" || value === "MEX" || value === "CAN")) {
      setCountry(value);
      setTipPercent(tipPresets[value][1]); // Default to middle option
    }
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20">
              <WCSplitIcon className="h-4 w-4 text-green-400" />
            </div>
            Bill Splitter
          </div>
          <Badge variant="outline" className="text-xs">
            + Conversão
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Divida a conta com gorjeta e converta para Reais
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Country Toggle */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">
            Onde você está?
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
            Valor da conta ({country === "USA" ? "USD" : country === "MEX" ? "MXN" : "CAD"})
          </label>
          <div className="relative">
            <WCCurrencyIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="number"
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              className="pl-9 text-lg font-semibold"
              placeholder="150.00"
            />
          </div>
        </div>

        {/* Number of People */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-muted-foreground">
              Número de pessoas
            </label>
            <span className="text-sm font-bold text-primary flex items-center gap-1">
              <WCUsersIcon className="h-4 w-4" />
              {numPeople}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setNumPeople(Math.max(1, numPeople - 1))}
            >
              -
            </Button>
            <Slider
              value={[numPeople]}
              onValueChange={(value) => setNumPeople(value[0])}
              min={1}
              max={20}
              step={1}
              className="flex-1"
            />
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setNumPeople(Math.min(20, numPeople + 1))}
            >
              +
            </Button>
          </div>
        </div>

        {/* Tip Presets */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">
            Gorjeta sugerida ({country})
          </label>
          <div className="flex gap-2">
            {tipPresets[country].map((tip) => (
              <Button
                key={tip}
                variant={tipPercent === tip ? "default" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setTipPercent(tip)}
              >
                {tip}%
              </Button>
            ))}
            <div className="relative flex-1">
              <Input
                type="number"
                value={tipPercent}
                onChange={(e) => setTipPercent(parseInt(e.target.value) || 0)}
                className="h-9 text-center pr-6"
                min={0}
                max={50}
              />
              <WCPercentIcon className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            </div>
          </div>
        </div>

        {/* Results */}
        <motion.div
          key={`${totalAmount}-${numPeople}`}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-emerald-500/10 border border-primary/20"
        >
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground uppercase">Subtotal</p>
              <p className="text-sm font-semibold">
                ${bill.toFixed(2)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground uppercase">Gorjeta</p>
              <p className="text-sm font-semibold text-primary">
                ${tipAmount.toFixed(2)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-muted-foreground uppercase">Total</p>
              <p className="text-sm font-semibold">
                ${totalAmount.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-primary/20 text-center">
            <p className="text-xs text-muted-foreground">Cada pessoa paga</p>
            <p className="text-2xl font-bold text-primary">
              ${perPerson.toFixed(2)} <span className="text-sm text-muted-foreground">{country === "MEX" ? "MXN" : country === "CAN" ? "CAD" : "USD"}</span>
            </p>
          </div>
        </motion.div>

        {/* Currency Conversions */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full gap-2 text-xs"
            onClick={() => setShowConversions(!showConversions)}
          >
            <WCRefreshIcon className={`h-3 w-3 ${showConversions ? "rotate-180" : ""} transition-transform`} />
            {showConversions ? "Ocultar" : "Ver"} conversões
          </Button>

          {showConversions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="grid grid-cols-2 gap-2 mt-2"
            >
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <p className="text-[10px] text-muted-foreground">🇧🇷 Em Reais</p>
                <p className="text-lg font-bold text-emerald-400">
                  R$ {conversions.BRL.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <p className="text-[10px] text-muted-foreground">🇺🇸 Em Dólares</p>
                <p className="text-lg font-bold">
                  $ {conversions.USD.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <p className="text-[10px] text-muted-foreground">🇲🇽 Em Pesos MX</p>
                <p className="text-lg font-bold">
                  $ {conversions.MXN.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <p className="text-[10px] text-muted-foreground">🇨🇦 Em CAD</p>
                <p className="text-lg font-bold">
                  $ {conversions.CAD.toFixed(2)}
                </p>
              </div>
            </motion.div>
          )}
        </div>

        <p className="text-[10px] text-muted-foreground text-center">
          💱 Taxas de câmbio aproximadas. Consulte antes de pagar.
        </p>
      </CardContent>
    </Card>
  );
};
