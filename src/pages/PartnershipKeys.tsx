import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { KeyIcon, PlusIcon, CloseIcon } from "@/components/icons";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { PremiumFeatureGate } from "@/components/PremiumFeatureGate";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Local icons
const CopyIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth={1.5}/>
  </svg>
);

const TrashIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={cn("text-current", className)}>
    <path d="M3 6h18" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" stroke="currentColor" strokeWidth={1.5}/>
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth={1.5}/>
    <line x1="10" y1="11" x2="10" y2="17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
    <line x1="14" y1="11" x2="14" y2="17" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"/>
  </svg>
);

interface PartnershipKey {
  id: string;
  key_code: string;
  description: string | null;
  created_at: string;
  is_active: boolean;
  created_by: string;
  used_at: string | null;
  used_by: string | null;
}

const PartnershipKeys = () => {
  const { session, user } = useAuth();
  const [keys, setKeys] = useState<PartnershipKey[]>([]);
  const [newKeyDescription, setNewKeyDescription] = useState("");
  const [selectedKey, setSelectedKey] = useState<PartnershipKey | null>(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (session?.user) {
      fetchKeys();
    }
  }, [session?.user]);

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("partnership_keys")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        toast.error(`Erro ao buscar chaves: ${error.message}`);
      } else {
        setKeys(data || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const generateKeyCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'TM-';
    for (let i = 0; i < 16; i++) {
      if (i > 0 && i % 4 === 0) result += '-';
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleCreateKey = async () => {
    if (!user) {
      toast.error("Você precisa estar autenticado.");
      return;
    }

    setCreating(true);
    try {
      const keyCode = generateKeyCode();
      const { data, error } = await supabase
        .from("partnership_keys")
        .insert([{ 
          key_code: keyCode,
          description: newKeyDescription.trim() || null,
          created_by: user.id,
          is_active: true
        }])
        .select("*")
        .single();

      if (error) {
        toast.error(`Erro ao criar chave: ${error.message}`);
      } else if (data) {
        setKeys([data, ...keys]);
        setNewKeyDescription("");
        toast.success("Chave de parceria criada com sucesso!");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteKey = async () => {
    if (!selectedKey) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from("partnership_keys")
        .delete()
        .eq("id", selectedKey.id);

      if (error) {
        toast.error(`Erro ao excluir chave: ${error.message}`);
      } else {
        setKeys(keys.filter((key) => key.id !== selectedKey.id));
        toast.success("Chave de parceria excluída com sucesso!");
      }
    } finally {
      setDeleting(false);
      setOpenDeleteDialog(false);
      setSelectedKey(null);
    }
  };

  const handleCopyToClipboard = (keyCode: string) => {
    navigator.clipboard.writeText(keyCode);
    toast.success("Chave copiada para a área de transferência!");
  };

  if (!session?.user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <>
      <Header />
      <div className="container py-8">
        <PremiumFeatureGate
          feature="Chaves de Parceria"
          description="Gerenciamento de chaves de parceria é exclusivo para membros Elite."
          requiredTier="elite"
          benefits={[
            "Criação de chaves com acesso vitalício",
            "Controle de ativação e uso",
            "Distribuição para parceiros estratégicos",
            "Relatórios de utilização",
          ]}
        >
        <Card className="border-accent/30 bg-accent/5">
          <CardHeader>
            <CardTitle className="text-2xl">Chaves de Parceria</CardTitle>
            <CardDescription>
              Gerencie as chaves de parceria para acesso à API.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div>
                <Label htmlFor="description">Nova Chave - Descrição</Label>
                <div className="flex gap-2">
                  <Input
                    id="description"
                    placeholder="Descrição da chave (opcional)"
                    value={newKeyDescription}
                    onChange={(e) => setNewKeyDescription(e.target.value)}
                  />
                  <Button onClick={handleCreateKey} disabled={creating}>
                    {creating ? "Criando..." : <><PlusIcon className="mr-2 h-4 w-4" size={16} /> Criar Chave</>}
                  </Button>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Chave</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Criada em</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
                        Carregando chaves...
                      </TableCell>
                    </TableRow>
                  ) : keys.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">
                        Nenhuma chave encontrada.
                      </TableCell>
                    </TableRow>
                  ) : (
                    keys.map((key) => (
                      <TableRow key={key.id}>
                        <TableCell>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <KeyIcon className="mr-2 h-4 w-4" size={16} />
                                Ver Chave
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80">
                              <div className="flex justify-between items-center">
                                <p className="font-semibold text-sm break-all">{key.key_code}</p>
                                <Button
                                  variant="secondary"
                                  size="icon"
                                  onClick={() => handleCopyToClipboard(key.key_code)}
                                >
                                  <CopyIcon className="h-4 w-4" size={16} />
                                </Button>
                              </div>
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                        <TableCell>{key.description || '-'}</TableCell>
                        <TableCell>
                          {new Date(key.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedKey(key);
                              setOpenDeleteDialog(true);
                            }}
                          >
                            <TrashIcon className="mr-2 h-4 w-4" size={16} />
                            Excluir
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        </PremiumFeatureGate>

        <Dialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Excluir Chave</DialogTitle>
              <DialogDescription>
                Tem certeza de que deseja excluir esta chave de parceria?
                Esta ação não pode ser desfeita.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setOpenDeleteDialog(false)}>
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="destructive"
                onClick={handleDeleteKey}
                disabled={deleting}
              >
                {deleting ? "Excluindo..." : "Excluir"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default PartnershipKeys;