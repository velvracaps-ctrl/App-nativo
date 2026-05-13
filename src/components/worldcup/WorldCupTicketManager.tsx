import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  WCTicketIcon,
  WCQrCodeIcon,
  WCSendIcon,
  WCDownloadIcon,
  WCShieldIcon,
  WCAlertIcon,
  WCUsersIcon,
  WCChevronRightIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface TicketInfo {
  id: string;
  match: string;
  homeTeam: { name: string; flag: string };
  awayTeam: { name: string; flag: string };
  date: string;
  time: string;
  venue: string;
  section: string;
  row: string;
  seat: string;
  gate: string;
  orderId: string;
  status: "valid" | "used" | "transferred";
  holder: string;
  savedOffline: boolean;
}

const mockTickets: TicketInfo[] = [
  {
    id: "1",
    match: "Quartas de Final",
    homeTeam: { name: "Brasil", flag: "🇧🇷" },
    awayTeam: { name: "França", flag: "🇫🇷" },
    date: "2026-07-04",
    time: "16:00",
    venue: "AT&T Stadium",
    section: "C112",
    row: "15",
    seat: "8",
    gate: "A",
    orderId: "FIFA-2026-QF3-7849231",
    status: "valid",
    holder: "João Silva",
    savedOffline: true,
  },
  {
    id: "2",
    match: "Fase de Grupos",
    homeTeam: { name: "Brasil", flag: "🇧🇷" },
    awayTeam: { name: "Alemanha", flag: "🇩🇪" },
    date: "2026-06-20",
    time: "13:00",
    venue: "SoFi Stadium",
    section: "B205",
    row: "22",
    seat: "14",
    gate: "E",
    orderId: "FIFA-2026-GS12-3892741",
    status: "valid",
    holder: "João Silva",
    savedOffline: false,
  },
];

const groupMembers = [
  { id: "1", name: "Maria Santos", email: "maria@email.com" },
  { id: "2", name: "Pedro Costa", email: "pedro@email.com" },
  { id: "3", name: "Ana Oliveira", email: "ana@email.com" },
];

