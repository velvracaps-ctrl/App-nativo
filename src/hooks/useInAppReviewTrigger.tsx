import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { requestAppReview } from "@/lib/native";
import { isNative } from "@/lib/platform";

const REVIEW_KEY = "iap_review_last_prompt";
const MIN_INTERVAL_MS = 1000 * 60 * 60 * 24 * 120; // 120 dias entre prompts
const MIN_CORRECT_PREDICTIONS = 5;

/**
 * Dispara o prompt nativo de App Store / Play Store rating após o usuário
 * acumular pelo menos N predições corretas validadas. Respeita janela de 120
 * dias entre disparos para cumprir as regras de Apple/Google.
 */
export const useInAppReviewTrigger = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!isNative || !user) return;

    const last = Number(localStorage.getItem(REVIEW_KEY) ?? 0);
    if (last && Date.now() - last < MIN_INTERVAL_MS) return;

    let cancelled = false;
    const t = setTimeout(async () => {
      if (cancelled) return;
      try {
        // Conta predições marcadas como corretas para o usuário
        const { count, error } = await supabase
          .from("user_predictions" as any)
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("is_correct", true);
        if (error) return;
        if ((count ?? 0) >= MIN_CORRECT_PREDICTIONS) {
          const r = await requestAppReview();
          if (r.ok) {
            localStorage.setItem(REVIEW_KEY, String(Date.now()));
          }
        }
      } catch {
        /* noop */
      }
    }, 8000); // espera 8s após carregar a sessão

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [user]);
};