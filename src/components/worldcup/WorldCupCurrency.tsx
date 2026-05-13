import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { 
  WCCurrencyIcon,
  WCArrowRightLeftIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  rateToUSD: number; // How many units = 1 USD
}

const CURRENCIES: Currency[] = [
  { code: "USD", name: "Dólar Americano", symbol: "$", flag: "🇺🇸", rateToUSD: 1 },
  { code: "CAD", name: "Dólar Canadense", symbol: "C$", flag: "🇨🇦", rateToUSD: 1.36 },
  { code: "MXN", name: "Peso Mexicano", symbol: "$", flag: "🇲🇽", rateToUSD: 17.15 },
  { code: "BRL", name: "Real Brasileiro", symbol: "R$", flag: "🇧🇷", rateToUSD: 4.97 },
  { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺", rateToUSD: 0.92 },
  { code: "GBP", name: "Libra Esterlina", symbol: "£", flag: "🇬🇧", rateToUSD: 0.79 },
  { code: "JPY", name: "Iene Japonês", symbol: "¥", flag: "🇯🇵", rateToUSD: 149.5 },
  { code: "ARS", name: "Peso Argentino", symbol: "$", flag: "🇦🇷", rateToUSD: 875 },
  { code: "COP", name: "Peso Colombiano", symbol: "$", flag: "🇨🇴", rateToUSD: 3950 },
  { code: "CLP", name: "Peso Chileno", symbol: "$", flag: "🇨🇱", rateToUSD: 880 },
  { code: "AUD", name: "Dólar Australiano", symbol: "A$", flag: "🇦🇺", rateToUSD: 1.53 },
  { code: "NGN", name: "Naira Nigeriana", symbol: "₦", flag: "🇳🇬", rateToUSD: 1550 },
];

// Common prices at World Cup
const QUICK_PRICES = [
  { label: "Cerveja no estádio", usd: 12 },
  { label: "Hot dog", usd: 8 },
  { label: "Ingresso Grupo", usd: 150 },
  { label: "Ingresso Final", usd: 1500 },
  { label: "Uber 10km", usd: 25 },
  { label: "Refeição restaurante", usd: 35 },
];

export const WorldCupCurrency = () => {
  const [amount, setAmount] = useState<string>("100");
  const [fromCurrency, setFromCurrency] = useState<string>("USD");
  const [toCurrency, setToCurrency] = useState<string>("BRL");

  const fromCurrencyData = CURRENCIES.find((c) => c.code === fromCurrency)!;
  const toCurrencyData = CURRENCIES.find((c) => c.code === toCurrency)!;

  const convertedAmount = useMemo(() => {
    const numAmount = parseFloat(amount) || 0;
    // Convert to USD first, then to target currency
    const inUSD = numAmount / fromCurrencyData.rateToUSD;
    const result = inUSD * toCurrencyData.rateToUSD;
    return result;
  }, [amount, fromCurrencyData, toCurrencyData]);

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-lg bg-emerald-500/10">
            <WCCurrencyIcon className="h-4 w-4 text-emerald-500" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">Conversor de Moeda</h3>
            <p className="text-[10px] text-muted-foreground">Cotações aproximadas</p>
          </div>
        </div>

        {/* Converter */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Select value={fromCurrency} onValueChange={setFromCurrency}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      <span className="flex items-center gap-2">
                        <span>{c.flag}</span>
                        <span>{c.code}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-24 h-9 text-right font-mono"
              placeholder="100"
            />
          </div>

          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full hover:bg-primary/10"
              onClick={swapCurrencies}
            >
              <WCArrowRightLeftIcon className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Select value={toCurrency} onValueChange={setToCurrency}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      <span className="flex items-center gap-2">
                        <span>{c.flag}</span>
                        <span>{c.code}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-24 h-9 flex items-center justify-end px-3 bg-muted/50 rounded-md">
              <motion.span
                key={convertedAmount}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-mono font-bold text-primary"
              >
                {convertedAmount.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </motion.span>
            </div>
          </div>
        </div>

        {/* Quick prices */}
        <div className="border-t border-border/50 pt-4">
          <p className="text-xs font-medium text-muted-foreground mb-3">Preços típicos na Copa</p>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_PRICES.map((item) => {
              const converted = item.usd * toCurrencyData.rateToUSD;
              return (
                <div
                  key={item.label}
                  className="p-2 rounded-lg bg-background/50 border border-border/30"
                >
                  <p className="text-[10px] text-muted-foreground truncate">{item.label}</p>
                  <p className="font-semibold text-foreground text-sm">
                    {toCurrencyData.symbol}
                    {converted.toLocaleString("pt-BR", {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    })}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
