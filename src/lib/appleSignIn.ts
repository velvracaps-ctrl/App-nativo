/**
 * Sign in with Apple — bridge nativo + fallback OAuth web.
 *
 * - Em iOS nativo (Capacitor): usa @capacitor-community/apple-sign-in
 *   e troca o identityToken por sessão Supabase via signInWithIdToken.
 * - Em web/Android: dispara o fluxo OAuth padrão do Supabase.
 *
 * Apple Developer config necessária está documentada em
 * CAPACITOR_IOS_CHECKLIST.md (Sign in with Apple capability).
 */
import { supabase } from "@/integrations/supabase/client";
import { isNative, isIOS } from "./platform";

export type AppleSignInResult = { ok: true } | { ok: false; error: string };

export const signInWithApple = async (): Promise<AppleSignInResult> => {
  // Native iOS — usa StoreKit + identity token
  if (isNative && isIOS) {
    try {
      const { SignInWithApple } = await import(
        "@capacitor-community/apple-sign-in"
      );
      const res = await SignInWithApple.authorize({
        clientId: "app.lovable.8f02a31caa2e46d682b90eb77dc34dbb",
        redirectURI: `${window.location.origin}/`,
        scopes: "email name",
        state: crypto.randomUUID(),
      });
      const idToken = res?.response?.identityToken;
      if (!idToken) return { ok: false, error: "no-identity-token" };
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "apple",
        token: idToken,
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    } catch (e) {
      const msg = (e as Error).message || "apple-native-failed";
      // Usuário cancelou — não é erro
      if (/cancel/i.test(msg)) return { ok: false, error: "cancelled" };
      return { ok: false, error: msg };
    }
  }

  // Web / Android — OAuth padrão (precisa Apple provider habilitado no Cloud)
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "apple",
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
};