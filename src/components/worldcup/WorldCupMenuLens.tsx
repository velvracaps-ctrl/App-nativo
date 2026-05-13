import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Languages, DollarSign, Sparkles, X, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const mockMenuItems = [
  {
    original: "Hamburger Deluxe",
    translated: "Hambúrguer Deluxe",
    priceUSD: 18.99,
    priceBRL: 95.45,
    category: "main",
  },
  {
    original: "Caesar Salad",
    translated: "Salada Caesar",
    priceUSD: 14.50,
    priceBRL: 72.90,
    category: "starter",
  },
  {
    original: "Craft Beer (IPA)",
    translated: "Cerveja Artesanal (IPA)",
    priceUSD: 9.00,
    priceBRL: 45.24,
    category: "drink",
  },
  {
    original: "Chocolate Brownie",
    translated: "Brownie de Chocolate",
    priceUSD: 8.50,
    priceBRL: 42.73,
    category: "dessert",
  },
];

const exchangeRates = {
  USD: 1,
  BRL: 5.03,
  MXN: 17.15,
  CAD: 1.36,
};

export const WorldCupMenuLens = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [targetCurrency, setTargetCurrency] = useState<"BRL" | "MXN" | "CAD">("BRL");

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScanned(true);
    }, 2000);
  };

  const handleReset = () => {
    setScanned(false);
  };

  const convertPrice = (usd: number) => {
    const rate = exchangeRates[targetCurrency];
    return (usd * rate).toFixed(2);
  };

  const getCurrencySymbol = (currency: string) => {
    switch (currency) {
      case "BRL": return "R$";
      case "MXN": return "MX$";
      case "CAD": return "C$";
      default: return "$";
    }
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50 overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-violet-500/20">
              <Camera className="h-4 w-4 text-violet-400" />
            </div>
            Lente de Cardápio
          </div>
          {scanned && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleReset}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Currency Selector */}
        <div className="flex gap-2">
          {(["BRL", "MXN", "CAD"] as const).map((currency) => (
            <Button
              key={currency}
              variant={targetCurrency === currency ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => setTargetCurrency(currency)}
            >
              {currency === "BRL" && "🇧🇷"}
              {currency === "MXN" && "🇲🇽"}
              {currency === "CAD" && "🇨🇦"}
              {" "}{currency}
            </Button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {!scanned ? (
            <motion.div
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              {/* Camera Viewfinder Mockup */}
              <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden">
                {/* Grid overlay */}
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-white/10" />
                  ))}
                </div>

                {/* Scanning animation */}
                {isScanning && (
                  <motion.div
                    className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-violet-500 to-transparent"
                    initial={{ top: "10%" }}
                    animate={{ top: "90%" }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  />
                )}

                {/* Focus corners */}
                <div className="absolute inset-8">
                  <div className="absolute top-0 left-0 w-6 h-6 border-l-2 border-t-2 border-violet-400 rounded-tl-lg" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-r-2 border-t-2 border-violet-400 rounded-tr-lg" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-l-2 border-b-2 border-violet-400 rounded-bl-lg" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-r-2 border-b-2 border-violet-400 rounded-br-lg" />
                </div>

                {/* Center content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  {isScanning ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="h-8 w-8 text-violet-400" />
                      </motion.div>
                      <p className="text-white/80 text-sm">Analisando cardápio...</p>
                    </>
                  ) : (
                    <>
                      <Camera className="h-10 w-10 text-white/40" />
                      <p className="text-white/60 text-sm text-center px-4">
                        Aponte para o cardápio do restaurante
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Scan Button */}
              <Button
                className="w-full mt-4 bg-violet-600 hover:bg-violet-700"
                onClick={handleScan}
                disabled={isScanning}
              >
                <Camera className="h-4 w-4 mr-2" />
                {isScanning ? "Escaneando..." : "Escanear Cardápio"}
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* Results Header */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Languages className="h-4 w-4" />
                <span>Tradução automática • Preços em {targetCurrency}</span>
              </div>

              {/* Menu Items */}
              {mockMenuItems.map((item, index) => (
                <motion.div
                  key={item.original}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-3 rounded-xl bg-background/50 border border-border/30"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{item.translated}</p>
                      <p className="text-xs text-muted-foreground line-through">
                        {item.original}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">
                        {getCurrencySymbol(targetCurrency)} {convertPrice(item.priceUSD)}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        US$ {item.priceUSD.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Exchange Rate Info */}
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground bg-background/30 rounded-lg p-2">
                <DollarSign className="h-3 w-3" />
                Taxa: 1 USD = {exchangeRates[targetCurrency]} {targetCurrency}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};
