import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import {
  WCUsersIcon,
  WCPinIcon,
  WCCalendarIcon,
  WCClockIcon,
  WCPlusIcon,
  WCChevronRightIcon,
  WCHeartIcon,
  WCMessageIcon,
  WCShareIcon,
} from "@/components/icons";

interface Meetup {
  id: string;
  organizerId: string;
  organizerName: string;
  organizerAvatar?: string;
  teamFlag: string;
  teamName: string;
  matchInfo: string;
  city: string;
  venueName: string;
  venueAddress: string;
  date: string;
  time: string;
  maxAttendees: number;
  currentAttendees: number;
  description: string;
  isJoined: boolean;
}

// Mock data
const MOCK_MEETUPS: Meetup[] = [
  {
    id: "1",
    organizerId: "u1",
    organizerName: "Carlos Silva",
    organizerAvatar: "",
    teamFlag: "🇧🇷",
    teamName: "Brasil",
    matchInfo: "Brasil vs México - Fase de Grupos",
    city: "Los Angeles",
    venueName: "Brazilian Sports Bar",
    venueAddress: "123 Main St, Los Angeles, CA",
    date: "15/06/2026",
    time: "18:00",
    maxAttendees: 50,
    currentAttendees: 32,
    description: "Venha torcer pelo Brasil com a gente! Cerveja gelada e muito samba! 🎉",
    isJoined: false,
  },
  {
    id: "2",
    organizerId: "u2",
    organizerName: "Maria Santos",
    organizerAvatar: "",
    teamFlag: "🇧🇷",
    teamName: "Brasil",
    matchInfo: "Brasil vs Alemanha - Oitavas",
    city: "New York",
    venueName: "Times Square Brazilian Grill",
    venueAddress: "456 Broadway, New York, NY",
    date: "28/06/2026",
    time: "15:00",
    maxAttendees: 80,
    currentAttendees: 67,
    description: "Encontro oficial da torcida brasileira em NY! Vamos fazer história! 🏆",
    isJoined: true,
  },
  {
    id: "3",
    organizerId: "u3",
    organizerName: "João Oliveira",
    organizerAvatar: "",
    teamFlag: "🇦🇷",
    teamName: "Argentina",
    matchInfo: "Argentina vs França - Semi Final",
    city: "Miami",
    venueName: "South Beach Arena Bar",
    venueAddress: "789 Ocean Dr, Miami, FL",
    date: "09/07/2026",
    time: "20:00",
    maxAttendees: 100,
    currentAttendees: 89,
    description: "El clásico! Venham ver Messi brilhar mais uma vez! 🌟",
    isJoined: false,
  },
];

const HOST_CITIES = [
  "Los Angeles", "New York", "Miami", "Dallas", "Houston",
  "Atlanta", "Philadelphia", "Seattle", "San Francisco", "Boston",
  "Toronto", "Vancouver", "Mexico City", "Guadalajara", "Monterrey",
];

