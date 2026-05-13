import { useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { isNative, nativePlatform } from "@/lib/platform";
import { haptic } from "@/lib/native";
import { resolvePushRoute } from "@/lib/pushRouter";

const PUSH_PERMISSION_KEY = "push_permission_handled";

/**
 * Pede permissão de push agora (chamar em "momentos de valor", não no boot).
 * Retorna true se a permissão ficou granted.
 */
export const requestPushPermission = async (): Promise<boolean> => {
  if (!isNative) return false;
  try {
    const { PushNotifications } = await import("@capacitor/push-notifications");
    let perm = await PushNotifications.checkPermissions();
    if (perm.receive === "prompt" || perm.receive === "prompt-with-rationale") {
      perm = await PushNotifications.requestPermissions();
    }
    try {
      localStorage.setItem(PUSH_PERMISSION_KEY, perm.receive);
    } catch {
      /* noop */
    }
    if (perm.receive === "granted") {
      await PushNotifications.register();
      return true;
    }
    return false;
  } catch (e) {
    console.error("[Push] requestPushPermission falhou:", e);
    return false;
  }
};

/** Limpa o badge do app (iOS). No-op em Android e web. */
export const clearAppBadge = async (): Promise<void> => {
  if (!isNative) {
    // Web Badging API
    try {
      // @ts-ignore
      if (typeof navigator !== "undefined" && navigator.clearAppBadge) {
        // @ts-ignore
        await navigator.clearAppBadge();
      }
    } catch {
      /* noop */
    }
    return;
  }
  try {
    const { PushNotifications } = await import("@capacitor/push-notifications");
    await PushNotifications.removeAllDeliveredNotifications();
  } catch {
    /* noop */
  }
};

/**
 * Registra push notifications no dispositivo nativo (iOS/Android via Capacitor)
 * e salva o token em `push_tokens`. NÃO pede permissão automaticamente —
 * só registra se o usuário já tiver concedido. Use `requestPushPermission()`
 * em "momentos de valor" para pedir a permissão pela primeira vez.
 * Em web/PWA é no-op.
 */
export const usePushNotifications = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isNative || !user) return;

    let removeListeners: (() => void) | null = null;
    let cancelled = false;

    (async () => {
      try {
        const { PushNotifications } = await import("@capacitor/push-notifications");

        const perm = await PushNotifications.checkPermissions();
        if (perm.receive !== "granted") {
          // Não pede aqui — esperamos o "momento de valor" via
          // requestPushPermission(). Apenas registra os listeners de
          // ação para deep link funcionar em sessões já autorizadas.
          return;
        }
        if (cancelled) return;
        await PushNotifications.register();

        const subRegistration = await PushNotifications.addListener(
          "registration",
          async (token) => {
            try {
              const platform =
                nativePlatform === "ios" || nativePlatform === "android"
                  ? nativePlatform
                  : "web";

              const { error } = await supabase.from("push_tokens").upsert(
                {
                  user_id: user.id,
                  token: token.value,
                  platform,
                  is_active: true,
                  last_used_at: new Date().toISOString(),
                  device_info: {
                    userAgent: navigator.userAgent,
                    language: navigator.language,
                  },
                },
                { onConflict: "token" }
              );
              if (error) console.error("[Push] erro ao salvar token:", error);
            } catch (e) {
              console.error("[Push] exceção ao salvar token:", e);
            }
          }
        );

        const subRegError = await PushNotifications.addListener(
          "registrationError",
          (error) => {
            console.error("[Push] registration error:", error);
          }
        );

        const subReceived = await PushNotifications.addListener(
          "pushNotificationReceived",
          (notification) => {
            haptic("success");
            const route = resolvePushRoute(notification.data);
            toast.success(notification.title || "Nova notificação", {
              description: notification.body,
              action: route
                ? {
                    label: "Abrir",
                    onClick: () => navigate(route),
                  }
                : undefined,
            });
          }
        );

        const subAction = await PushNotifications.addListener(
          "pushNotificationActionPerformed",
          (action) => {
            haptic("light");
            const route = resolvePushRoute(action.notification.data);
            if (route) {
              navigate(route);
            }
            // Limpa badge ao abrir via push
            clearAppBadge();
          }
        );

        removeListeners = () => {
          subRegistration.remove();
          subRegError.remove();
          subReceived.remove();
          subAction.remove();
        };
      } catch (e) {
        console.error("[Push] init falhou:", e);
      }
    })();

    return () => {
      cancelled = true;
      if (removeListeners) removeListeners();
    };
  }, [user, navigate]);
};
