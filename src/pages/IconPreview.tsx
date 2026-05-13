import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { ArrowLeftIcon, DownloadIcon } from "@/components/icons";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";
import {
  nukeAllPWACaches,
  refreshIconLinksInDOM,
  hardReloadWithCacheBust,
} from "@/lib/pwaUpdater";

// Inline icons
const SmartphoneIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="5" y="2" width="14" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 18H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const MoveIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2L12 22M2 12H22M5 5L12 2L19 5M5 19L12 22L19 19M2 12L5 9M2 12L5 15M22 12L19 9M22 12L19 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const UploadIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M21 15V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 8L12 3L7 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 3V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const TrashIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M3 6H5H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 6V4C8 3.44772 8.44772 3 9 3H15C15.5523 3 16 3.44772 16 4V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19 6V20C19 20.5523 18.5523 21 18 21H6C5.44772 21 5 20.5523 5 20V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SaveIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M19 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H16L21 8V19C21 20.1 20.1 21 19 21Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 21V13H7V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7 3V8H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SparkleIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 3L13.5 8.5L19 10L13.5 11.5L12 17L10.5 11.5L5 10L10.5 8.5L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d="M19 17L19.7 19.3L22 20L19.7 20.7L19 23L18.3 20.7L16 20L18.3 19.3L19 17Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
  </svg>
);
const RefreshIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M3 12a9 9 0 0 1 15-6.7L21 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M21 3v5h-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M21 12a9 9 0 0 1-15 6.7L3 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 21v-5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const APP_ICON_PATH = "current/app-icon.png";