const MeetupCard = ({ meetup, onJoin }: { meetup: Meetup; onJoin: (id: string) => void }) => {
  const spotsLeft = meetup.maxAttendees - meetup.currentAttendees;
  const fillPercentage = (meetup.currentAttendees / meetup.maxAttendees) * 100;

  return (
    <motion.div
      className="p-4 rounded-xl bg-card/50 border border-white/5 space-y-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{meetup.teamFlag}</span>
          <div>
            <p className="font-medium">{meetup.matchInfo}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <WCPinIcon className="h-3 w-3" />
              {meetup.city}
            </div>
          </div>
        </div>
        {meetup.isJoined && (
          <Badge className="bg-green-600">Confirmado</Badge>
        )}
      </div>

      {/* Venue info */}
      <div className="p-3 rounded-lg bg-muted/30 space-y-1">
        <p className="font-medium text-sm">{meetup.venueName}</p>
        <p className="text-xs text-muted-foreground">{meetup.venueAddress}</p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <WCCalendarIcon className="h-3 w-3" />
            {meetup.date}
          </span>
          <span className="flex items-center gap-1">
            <WCClockIcon className="h-3 w-3" />
            {meetup.time}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground">{meetup.description}</p>

      {/* Organizer */}
      <div className="flex items-center gap-2">
        <Avatar className="h-6 w-6">
          <AvatarImage src={meetup.organizerAvatar} />
          <AvatarFallback>{meetup.organizerName[0]}</AvatarFallback>
        </Avatar>
        <span className="text-xs text-muted-foreground">
          Organizado por <span className="text-foreground">{meetup.organizerName}</span>
        </span>
      </div>

      {/* Capacity bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">
            {meetup.currentAttendees} confirmados
          </span>
          <span className={spotsLeft < 10 ? "text-amber-400" : "text-muted-foreground"}>
            {spotsLeft} vagas restantes
          </span>
        </div>
        <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              fillPercentage > 80 ? "bg-amber-500" : "bg-primary"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${fillPercentage}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {meetup.isJoined ? (
          <>
            <Button variant="secondary" className="flex-1 gap-1" size="sm">
              <WCMessageIcon className="h-4 w-4" />
              Chat do Grupo
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <WCShareIcon className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <>
            <Button 
              className="flex-1 gap-1" 
              size="sm"
              onClick={() => onJoin(meetup.id)}
              disabled={spotsLeft === 0}
            >
              <WCUsersIcon className="h-4 w-4" />
              {spotsLeft === 0 ? "Lotado" : "Participar"}
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <WCHeartIcon className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </motion.div>
  );
};

const WorldCupFanMeetups = () => {
  const { user } = useAuth();
  const [meetups, setMeetups] = useState(MOCK_MEETUPS);
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [isCreating, setIsCreating] = useState(false);

  const filteredMeetups = selectedCity === "all"
    ? meetups
    : meetups.filter(m => m.city === selectedCity);

  const handleJoin = (meetupId: string) => {
    setMeetups(meetups.map(m => 
      m.id === meetupId 
        ? { ...m, isJoined: true, currentAttendees: m.currentAttendees + 1 }
        : m
    ));
  };

  const myMeetups = meetups.filter(m => m.isJoined);

  return (
    <Card className="border-pink-500/20 bg-gradient-to-br from-pink-500/5 to-transparent">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <WCUsersIcon className="h-5 w-5 text-pink-400" />
            Fan Meetups
          </CardTitle>
          <Badge variant="secondary">{meetups.length} encontros</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* My meetups summary */}
        {myMeetups.length > 0 && (
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-green-500/20">
                  <WCUsersIcon className="h-4 w-4 text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-medium">Seus Encontros</p>
                  <p className="text-xs text-muted-foreground">
                    {myMeetups.length} confirmado(s)
                  </p>
                </div>
              </div>
              <WCChevronRightIcon className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        )}

        {/* City filter */}
        <div className="flex gap-2">
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger className="flex-1">
              <WCPinIcon className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filtrar por cidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as cidades</SelectItem>
              {HOST_CITIES.map((city) => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Meetups list */}
        <div className="space-y-3">
          {filteredMeetups.map((meetup) => (
            <MeetupCard key={meetup.id} meetup={meetup} onJoin={handleJoin} />
          ))}
        </div>

        {filteredMeetups.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <WCUsersIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">Nenhum encontro nesta cidade ainda</p>
            <p className="text-xs">Seja o primeiro a organizar!</p>
          </div>
        )}

        {/* Create meetup button */}
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full gap-2">
              <WCPlusIcon className="h-4 w-4" />
              Criar Encontro
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <WCUsersIcon className="h-5 w-5 text-pink-400" />
                Criar Encontro de Torcida
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Selecione a partida</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Escolha o jogo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="m1">🇧🇷 Brasil vs 🇲🇽 México - 15/06</SelectItem>
                    <SelectItem value="m2">🇦🇷 Argentina vs 🇺🇸 EUA - 16/06</SelectItem>
                    <SelectItem value="m3">🇫🇷 França vs 🇩🇪 Alemanha - 17/06</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Cidade</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Onde será o encontro?" />
                  </SelectTrigger>
                  <SelectContent>
                    {HOST_CITIES.map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Local</label>
                <Input placeholder="Nome do bar/restaurante" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Endereço</label>
                <Input placeholder="Endereço completo" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Horário</label>
                  <Input type="time" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Máx. pessoas</label>
                  <Input type="number" placeholder="50" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Descrição</label>
                <Textarea 
                  placeholder="Conte um pouco sobre o encontro..."
                  rows={3}
                />
              </div>

              <Button className="w-full gap-2">
                <WCPlusIcon className="h-4 w-4" />
                Criar Encontro
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Tips */}
        <p className="text-xs text-center text-muted-foreground">
          🌍 Encontre brasileiros em qualquer cidade-sede!
        </p>
      </CardContent>
    </Card>
  );
};

export default WorldCupFanMeetups;