import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  WCWifiIcon,
  WCWifiOffIcon,
  WCDownloadIcon,
  WCCheckCircleIcon,
  WCClockIcon,
  WCQrCodeIcon,
  WCMapIcon,
  WCDocumentIcon,
  WCShieldIcon,
  WCLoaderIcon,
} from "@/components/icons";

interface OfflineItem {
  id: string;
  name: string;
  type: "ticket" | "map" | "document" | "insurance";
  icon: React.ReactNode;
  size: string;
  saved: boolean;
  lastSync?: string;
}

export const WorldCupOfflineMode = () => {
  const [isOffline, setIsOffline] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [items, setItems] = useState<OfflineItem[]>([
    {
      id: "ticket1",
      name: "Brasil vs França - QR Code",
      type: "ticket",
      icon: <WCQrCodeIcon className="h-5 w-5" />,
      size: "2.4 MB",
      saved: true,
      lastSync: "Há 2 horas",
    },
    {
      id: "ticket2",
      name: "Brasil vs Alemanha - QR Code",
      type: "ticket",
      icon: <WCQrCodeIcon className="h-5 w-5" />,
      size: "2.1 MB",
      saved: false,
    },
    {
      id: "map1",
      name: "Mapa do Setor - AT&T Stadium",
      type: "map",
      icon: <WCMapIcon className="h-5 w-5" />,
      size: "8.7 MB",
      saved: true,
      lastSync: "Há 1 dia",
    },
    {
      id: "map2",
      name: "Mapa do Setor - SoFi Stadium",
      type: "map",
      icon: <WCMapIcon className="h-5 w-5" />,
      size: "9.2 MB",
      saved: false,
    },
    {
      id: "doc1",
      name: "Passaporte (Cópia)",
      type: "document",
      icon: <WCDocumentIcon className="h-5 w-5" />,
      size: "1.8 MB",
      saved: true,
      lastSync: "Há 5 dias",
    },
    {
      id: "insurance",
      name: "Seguro Viagem - Apólice",
      type: "insurance",
      icon: <WCShieldIcon className="h-5 w-5" />,
      size: "3.2 MB",
      saved: true,
      lastSync: "Há 3 dias",
    },
  ]);

  const savedItems = items.filter((item) => item.saved);
  const totalSaved = savedItems.length;
  const totalItems = items.length;
  const storageUsed = savedItems.reduce(
    (acc, item) => acc + parseFloat(item.size),
    0
  );

  const handleDownload = async (itemId: string) => {
    setDownloading(itemId);
    // Simulate download
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, saved: true, lastSync: "Agora" }
          : item
      )
    );
    setDownloading(null);
  };

  const handleDownloadAll = async () => {
    const unsaved = items.filter((item) => !item.saved);
    for (const item of unsaved) {
      await handleDownload(item.id);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <div
              className={`p-1.5 rounded-lg ${
                isOffline
                  ? "bg-red-500/20"
                  : "bg-gradient-to-br from-cyan-500/20 to-blue-500/20"
              }`}
            >
              {isOffline ? (
                <WCWifiOffIcon className="h-4 w-4 text-red-400" />
              ) : (
                <WCWifiIcon className="h-4 w-4 text-cyan-400" />
              )}
            </div>
            Modo Estádio Offline
          </div>
          <Button
            variant={isOffline ? "destructive" : "outline"}
            size="sm"
            className="text-xs"
            onClick={() => setIsOffline(!isOffline)}
          >
            {isOffline ? "Offline" : "Online"}
          </Button>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Acesse seus documentos mesmo sem internet
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Status Banner */}
        <AnimatePresence mode="wait">
          {isOffline ? (
            <motion.div
              key="offline"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 rounded-lg bg-red-500/10 border border-red-500/30"
            >
              <div className="flex items-center gap-2">
                <WCWifiOffIcon className="h-4 w-4 text-red-400" />
                <div>
                  <p className="text-sm font-medium text-red-400">
                    Modo Offline Ativo
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {savedItems.length} itens disponíveis sem internet
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="online"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <WCWifiIcon className="h-4 w-4 text-emerald-400" />
                  <span className="text-sm font-medium text-emerald-400">
                    Conectado
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-7"
                  onClick={handleDownloadAll}
                  disabled={downloading !== null || totalSaved === totalItems}
                >
                  <WCDownloadIcon className="h-3 w-3 mr-1" />
                  Baixar Tudo
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Storage Info */}
        <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">
              Armazenamento Offline
            </span>
            <span className="text-xs font-medium">
              {storageUsed.toFixed(1)} MB usado
            </span>
          </div>
          <Progress value={(totalSaved / totalItems) * 100} className="h-2" />
          <p className="text-[10px] text-muted-foreground mt-1">
            {totalSaved} de {totalItems} itens salvos
          </p>
        </div>

        {/* Items List */}
        <div className="space-y-2">
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                item.saved
                  ? "bg-emerald-500/5 border border-emerald-500/20"
                  : "bg-muted/30 border border-border/50"
              }`}
            >
              <div
                className={`p-2 rounded-lg ${
                  item.saved
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span>{item.size}</span>
                  {item.lastSync && (
                    <>
                      <span>•</span>
                      <WCClockIcon className="h-3 w-3" />
                      <span>{item.lastSync}</span>
                    </>
                  )}
                </div>
              </div>
              {item.saved ? (
                <Badge className="bg-emerald-500/20 text-emerald-400 text-[10px]">
                  <WCCheckCircleIcon className="h-3 w-3 mr-1" />
                  Salvo
                </Badge>
              ) : downloading === item.id ? (
                <Button variant="ghost" size="sm" disabled className="h-8">
                  <WCLoaderIcon className="h-4 w-4 animate-spin" />
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8"
                  onClick={() => handleDownload(item.id)}
                  disabled={isOffline}
                >
                  <WCDownloadIcon className="h-4 w-4" />
                </Button>
              )}
            </motion.div>
          ))}
        </div>

        {/* Warning */}
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <p className="text-xs text-amber-400 font-medium">
            ⚠️ Dica de Sobrevivência
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">
            Baixe todos os documentos ANTES de ir ao estádio. A internet
            costuma falhar com 80.000 pessoas no mesmo local.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};