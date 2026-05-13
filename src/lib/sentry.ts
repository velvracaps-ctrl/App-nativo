/**
 * Sentry crash reporting — fail-soft init.
 * Só ativa em produção quando VITE_SENTRY_DSN está definido.
 * No preview, dev e quando faltar DSN é totalmente no-op.
 */
import * as Sentry from "@sentry/react";
import { isPreviewSandbox, isNative, nativePlatform } from "./platform";

let initialized = false;

export const initSentry = (): void => {
  if (initialized) return;
  if (isPreviewSandbox) return;
  if (import.meta.env.DEV) return;

  const dsn = (import.meta.env.VITE_SENTRY_DSN as string | undefined) || "";
  if (!dsn) return;

  try {
    Sentry.init({
      dsn,
      environment: isNative ? `native-${nativePlatform}` : "web",
      release: (import.meta.env.VITE_APP_VERSION as string) || undefined,
      tracesSampleRate: 0.1,
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 0.1,
      integrations: [
        Sentry.browserTracingIntegration(),
        Sentry.replayIntegration({ maskAllText: true, blockAllMedia: true }),
      ],
    });
    initialized = true;
  } catch (e) {
    console.warn("[Sentry] init falhou:", e);
  }
};

export const captureError = (error: unknown, context?: Record<string, unknown>) => {
  if (!initialized) {
    console.error("[error]", error, context);
    return;
  }
  try {
    Sentry.captureException(error, { extra: context });
  } catch {
    /* noop */
  }
};

export const setSentryUser = (user: { id: string; email?: string } | null) => {
  if (!initialized) return;
  try {
    if (user) Sentry.setUser({ id: user.id, email: user.email });
    else Sentry.setUser(null);
  } catch {
    /* noop */
  }
};