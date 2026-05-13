import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { KeyIcon } from "@/components/icons";

export const RedeemKeyDialog = () => {
  const [open, setOpen] = useState(false);
  const [keyCode, setKeyCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);

  const handleRedeem = async () => {
    if (!keyCode.trim()) {
      toast.error("Digite uma chave válida");
      return;
    }

    setRedeeming(true);
    try {
      const { data, error } = await supabase.rpc("apply_partnership_key", {
        p_key_code: keyCode.trim()
      });

      if (error) throw error;

      const result = data as { success: boolean; message: string };

      if (result.success) {
        toast.success("Chave resgatada com sucesso!", {
          description: "Você agora tem acesso Elite vitalício com todos os benefícios premium!",
          duration: 5000,
        });
        toast("🎉 Benefícios Ativados", {
          description: (
            <div className="mt-2 space-y-1 text-sm">
              <p>✅ Predições premium ilimitadas</p>
              <p>✅ Alertas em tempo real</p>
              <p>✅ Análises avançadas de IA</p>
              <p>✅ Suporte prioritário</p>
              <p>✅ Acesso vitalício garantido</p>
            </div>
          ),
          duration: 8000,
        });
        setOpen(false);
        setKeyCode("");
        // Recarregar página para atualizar permissões
        setTimeout(() => window.location.reload(), 2500);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error("Erro ao resgatar chave:", error);
      toast.error("Erro ao resgatar chave");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 w-full">
          <KeyIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Resgatar Chave</span>
          <span className="sm:hidden">Chave</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resgatar Chave de Parceria</DialogTitle>
          <DialogDescription>
            Digite a chave fornecida pelo administrador para obter acesso Elite vitalício
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="key">Chave de Parceria</Label>
            <Input
              id="key"
              placeholder="PARTNER-XXXX-XXXX-XXXX"
              value={keyCode}
              onChange={(e) => setKeyCode(e.target.value.toUpperCase())}
              className="font-mono"
            />
          </div>

          <div className="rounded-lg bg-muted p-4 space-y-2">
            <p className="text-sm font-medium">Benefícios do Acesso Elite:</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>✅ Acesso vitalício (para sempre)</li>
              <li>✅ Todas as predições premium</li>
              <li>✅ Alertas em tempo real</li>
              <li>✅ Análises avançadas</li>
              <li>✅ Suporte prioritário</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={redeeming}
          >
            Cancelar
          </Button>
          <Button onClick={handleRedeem} disabled={redeeming}>
            {redeeming ? "Resgatando..." : "Resgatar Chave"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};