const IconPreview = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin } = useSubscription();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [customIcon, setCustomIcon] = useState<string | null>(null);
  const [padding, setPadding] = useState(10);
  const [bgColor, setBgColor] = useState("#10B981");
  const [iconScale, setIconScale] = useState(70);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [isApplying, setIsApplying] = useState(false);
  const [appliedUrl, setAppliedUrl] = useState<string | null>(null);

  // Carrega ícone atualmente salvo no bucket (preview)
  useEffect(() => {
    try {
      const { data } = supabase.storage
        .from("app-icons")
        .getPublicUrl(APP_ICON_PATH);
      if (data?.publicUrl) {
        fetch(data.publicUrl, { method: "HEAD", cache: "no-cache" })
          .then((res) => {
            if (res.ok) setAppliedUrl(`${data.publicUrl}?t=${Date.now()}`);
          })
          .catch(() => undefined);
      }
    } catch {
      /* noop */
    }
  }, []);

  const currentIcon = customIcon || "/tipstermax-logo.png";

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Erro", description: "Por favor, selecione uma imagem", variant: "destructive" });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setCustomIcon(event.target?.result as string);
      toast({ title: "Ícone carregado!", description: "Agora ajuste posição e escala" });
    };
    reader.readAsDataURL(file);
  };

  const removeCustomIcon = () => {
    setCustomIcon(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast({ title: "Ícone removido", description: "Usando ícone padrão" });
  };

  const previewStyles = {
    backgroundColor: bgColor,
    padding: `${padding}%`,
  };

  const iconStyles = {
    width: `${iconScale}%`,
    height: `${iconScale}%`,
    objectFit: "contain" as const,
    transform: `translate(${offsetX}%, ${offsetY}%)`,
  };

  /**
   * Renderiza o ícone composto em canvas 512x512 e retorna { blob, dataUrl }.
   */
  const renderToBlob = (): Promise<{ blob: Blob; dataUrl: string }> => {
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Navegador não suporta canvas"));
          return;
        }

        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, 512, 512);

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onerror = () => reject(new Error("Não foi possível carregar a imagem"));
        img.onload = () => {
          try {
            const paddingPx = (padding / 100) * 512;
            const availableSize = 512 - paddingPx * 2;
            const scaledSize = (iconScale / 100) * availableSize;
            const baseOffset = (512 - scaledSize) / 2;
            const offsetXPx = (offsetX / 100) * scaledSize;
            const offsetYPx = (offsetY / 100) * scaledSize;

            ctx.drawImage(
              img,
              baseOffset + offsetXPx,
              baseOffset + offsetYPx,
              scaledSize,
              scaledSize
            );

            const dataUrl = canvas.toDataURL("image/png");
            canvas.toBlob(
              (blob) => {
                if (!blob) {
                  reject(new Error("Falha ao gerar PNG"));
                  return;
                }
                resolve({ blob, dataUrl });
              },
              "image/png",
              1
            );
          } catch (err) {
            reject(
              new Error(
                "Imagem bloqueada por CORS. Faça upload local em vez de usar o ícone padrão remoto."
              )
            );
          }
        };
        img.src = currentIcon;
      } catch (err: any) {
        reject(err);
      }
    });
  };

  const downloadCanvas = async () => {
    try {
      const { dataUrl } = await renderToBlob();
      const link = document.createElement("a");
      link.download = "tipstermax-icon-512.png";
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: "Ícone baixado!", description: "Arquivo salvo em Downloads." });
    } catch (err: any) {
      toast({
        title: "Erro ao gerar ícone",
        description: err?.message || "Tente novamente.",
        variant: "destructive",
      });
    }
  };

  /**
   * Sobe o ícone gerado para o bucket "app-icons" (path fixo) e atualiza
   * <link rel="icon"> em runtime para refletir imediatamente no app.
   */
  const applyAsAppIcon = async (): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Faça login",
        description: "Você precisa estar logado como administrador.",
        variant: "destructive",
      });
      return false;
    }
    if (!isAdmin) {
      toast({
        title: "Apenas administradores",
        description: "Esta ação está restrita a administradores.",
        variant: "destructive",
      });
      return false;
    }

    setIsApplying(true);
    try {
      const { blob } = await renderToBlob();

      // Garantir que há sessão ativa válida (refresh se necessário) — evita
      // RLS denial por token expirado no momento exato do upload.
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        throw new Error("Sessão não encontrada. Faça login novamente.");
      }

      const { error } = await supabase.storage
        .from("app-icons")
        .upload(APP_ICON_PATH, blob, {
          contentType: "image/png",
          upsert: true,
          cacheControl: "3600",
        });

      if (error) {
        // Logar detalhes para diagnóstico
        console.error("[IconPreview] Upload error:", error);
        throw new Error(error.message || "Erro desconhecido ao enviar ícone.");
      }

      const { data } = supabase.storage
        .from("app-icons")
        .getPublicUrl(APP_ICON_PATH);
      const publicUrl = `${data.publicUrl}?t=${Date.now()}`;

      try {
        localStorage.setItem("tm_custom_app_icon_url", publicUrl);
      } catch {
        /* noop */
      }

      const selectors = [
        'link[rel="icon"]',
        'link[rel="shortcut icon"]',
        'link[rel="apple-touch-icon"]',
        'link[rel="apple-touch-icon-precomposed"]',
      ];
      selectors.forEach((sel) => {
        document.querySelectorAll<HTMLLinkElement>(sel).forEach((link) => {
          link.href = publicUrl;
        });
      });

      setAppliedUrl(publicUrl);

      toast({
        title: "Ícone aplicado!",
        description:
          "Salvo no servidor. No iOS, reinstale o PWA para o sistema atualizar o ícone na home.",
      });
      return true;
    } catch (err: any) {
      console.error("[IconPreview] applyAsAppIcon falhou:", err);
      toast({
        title: "Falha ao salvar ícone",
        description: err?.message || "Tente novamente.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsApplying(false);
    }
  };

  const applyAndReload = async () => {
    const ok = await applyAsAppIcon();
    if (!ok) return;
    refreshIconLinksInDOM();
    await nukeAllPWACaches();
    setTimeout(() => hardReloadWithCacheBust(), 400);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeftIcon size={16} className="mr-2" />
          Voltar
        </Button>

        <div>
          <h1 className="text-2xl font-bold">Editor de Ícone do App</h1>
          <p className="text-muted-foreground mt-1">
            Faça upload, ajuste e salve direto como ícone oficial do app.
          </p>
        </div>

        {/* Status do ícone aplicado */}
        {appliedUrl && (
          <Card className="p-4 bg-primary/5 border-primary/30 flex items-center gap-3">
            <img
              src={appliedUrl}
              alt="Ícone atual do app"
              className="w-12 h-12 rounded-lg border border-border"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">Ícone atual aplicado</p>
              <p className="text-xs text-muted-foreground truncate">
                Sincronizado com todos os dispositivos
              </p>
            </div>
          </Card>
        )}

        {/* Upload Section */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UploadIcon size={20} />
              <span className="font-medium">Upload do Ícone</span>
            </div>
            {customIcon && (
              <Button variant="ghost" size="sm" onClick={removeCustomIcon}>
                <TrashIcon size={16} className="mr-1" />
                Remover
              </Button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          <Button
            variant="outline"
            className="w-full"
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadIcon size={16} className="mr-2" />
            {customIcon ? "Trocar Ícone" : "Selecionar Ícone"}
          </Button>

          {customIcon && (
            <p className="text-xs text-muted-foreground text-center">
              ✅ Ícone personalizado carregado
            </p>
          )}
        </Card>

        {/* Preview Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 space-y-2">
            <p className="text-xs text-muted-foreground text-center">iOS</p>
            <div
              className="aspect-square rounded-[22%] overflow-hidden mx-auto flex items-center justify-center"
              style={{ ...previewStyles, width: 80, height: 80 }}
            >
              <img src={currentIcon} alt="Icon" style={iconStyles} className="drop-shadow-lg" />
            </div>
          </Card>

          <Card className="p-4 space-y-2">
            <p className="text-xs text-muted-foreground text-center">Android Circle</p>
            <div
              className="aspect-square rounded-full overflow-hidden mx-auto flex items-center justify-center"
              style={{ ...previewStyles, width: 80, height: 80 }}
            >
              <img src={currentIcon} alt="Icon" style={iconStyles} className="drop-shadow-lg" />
            </div>
          </Card>

          <Card className="p-4 space-y-2">
            <p className="text-xs text-muted-foreground text-center">Android Square</p>
            <div
              className="aspect-square rounded-lg overflow-hidden mx-auto flex items-center justify-center"
              style={{ ...previewStyles, width: 80, height: 80 }}
            >
              <img src={currentIcon} alt="Icon" style={iconStyles} className="drop-shadow-lg" />
            </div>
          </Card>

          <Card className="p-4 space-y-2">
            <p className="text-xs text-muted-foreground text-center">Squircle</p>
            <div
              className="aspect-square overflow-hidden mx-auto flex items-center justify-center"
              style={{ ...previewStyles, width: 80, height: 80, borderRadius: "30%" }}
            >
              <img src={currentIcon} alt="Icon" style={iconStyles} className="drop-shadow-lg" />
            </div>
          </Card>
        </div>

        {/* Large Preview */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <SmartphoneIcon size={20} />
            <span className="font-medium">Preview Grande (512x512)</span>
          </div>
          <div
            className="aspect-square rounded-[22%] overflow-hidden mx-auto flex items-center justify-center max-w-[200px]"
            style={previewStyles}
          >
            <img src={currentIcon} alt="Icon" style={iconStyles} className="drop-shadow-lg" />
          </div>
        </Card>

        {/* Controls */}
        <Card className="p-6 space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium">Padding Interno</label>
              <span className="text-sm text-muted-foreground">{padding}%</span>
            </div>
            <Slider value={[padding]} onValueChange={(v) => setPadding(v[0])} min={0} max={30} step={1} />
            <p className="text-xs text-muted-foreground">
              Recomendado: 10% para ícones maskable (safe zone)
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-sm font-medium">Escala do Ícone</label>
              <span className="text-sm text-muted-foreground">{iconScale}%</span>
            </div>
            <Slider value={[iconScale]} onValueChange={(v) => setIconScale(v[0])} min={40} max={100} step={1} />
          </div>

          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <MoveIcon size={16} />
              <span className="text-sm font-medium">Posição do Ícone</span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <label className="text-sm">Horizontal (X)</label>
                <span className="text-sm text-muted-foreground">{offsetX > 0 ? `+${offsetX}` : offsetX}%</span>
              </div>
              <Slider value={[offsetX]} onValueChange={(v) => setOffsetX(v[0])} min={-30} max={30} step={1} />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <label className="text-sm">Vertical (Y)</label>
                <span className="text-sm text-muted-foreground">{offsetY > 0 ? `+${offsetY}` : offsetY}%</span>
              </div>
              <Slider value={[offsetY]} onValueChange={(v) => setOffsetY(v[0])} min={-30} max={30} step={1} />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => { setOffsetX(0); setOffsetY(0); }}
              className="w-full"
            >
              Resetar Posição
            </Button>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">Cor de Fundo</label>
            <div className="flex gap-2">
              {["#10B981", "#0F172A", "#1E293B", "#059669", "#ffffff"].map((color) => (
                <button
                  key={color}
                  onClick={() => setBgColor(color)}
                  className={`w-10 h-10 rounded-lg border-2 transition-all ${
                    bgColor === color ? "border-primary scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </Card>

        {/* Aplicar como ícone do app (admin) */}
        <Card className="p-6 space-y-4 border-primary/40 bg-primary/5">
          <div className="flex items-center gap-2">
            <SparkleIcon size={20} className="text-primary" />
            <span className="font-medium">Aplicar como ícone do app</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Salva o ícone diretamente no servidor e atualiza para todos os
            usuários. Apenas administradores.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={applyAsAppIcon}
              disabled={isApplying || !isAdmin}
              className="flex-1"
              size="lg"
            >
              <SaveIcon size={18} className="mr-2" />
              {isApplying ? "Salvando..." : "Salvar como ícone do app"}
            </Button>
            <Button
              onClick={applyAndReload}
              disabled={isApplying || !isAdmin}
              variant="outline"
              size="lg"
            >
              <RefreshIcon size={18} className="mr-2" />
              Salvar + Recarregar
            </Button>
          </div>
          {!isAdmin && (
            <p className="text-xs text-amber-500">
              Você precisa ser administrador para aplicar como ícone oficial.
            </p>
          )}
        </Card>

        {/* Download */}
        <div className="flex gap-3">
          <Button onClick={downloadCanvas} className="flex-1" variant="outline" size="lg">
            <DownloadIcon size={20} className="mr-2" />
            Baixar PNG (512x512)
          </Button>
        </div>

        <div className="text-xs text-muted-foreground text-center space-y-2">
          <p>
            O download salva o arquivo localmente. "Salvar como ícone do app"
            sincroniza o ícone com todos os dispositivos via servidor.
          </p>
          <p className="text-amber-500">
            ⚠️ No iOS, o ícone do PWA na tela inicial só atualiza ao reinstalar o
            app (remover e adicionar novamente). Dentro do app o ícone atualiza
            imediatamente.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IconPreview;
