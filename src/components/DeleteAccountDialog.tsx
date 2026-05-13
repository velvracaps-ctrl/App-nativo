import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { LoaderIcon } from "@/components/icons";

/**
 * Exclusão de conta in-app — obrigatório pela App Store (Guideline 5.1.1(v)).
 * Confirma com texto literal antes de chamar a edge function delete-account.
 */
export const DeleteAccountDialog = () => {
  const { signOut } = useAuth();
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const isValid = confirmText.trim().toUpperCase() === "EXCLUIR";

  const handleDelete = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("delete-account");
      if (error || (data as { error?: string })?.error) {
        throw new Error(error?.message ?? (data as { error?: string })?.error ?? "Falha ao excluir");
      }
      toast.success("Conta excluída com sucesso");
      setOpen(false);
      await signOut();
      window.location.replace("/");
    } catch (e) {
      toast.error("Erro ao excluir conta", {
        description: (e as Error).message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive justify-start">
          Excluir minha conta
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir conta permanentemente</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação é <strong>irreversível</strong>. Todos os seus dados, palpites,
            histórico, badges e assinaturas associadas serão apagados em definitivo.
            <br /><br />
            Para confirmar, digite <strong>EXCLUIR</strong> abaixo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="confirm-delete" className="text-xs">Confirmação</Label>
          <Input
            id="confirm-delete"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="EXCLUIR"
            autoComplete="off"
            disabled={loading}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleDelete();
            }}
            disabled={!isValid || loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? <LoaderIcon className="h-4 w-4 animate-spin" /> : "Excluir conta"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
