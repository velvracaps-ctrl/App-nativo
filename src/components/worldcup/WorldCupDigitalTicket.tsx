import { useState } from "react";
import { motion } from "framer-motion";
import { 
  WCTicketIcon,
  WCQrCodeIcon,
  WCPinIcon,
  WCClockIcon,
  WCChevronRightIcon,
  WCSparklesIcon
} from "@/components/icons/WorldCupIcons";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const mockTickets = [
  {
    id: "1",
    match: "Brasil vs França",
    date: "2026-06-20",
    time: "16:00",
    venue: "Hard Rock Stadium",
    city: "Miami, FL",
    gate: "A",
    section: "124",
    row: "12",
    seat: "8",
    status: "confirmed",
  },
  {
    id: "2",
    match: "Brasil vs Alemanha",
    date: "2026-06-25",
    time: "19:00",
    venue: "AT&T Stadium",
    city: "Dallas, TX",
    gate: "C",
    section: "215",
    row: "5",
    seat: "14",
    status: "pending",
  },
];

export const WorldCupDigitalTicket = () => {
  const [selectedTicket, setSelectedTicket] = useState(mockTickets[0]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
  };

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 border-border/50 overflow-hidden">
      <CardContent className="p-0">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-primary/20 to-amber-500/20 border-b border-border/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/20">
                <WCTicketIcon className="h-4 w-4 text-amber-400" />
              </div>
              <h3 className="font-semibold text-foreground">Carteira Digital</h3>
            </div>
            <Badge variant="outline" className="text-xs border-amber-500/30 text-amber-400">
              {mockTickets.length} ingressos
            </Badge>
          </div>
        </div>

        {/* Main Ticket Display */}
        <div className="p-4">
          <motion.div
            className="relative bg-gradient-to-br from-primary/10 via-card to-amber-500/10 rounded-2xl border border-primary/20 overflow-hidden"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            {/* Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 via-primary to-red-500" />
            <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-background rounded-full" />
            <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-background rounded-full" />

            <div className="p-4 flex gap-4">
              {/* QR Code Section */}
              <Dialog>
                <DialogTrigger asChild>
                  <motion.div
                    className="flex-shrink-0 w-24 h-24 bg-white rounded-xl flex items-center justify-center cursor-pointer relative overflow-hidden"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/5" />
                    <WCQrCodeIcon className="h-16 w-16 text-gray-900" />
                    <div className="absolute bottom-1 right-1">
                      <WCSparklesIcon className="h-3 w-3 text-amber-500" />
                    </div>
                  </motion.div>
                </DialogTrigger>
                <DialogContent className="max-w-xs">
                  <DialogHeader>
                    <DialogTitle className="text-center">Ingresso Digital</DialogTitle>
                  </DialogHeader>
                  <div className="flex flex-col items-center gap-4 p-4">
                    <div className="w-48 h-48 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                      <WCQrCodeIcon className="h-40 w-40 text-gray-900" />
                    </div>
                    <p className="text-sm text-muted-foreground text-center">
                      Apresente este QR Code na entrada do estádio
                    </p>
                    <div className="text-center">
                      <p className="font-bold text-lg">{selectedTicket.match}</p>
                      <p className="text-sm text-muted-foreground">
                        Portão {selectedTicket.gate} • Seção {selectedTicket.section} • 
                        Fileira {selectedTicket.row} • Assento {selectedTicket.seat}
                      </p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Ticket Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-bold text-foreground truncate">
                      {selectedTicket.match}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <WCPinIcon className="h-3 w-3" />
                      {selectedTicket.venue}
                    </p>
                  </div>
                  <Badge
                    variant={selectedTicket.status === "confirmed" ? "default" : "secondary"}
                    className="text-[10px]"
                  >
                    {selectedTicket.status === "confirmed" ? "Confirmado" : "Pendente"}
                  </Badge>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <WCClockIcon className="h-3 w-3" />
                    {formatDate(selectedTicket.date)} • {selectedTicket.time}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { label: "Portão", value: selectedTicket.gate },
                    { label: "Seção", value: selectedTicket.section },
                    { label: "Fileira", value: selectedTicket.row },
                    { label: "Assento", value: selectedTicket.seat },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="bg-background/50 rounded-lg p-1.5"
                    >
                      <p className="text-[10px] text-muted-foreground">{item.label}</p>
                      <p className="font-bold text-sm text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Other Tickets */}
          <div className="mt-4 space-y-2">
            <p className="text-xs text-muted-foreground font-medium">Outros ingressos</p>
            {mockTickets.slice(1).map((ticket) => (
              <Button
                key={ticket.id}
                variant="ghost"
                className="w-full justify-between h-auto py-2 px-3"
                onClick={() => setSelectedTicket(ticket)}
              >
                <div className="flex items-center gap-2">
                  <WCTicketIcon className="h-4 w-4 text-primary" />
                  <div className="text-left">
                    <p className="text-sm font-medium">{ticket.match}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(ticket.date)} • {ticket.city}
                    </p>
                  </div>
                </div>
                <WCChevronRightIcon className="h-4 w-4 text-muted-foreground" />
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

