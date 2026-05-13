import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Package, Ruler, CheckCircle2, XCircle, AlertTriangle, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface StadiumLimit {
  name: string;
  width: number; // inches
  height: number; // inches
  depth: number; // inches
}

const stadiumLimits: Record<string, StadiumLimit> = {
  sofi: { name: "SoFi Stadium", width: 12, height: 12, depth: 6 },
  att: { name: "AT&T Stadium", width: 14, height: 14, depth: 6 },
  metlife: { name: "MetLife Stadium", width: 12, height: 12, depth: 6 },
  arrowhead: { name: "Arrowhead Stadium", width: 12, height: 12, depth: 6 },
};

export const WorldCupClearBagChecker = () => {
  const [selectedStadium, setSelectedStadium] = useState<keyof typeof stadiumLimits>("sofi");
  const [showCamera, setShowCamera] = useState(false);
  const [bagDimensions, setBagDimensions] = useState({
    width: 10,
    height: 10,
    depth: 4,
  });
  const [checkResult, setCheckResult] = useState<"pass" | "fail" | null>(null);

  const limits = stadiumLimits[selectedStadium];

  const checkBag = () => {
    const passes =
      bagDimensions.width <= limits.width &&
      bagDimensions.height <= limits.height &&
      bagDimensions.depth <= limits.depth;
    setCheckResult(passes ? "pass" : "fail");
  };

  const cmToInches = (cm: number) => (cm / 2.54).toFixed(1);
  const inchesToCm = (inches: number) => (inches * 2.54).toFixed(1);

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20">
              <Package className="h-4 w-4 text-purple-400" />
            </div>
            Clear Bag Checker
          </div>
          <Badge variant="outline" className="text-xs">
            FIFA Policy
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Verifique se sua bolsa passa nas regras do estádio
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Stadium Selector */}
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(stadiumLimits).map(([key, stadium]) => (
            <Button
              key={key}
              variant={selectedStadium === key ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() => {
                setSelectedStadium(key as keyof typeof stadiumLimits);
                setCheckResult(null);
              }}
            >
              {stadium.name}
            </Button>
          ))}
        </div>

        {/* Stadium Limits */}
        <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
          <h4 className="text-xs font-medium flex items-center gap-2 mb-2">
            <Ruler className="h-3 w-3" />
            Limites para {limits.name}
          </h4>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded bg-muted/50">
              <p className="text-[10px] text-muted-foreground">Largura</p>
              <p className="text-sm font-bold">{limits.width}"</p>
              <p className="text-[10px] text-muted-foreground">
                ({inchesToCm(limits.width)} cm)
              </p>
            </div>
            <div className="p-2 rounded bg-muted/50">
              <p className="text-[10px] text-muted-foreground">Altura</p>
              <p className="text-sm font-bold">{limits.height}"</p>
              <p className="text-[10px] text-muted-foreground">
                ({inchesToCm(limits.height)} cm)
              </p>
            </div>
            <div className="p-2 rounded bg-muted/50">
              <p className="text-[10px] text-muted-foreground">Profund.</p>
              <p className="text-sm font-bold">{limits.depth}"</p>
              <p className="text-[10px] text-muted-foreground">
                ({inchesToCm(limits.depth)} cm)
              </p>
            </div>
          </div>
        </div>

        {/* Camera Mockup */}
        <AnimatePresence>
          {showCamera ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative h-48 rounded-xl bg-black overflow-hidden"
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Camera className="h-12 w-12 text-white/30 mx-auto mb-2" />
                  <p className="text-sm text-white/50">Câmera simulada</p>
                  <p className="text-xs text-white/30 mt-1">
                    Posicione sua bolsa no quadro
                  </p>
                </div>
              </div>
              
              {/* Measurement Overlay */}
              <div className="absolute inset-4 border-2 border-dashed border-primary/50 rounded-lg">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-primary">
                  {limits.width}" / {inchesToCm(limits.width)}cm
                </div>
                <div className="absolute -right-12 top-1/2 -translate-y-1/2 text-xs text-primary rotate-90">
                  {limits.height}"
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                className="absolute bottom-4 left-1/2 -translate-x-1/2"
                onClick={() => setShowCamera(false)}
              >
                Fechar Câmera
              </Button>
            </motion.div>
          ) : (
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => setShowCamera(true)}
            >
              <Camera className="h-4 w-4" />
              Abrir Câmera AR (Mockup)
            </Button>
          )}
        </AnimatePresence>

        {/* Manual Input */}
        <div className="space-y-4">
          <h4 className="text-xs font-medium">Ou digite as medidas:</h4>

          <div className="space-y-4">
            {/* Width */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Largura (polegadas)</Label>
                <span className="text-sm font-bold text-primary">
                  {bagDimensions.width}"
                </span>
              </div>
              <Slider
                value={[bagDimensions.width]}
                onValueChange={(value) =>
                  setBagDimensions((prev) => ({ ...prev, width: value[0] }))
                }
                min={1}
                max={20}
                step={0.5}
              />
            </div>

            {/* Height */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Altura (polegadas)</Label>
                <span className="text-sm font-bold text-primary">
                  {bagDimensions.height}"
                </span>
              </div>
              <Slider
                value={[bagDimensions.height]}
                onValueChange={(value) =>
                  setBagDimensions((prev) => ({ ...prev, height: value[0] }))
                }
                min={1}
                max={20}
                step={0.5}
              />
            </div>

            {/* Depth */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Profundidade (polegadas)</Label>
                <span className="text-sm font-bold text-primary">
                  {bagDimensions.depth}"
                </span>
              </div>
              <Slider
                value={[bagDimensions.depth]}
                onValueChange={(value) =>
                  setBagDimensions((prev) => ({ ...prev, depth: value[0] }))
                }
                min={1}
                max={10}
                step={0.5}
              />
            </div>
          </div>

          <Button className="w-full gap-2" onClick={checkBag}>
            <Ruler className="h-4 w-4" />
            Verificar Bolsa
          </Button>
        </div>

        {/* Result */}
        <AnimatePresence>
          {checkResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className={`p-4 rounded-xl text-center ${
                checkResult === "pass"
                  ? "bg-emerald-500/20 border border-emerald-500/30"
                  : "bg-red-500/20 border border-red-500/30"
              }`}
            >
              {checkResult === "pass" ? (
                <>
                  <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
                  <p className="font-medium text-emerald-400">
                    ✅ Sua bolsa passa!
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Dentro dos limites de {limits.name}
                  </p>
                </>
              ) : (
                <>
                  <XCircle className="h-10 w-10 text-red-400 mx-auto mb-2" />
                  <p className="font-medium text-red-400">
                    ❌ Bolsa muito grande!
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Excede os limites. Você pode ser barrado na entrada.
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Info */}
        <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground">
              <p>
                A <span className="text-blue-400">Clear Bag Policy</span> exige
                bolsas transparentes em todos os estádios da Copa 2026.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
