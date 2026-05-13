import { useState, useEffect } from "react";
import { useLogoGenerator } from "@/hooks/useLogoGenerator";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoaderIcon } from "@/components/icons";
import { toast } from "sonner";

export const LogoGenerator = () => {
  const { generateLogo, isGenerating } = useLogoGenerator();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);

  useEffect(() => {
    const createLogos = async () => {
      toast.info("Gerando logo profissional...", {
        description: "Criando identidade visual única para TipsterMax™",
      });

      // Logo principal (SVG style, transparente, neon)
      const mainLogoPrompt = `Create a modern, minimalist logo icon for "TipsterMax" sports betting AI platform. 
      Design requirements:
      - Geometric stylized lightning bolt with sharp, precise angles
      - Integrate a subtle "T" letter within the lightning design
      - Futuristic tech aesthetic with clean lines
      - Neon green (#10B981) and cyan (#06B6D4) color scheme with glowing edges
      - Dark background or transparent
      - Perfect for app icon and header
      - Ultra modern, tech-forward, precision-focused
      - Square format, centered design
      - Professional brand identity suitable for a global platform`;

      const logo = await generateLogo(mainLogoPrompt, "logo");
      
      if (logo) {
        setLogoUrl(logo);
        toast.success("Logo principal criado!");

        // Favicon (smaller, simpler version)
        const faviconPrompt = `Create a simplified favicon version (32x32px optimized) of a TipsterMax logo.
        Design requirements:
        - Minimalist lightning bolt symbol
        - Neon green (#10B981) glow
        - Dark background
        - Very simple, recognizable at tiny sizes
        - High contrast
        - Square format, centered`;

        const favicon = await generateLogo(faviconPrompt, "favicon");
        
        if (favicon) {
          setFaviconUrl(favicon);
          toast.success("Favicon criado! Logos prontos para uso.");
        }
      }
    };

    createLogos();
  }, []);

  const downloadImage = async (url: string, filename: string) => {
    try {
      // Fetch the image data
      const response = await fetch(url);
      const blob = await response.blob();
      
      // Create download link
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      window.URL.revokeObjectURL(blobUrl);
      
      toast.success("Download iniciado!", {
        description: `${filename} será salvo em Downloads`,
      });
    } catch (error) {
      console.error("Error downloading image:", error);
      toast.error("Erro ao fazer download", {
        description: "Tente novamente ou clique com botão direito > Salvar imagem",
      });
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8 text-center">
        TipsterMax™ Logo Generator
      </h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Main Logo */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Logo Principal</h2>
          {isGenerating && !logoUrl ? (
            <div className="flex items-center justify-center h-64 bg-muted/30 rounded-lg">
<LoaderIcon size={48} className="animate-spin text-primary" />
            </div>
          ) : logoUrl ? (
            <>
              <div className="bg-black rounded-lg p-8 mb-4">
                <img
                  src={logoUrl}
                  alt="TipsterMax Logo"
                  className="w-full h-auto max-w-sm mx-auto"
                />
              </div>
              <Button
                onClick={() => downloadImage(logoUrl, "tipstermax-logo.png")}
                className="w-full"
              >
                Download Logo
              </Button>
            </>
          ) : (
            <div className="flex items-center justify-center h-64 bg-muted/30 rounded-lg">
              <p className="text-muted-foreground">Aguardando geração...</p>
            </div>
          )}
        </Card>

        {/* Favicon */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Favicon</h2>
          {isGenerating && !faviconUrl ? (
            <div className="flex items-center justify-center h-64 bg-muted/30 rounded-lg">
              <LoaderIcon size={48} className="animate-spin text-primary" />
            </div>
          ) : faviconUrl ? (
            <>
              <div className="bg-black rounded-lg p-8 mb-4">
                <img
                  src={faviconUrl}
                  alt="TipsterMax Favicon"
                  className="w-32 h-32 mx-auto"
                />
              </div>
              <Button
                onClick={() => downloadImage(faviconUrl, "favicon.png")}
                className="w-full"
              >
                Download Favicon
              </Button>
            </>
          ) : (
            <div className="flex items-center justify-center h-64 bg-muted/30 rounded-lg">
              <p className="text-muted-foreground">Aguardando geração...</p>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-8 p-6 bg-muted/30 rounded-lg">
        <h3 className="font-semibold mb-2">Próximos Passos:</h3>
        <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
          <li>Baixe os logos gerados</li>
          <li>Salve o logo principal como <code className="bg-muted px-1 rounded">public/logo.png</code></li>
          <li>Salve o favicon como <code className="bg-muted px-1 rounded">public/favicon.png</code></li>
          <li>O sistema atualizará automaticamente o Header e o favicon</li>
        </ol>
      </div>
    </div>
  );
};