export const WorldCupTicketManager = () => {
  const [tickets] = useState<TicketInfo[]>(mockTickets);
  const [selectedTicket, setSelectedTicket] = useState<TicketInfo | null>(null);
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferTo, setTransferTo] = useState("");

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500/20 to-yellow-500/20">
              <WCTicketIcon className="h-4 w-4 text-amber-400" />
            </div>
            Gestor de Ingressos
          </div>
          <Badge className="text-xs bg-emerald-500/20 text-emerald-400">
            {tickets.length} ingresso(s)
          </Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Centralize e gerencie todos os seus ingressos
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Anti-Fraud Notice */}
        <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
          <div className="flex items-center gap-2">
            <WCShieldIcon className="h-4 w-4 text-primary" />
            <span className="text-xs text-primary font-medium">
              Proteção Anti-Golpe Ativa
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            QR Codes são validados em tempo real com a FIFA
          </p>
        </div>

        {/* Tickets List */}
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Dialog key={ticket.id}>
              <DialogTrigger asChild>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="p-4 rounded-xl bg-gradient-to-r from-muted/50 to-muted/30 border border-border/50 hover:border-primary/30 transition-all cursor-pointer"
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge variant="outline" className="text-[10px] mb-2">
                        {ticket.match}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{ticket.homeTeam.flag}</span>
                        <span className="font-semibold">vs</span>
                        <span className="text-xl">{ticket.awayTeam.flag}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDate(ticket.date)} • {ticket.time}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ticket.venue}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge
                        className={
                          ticket.status === "valid"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : ticket.status === "transferred"
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {ticket.status === "valid" && "Válido"}
                        {ticket.status === "used" && "Usado"}
                        {ticket.status === "transferred" && "Transferido"}
                      </Badge>
                      {ticket.savedOffline && (
                        <div className="flex items-center gap-1 mt-2 text-[10px] text-emerald-400">
                          <WCDownloadIcon className="h-3 w-3" />
                          Salvo offline
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-muted-foreground">
                        Portão <span className="text-foreground font-medium">{ticket.gate}</span>
                      </span>
                      <span className="text-muted-foreground">
                        Seção <span className="text-foreground font-medium">{ticket.section}</span>
                      </span>
                      <span className="text-muted-foreground">
                        Fil. <span className="text-foreground font-medium">{ticket.row}</span>
                      </span>
                      <span className="text-muted-foreground">
                        Ass. <span className="text-foreground font-medium">{ticket.seat}</span>
                      </span>
                    </div>
                    <WCChevronRightIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                </motion.div>
              </DialogTrigger>

              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <WCTicketIcon className="h-5 w-5 text-primary" />
                    Detalhes do Ingresso
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                  {/* QR Code */}
                  <div className="p-6 rounded-xl bg-white flex items-center justify-center">
                    <div className="text-center">
                      <WCQrCodeIcon className="h-32 w-32 text-black mx-auto" />
                      <p className="text-xs text-black/60 mt-2 font-mono">
                        {ticket.orderId}
                      </p>
                    </div>
                  </div>

                  {/* Match Info */}
                  <div className="p-4 rounded-lg bg-muted/30 space-y-2">
                    <div className="flex items-center justify-center gap-4">
                      <div className="text-center">
                        <span className="text-3xl">{ticket.homeTeam.flag}</span>
                        <p className="text-xs mt-1">{ticket.homeTeam.name}</p>
                      </div>
                      <span className="text-lg font-bold text-muted-foreground">vs</span>
                      <div className="text-center">
                        <span className="text-3xl">{ticket.awayTeam.flag}</span>
                        <p className="text-xs mt-1">{ticket.awayTeam.name}</p>
                      </div>
                    </div>
                    <div className="text-center text-xs text-muted-foreground">
                      {formatDate(ticket.date)} • {ticket.time}
                    </div>
                    <div className="text-center text-xs font-medium">
                      {ticket.venue}
                    </div>
                  </div>

                  {/* Seat Details */}
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-muted/50">
                      <p className="text-[10px] text-muted-foreground">Portão</p>
                      <p className="font-bold">{ticket.gate}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/50">
                      <p className="text-[10px] text-muted-foreground">Seção</p>
                      <p className="font-bold">{ticket.section}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/50">
                      <p className="text-[10px] text-muted-foreground">Fileira</p>
                      <p className="font-bold">{ticket.row}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/50">
                      <p className="text-[10px] text-muted-foreground">Assento</p>
                      <p className="font-bold">{ticket.seat}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 gap-2">
                      <WCDownloadIcon className="h-4 w-4" />
                      Salvar Offline
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 gap-2"
                      onClick={() => setShowTransfer(true)}
                    >
                      <WCSendIcon className="h-4 w-4" />
                      Transferir
                    </Button>
                  </div>

                  {/* Transfer Section */}
                  <AnimatePresence>
                    {showTransfer && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-3 pt-3 border-t border-border/50"
                      >
                        <h4 className="text-sm font-medium flex items-center gap-2">
                          <WCUsersIcon className="h-4 w-4" />
                          Transferir para
                        </h4>
                        <div className="space-y-2">
                          {groupMembers.map((member) => (
                            <Button
                              key={member.id}
                              variant="outline"
                              className="w-full justify-between"
                              onClick={() => setTransferTo(member.email)}
                            >
                              <span>{member.name}</span>
                              <span className="text-xs text-muted-foreground">
                                {member.email}
                              </span>
                            </Button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Ou digite um e-mail..."
                            value={transferTo}
                            onChange={(e) => setTransferTo(e.target.value)}
                          />
                          <Button disabled={!transferTo}>
                            <WCSendIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </div>

        {/* Offline Warning */}
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <div className="flex items-start gap-2">
            <WCAlertIcon className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-amber-400">
                Dica Anti-Pânico
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Salve seus ingressos offline antes de ir ao estádio. A internet pode falhar na entrada!
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
