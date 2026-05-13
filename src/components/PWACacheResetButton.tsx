import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { LoaderIcon, RefreshIcon } from "@/components/icons";
import {
  nukeAllPWACaches,
  refreshIconLinksInDOM,
  hardReloadWithCacheBust,
} from "@/lib/pwaUpdater";

export const PWACacheResetButton = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    setLoading(true);
    toast({
      title: "Atualizando o app...",
      description: "Limpando caches e baixando a versão mais recente.",
    });

    try {
      refreshIconLinksInDOM();
      await nukeAllPWACaches();
    } catch (err) {
      console.warn("[PWA] reset error:", err);
    } finally {
      setTimeout(() => hardReloadWithCacheBust(), 400);
    }
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="space-y-1">
        <h3 className="font-semibold text-base">Atualizar app e ícone</h3>
        <p className="text-sm text-muted-foreground">
          Use isto se a logomarca do app na tela inicial ainda aparecer
          desatualizada. Vamos limpar o cache do navegador e recarregar a
          versão mais recente do TipsterMax.
        </p>
      </div>

      <Button
        onClick={handleReset}
        disabled={loading}
        className="w-full sm:w-auto"
      >
        {loading ? (
          <>
            <LoaderIcon className="h-4 w-4 mr-2 animate-spin" />
            Atualizando...
          </>
        ) : (
          <>
            <RefreshIcon className="h-4 w-4 mr-2" />
            Limpar cache e atualizar agora
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground leading-relaxed">
        Dica para iPhone: se a logo antiga continuar na tela inicial após esta
        ação, remova o atalho do TipsterMax e adicione novamente — o iOS guarda
        o ícone permanentemente após o "Adicionar à Tela de Início".
      </p>
    </Card>
  );
};
