import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useWorldCupTeams } from "@/hooks/useWorldCup";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  WCLockIcon,
  WCUnlockIcon,
  WCCalendarIcon,
  WorldCupTrophyIcon,
  WCStarIcon,
  WCUserIcon,
  WCMessageIcon,
  WCSparklesIcon,
  WCClockIcon,
} from "@/components/icons";

const WorldCupTimeCapsule = () => {
  const { user } = useAuth();
  const { data: teams } = useWorldCupTeams();
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [champion, setChampion] = useState("");
  const [topScorer, setTopScorer] = useState("");
  const [bestPlayer, setBestPlayer] = useState("");
  const [message, setMessage] = useState("");
  const [expectations, setExpectations] = useState("");

  const unlockDate = new Date("2026-07-19T23:59:59Z");
  const now = new Date();
  const isUnlocked = now >= unlockDate;
  const daysUntilUnlock = Math.ceil((unlockDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  // Fetch existing capsule from DB
  const { data: capsule, refetch } = useQuery({
    queryKey: ["worldcup-capsule", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("worldcup_time_capsules")
        .select("*, champion_team:worldcup_teams!worldcup_time_capsules_champion_prediction_id_fkey(name, flag_emoji, code)")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const handleCreateCapsule = async () => {
    if (!user || !champion) return;
    setIsSaving(true);
    try {
      const { error } = await supabase.from("worldcup_time_capsules").insert({
        user_id: user.id,
        champion_prediction_id: champion,
        top_scorer_prediction: topScorer || null,
        best_player_prediction: bestPlayer || null,
        personal_message: message || null,
        expectations: expectations || null,
        is_locked: true,
      });
      if (error) throw error;
      toast.success("Cápsula lacrada com sucesso!");
      setIsCreating(false);
      refetch();
    } catch (err) {
      toast.error("Erro ao criar cápsula");
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardContent className="p-6 text-center">
          <WCLockIcon className="h-12 w-12 mx-auto mb-4 text-primary/50" />
          <p className="text-muted-foreground">Faça login para criar sua Cápsula do Tempo</p>
        </CardContent>
      </Card>
    );
  }

  // Has capsule and locked
  if (capsule && !isUnlocked) {
    const teamData = capsule.champion_team as any;
    return (
      <Card className="border-primary/20 bg-gradient-to-br from-amber-500/10 to-transparent overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <WCLockIcon className="h-5 w-5 text-amber-500" />
            Sua Cápsula do Tempo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-6 rounded-xl bg-gradient-to-br from-amber-500/15 to-amber-600/5 border border-amber-500/20">
            <div className="text-center space-y-3">
              <WCLockIcon className="h-14 w-14 mx-auto text-amber-500" />
              <p className="text-lg font-medium text-amber-100">Cápsula Lacrada</p>
              <div className="flex items-center justify-center gap-2 text-amber-400">
                <WCClockIcon className="h-4 w-4" />
                <span className="font-mono text-xl">{daysUntilUnlock} dias</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Será desbloqueada após a final da Copa 2026
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
            <div className="p-2 rounded-lg bg-card/50">
              <WorldCupTrophyIcon className="h-4 w-4 mx-auto mb-1 text-amber-500" />
              {teamData ? `${teamData.flag_emoji} ${teamData.name}` : "Campeão"}
            </div>
            <div className="p-2 rounded-lg bg-card/50">
              <WCStarIcon className="h-4 w-4 mx-auto mb-1 text-amber-500" />
              {capsule.top_scorer_prediction || "Artilheiro"}
            </div>
            <div className="p-2 rounded-lg bg-card/50">
              <WCMessageIcon className="h-4 w-4 mx-auto mb-1 text-amber-500" />
              Mensagem
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Has capsule and unlocked
  if (capsule && isUnlocked) {
    return (
      <Card className="border-green-500/30 bg-gradient-to-br from-green-500/10 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <WCUnlockIcon className="h-5 w-5 text-green-500" />
            Cápsula Desbloqueada!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Suas previsões de antes da Copa:</p>
          {capsule.personal_message && (
            <div className="p-3 rounded-lg bg-card/50 border border-border/30">
              <p className="text-xs text-muted-foreground mb-1">Sua mensagem:</p>
              <p className="text-sm">{capsule.personal_message}</p>
            </div>
          )}
          {capsule.expectations && (
            <div className="p-3 rounded-lg bg-card/50 border border-border/30">
              <p className="text-xs text-muted-foreground mb-1">Expectativas:</p>
              <p className="text-sm">{capsule.expectations}</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // No capsule yet — create form
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <WCSparklesIcon className="h-5 w-5 text-primary" />
          Cápsula do Tempo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Registre suas previsões. Será lacrada e só abrirá após a final da Copa 2026!
        </p>

        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button className="w-full gap-2">
              <WCLockIcon className="h-4 w-4" />
              Criar Minha Cápsula
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <WCSparklesIcon className="h-5 w-5 text-primary" />
                Criar Cápsula do Tempo
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <WorldCupTrophyIcon className="h-4 w-4 text-amber-500" />
                  Quem será campeão?
                </label>
                <Select value={champion} onValueChange={setChampion}>
                  <SelectTrigger><SelectValue placeholder="Escolha o campeão" /></SelectTrigger>
                  <SelectContent>
                    {teams?.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.flag_emoji} {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <WCStarIcon className="h-4 w-4 text-amber-500" />
                  Artilheiro da Copa
                </label>
                <Input placeholder="Nome do jogador" value={topScorer} onChange={(e) => setTopScorer(e.target.value)} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <WCUserIcon className="h-4 w-4 text-amber-500" />
                  Melhor jogador da Copa
                </label>
                <Input placeholder="Nome do jogador" value={bestPlayer} onChange={(e) => setBestPlayer(e.target.value)} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <WCMessageIcon className="h-4 w-4 text-primary" />
                  Mensagem para você do futuro
                </label>
                <Textarea
                  placeholder="O que você quer dizer para si mesmo após a Copa?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Suas expectativas</label>
                <Textarea
                  placeholder="O que você espera dessa Copa?"
                  value={expectations}
                  onChange={(e) => setExpectations(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setIsCreating(false)}>
                  Cancelar
                </Button>
                <Button className="flex-1 gap-2" onClick={handleCreateCapsule} disabled={!champion || isSaving}>
                  <WCLockIcon className="h-4 w-4" />
                  {isSaving ? "Lacrando..." : "Lacrar Cápsula"}
                </Button>
              </div>

              <p className="text-xs text-center text-muted-foreground">
                Uma vez lacrada, você só poderá abrir após 19/07/2026
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default WorldCupTimeCapsule;
