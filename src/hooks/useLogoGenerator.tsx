import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useLogoGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateLogo = async (prompt: string, type: "logo" | "favicon" = "logo") => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-logo", {
        body: { prompt, type },
      });

      if (error) throw error;

      if (data?.error) {
        if (data.error.includes("credits")) {
          toast.error("Sem créditos suficientes", {
            description: "Adicione créditos ao seu workspace Lovable AI para continuar.",
          });
        } else if (data.error.includes("Rate limit")) {
          toast.error("Limite de requisições atingido", {
            description: "Tente novamente em alguns instantes.",
          });
        } else {
          toast.error("Erro ao gerar imagem", {
            description: data.error,
          });
        }
        return null;
      }

      return data?.imageUrl;
    } catch (error) {
      console.error("[LOGO-GENERATOR] Error:", error);
      toast.error("Erro ao gerar logo", {
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return { generateLogo, isGenerating };
};
