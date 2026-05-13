import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  WCFolderLockIcon,
  WCFileTextIcon,
  WCUploadIcon,
  WCShieldIcon,
  WCQrCodeIcon,
  WCHeartIcon,
  WCPhoneIcon,
  WCUserIcon,
  WCAlertIcon,
  WCCheckIcon,
  WCEyeIcon,
  WCEyeOffIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const mockDocuments = [
  { id: "1", name: "Passaporte", type: "passport", status: "verified", expiry: "2028-05-15" },
  { id: "2", name: "Visto Americano (B1/B2)", type: "visa", status: "verified", expiry: "2030-01-20" },
  { id: "3", name: "ESTA", type: "esta", status: "pending", expiry: "2026-06-10" },
  { id: "4", name: "Seguro Viagem", type: "insurance", status: "verified", expiry: "2026-07-30" },
];

const mockEmergencyInfo = {
  name: "João Silva",
  bloodType: "O+",
  allergies: ["Penicilina", "Frutos do Mar"],
  conditions: ["Nenhuma"],
  emergencyContact: {
    name: "Maria Silva",
    phone: "+55 11 99999-9999",
    relation: "Esposa",
  },
};

export const WorldCupDocumentVault = () => {
  const [showPanicMode, setShowPanicMode] = useState(false);
  const [pin, setPin] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);

  const handleUnlock = () => {
    if (pin === "1234") {
      setIsUnlocked(true);
      setShowDocuments(true);
    }
  };

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case "passport":
        return "🛂";
      case "visa":
        return "🇺🇸";
      case "esta":
        return "✈️";
      case "insurance":
        return "🏥";
      default:
        return "📄";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified":
        return "text-green-400 bg-green-500/20";
      case "pending":
        return "text-yellow-400 bg-yellow-500/20";
      case "expired":
        return "text-red-400 bg-red-500/20";
      default:
        return "text-gray-400 bg-gray-500/20";
    }
  };

  return (
    <>
      <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-indigo-500/20">
            <WCFolderLockIcon className="h-4 w-4 text-indigo-400" />
            </div>
            Cofre de Documentos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Unlock Section */}
          {!isUnlocked ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-background/50 border border-border/30 text-center">
                <WCShieldIcon className="h-12 w-12 text-indigo-400 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-4">
                  Seus documentos estão protegidos. Digite o PIN para acessar.
                </p>
                <div className="flex gap-2 justify-center mb-4">
                  <Input
                    type="password"
                    placeholder="PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-32 text-center text-lg tracking-widest"
                    maxLength={4}
                  />
                </div>
                <Button onClick={handleUnlock} className="w-full max-w-[200px]">
                  <WCFolderLockIcon className="h-4 w-4 mr-2" />
                  Desbloquear
                </Button>
                <p className="text-[10px] text-muted-foreground mt-2">
                  Demo: use PIN 1234
                </p>
              </div>
            </div>
          ) : (
            <AnimatePresence>
              {showDocuments && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  {/* Documents List */}
                  {mockDocuments.map((doc, index) => (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-background/50 border border-border/30"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{getDocumentIcon(doc.type)}</span>
                        <div>
                          <p className="font-medium text-foreground">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Válido até: {new Date(doc.expiry).toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                      </div>
                      <Badge className={`text-xs ${getStatusColor(doc.status)}`}>
                        {doc.status === "verified" ? (
                          <>
                            <WCCheckIcon className="h-3 w-3 mr-1" /> OK
                          </>
                        ) : (
                          <>Pendente</>
                        )}
                      </Badge>
                    </motion.div>
                  ))}

                  {/* Upload Button */}
                  <Button variant="outline" className="w-full border-dashed">
                    <WCUploadIcon className="h-4 w-4 mr-2" />
                    Adicionar Documento
                  </Button>

                  {/* Lock Button */}
                  <Button
                    variant="ghost"
                    className="w-full text-muted-foreground"
                    onClick={() => {
                      setIsUnlocked(false);
                      setShowDocuments(false);
                      setPin("");
                    }}
                  >
                    <WCEyeOffIcon className="h-4 w-4 mr-2" />
                    Bloquear Cofre
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* Panic Mode Button */}
          <Button
            variant="destructive"
            className="w-full bg-red-600 hover:bg-red-700"
            onClick={() => setShowPanicMode(true)}
          >
            <WCAlertIcon className="h-4 w-4 mr-2" />
            Modo Pânico / Emergência
          </Button>
        </CardContent>
      </Card>

      {/* Panic Mode Dialog */}
      <Dialog open={showPanicMode} onOpenChange={setShowPanicMode}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-400">
              <WCAlertIcon className="h-5 w-5" />
              EMERGÊNCIA
            </DialogTitle>
          </DialogHeader>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="space-y-4"
          >
            {/* Large QR Code */}
            <div className="flex flex-col items-center">
              <div className="w-48 h-48 bg-white rounded-2xl flex items-center justify-center shadow-lg mb-4">
                <WCQrCodeIcon className="h-40 w-40 text-gray-900" />
              </div>
              <p className="text-xs text-muted-foreground text-center">
                Escaneie para ver informações médicas de emergência
              </p>
            </div>

            {/* Emergency Info Card */}
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 space-y-3">
              <div className="flex items-center gap-2">
                <WCUserIcon className="h-4 w-4 text-red-400" />
                <span className="font-bold text-foreground">{mockEmergencyInfo.name}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] text-muted-foreground">Tipo Sanguíneo</p>
                  <p className="font-bold text-lg text-red-400">{mockEmergencyInfo.bloodType}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground">Alergias</p>
                  <p className="text-sm text-foreground">
                    {mockEmergencyInfo.allergies.join(", ")}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-red-500/20">
                <p className="text-[10px] text-muted-foreground mb-1">Contato de Emergência (ICE)</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">
                      {mockEmergencyInfo.emergencyContact.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {mockEmergencyInfo.emergencyContact.relation}
                    </p>
                  </div>
                  <Button size="sm" className="bg-green-600 hover:bg-green-700">
                    <WCPhoneIcon className="h-4 w-4 mr-1" />
                    Ligar
                  </Button>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowPanicMode(false)}
            >
              Fechar
            </Button>
          </motion.div>
        </DialogContent>
      </Dialog>
    </>
  );
};
