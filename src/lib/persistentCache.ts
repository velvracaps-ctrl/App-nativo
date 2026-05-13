/**
 * persistentCache — wrapper unificado em torno de @capacitor/preferences
 * com fallback automático para localStorage no web.
 *
 * - Suporte a TTL (expiração em ms).
 * - Serialização JSON automática.
 * - Fail-soft: nunca lança; retorna null em erro.
 */
import { isNative } from "./platform";

interface Envelope<T> {
  v: T;
  /** epoch ms */
  e?: number;
}

let prefsModule: typeof import("@capacitor/preferences") | null = null;
const loadPrefs = async () => {
  if (!isNative) return null;
  if (prefsModule) return prefsModule;
  try {
    prefsModule = await import("@capacitor/preferences");
    return prefsModule;
  } catch {
    return null;
  }
};

const isExpired = (e?: number) => typeof e === "number" && Date.now() > e;

export const persistentCache = {
  async get<T = unknown>(key: string): Promise<T | null> {
    try {
      const prefs = await loadPrefs();
      const raw = prefs
        ? (await prefs.Preferences.get({ key })).value
        : typeof localStorage !== "undefined"
          ? localStorage.getItem(key)
          : null;
      if (!raw) return null;
      const env = JSON.parse(raw) as Envelope<T>;
      if (isExpired(env.e)) {
        void persistentCache.remove(key);
        return null;
      }
      return env.v ?? null;
    } catch {
      return null;
    }
  },

  async set<T = unknown>(key: string, value: T, ttlMs?: number): Promise<void> {
    try {
      const env: Envelope<T> = { v: value, e: ttlMs ? Date.now() + ttlMs : undefined };
      const raw = JSON.stringify(env);
      const prefs = await loadPrefs();
      if (prefs) {
        await prefs.Preferences.set({ key, value: raw });
      } else if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, raw);
      }
    } catch {
      /* noop */
    }
  },

  async remove(key: string): Promise<void> {
    try {
      const prefs = await loadPrefs();
      if (prefs) await prefs.Preferences.remove({ key });
      else if (typeof localStorage !== "undefined") localStorage.removeItem(key);
    } catch {
      /* noop */
    }
  },

  async clear(): Promise<void> {
    try {
      const prefs = await loadPrefs();
      if (prefs) await prefs.Preferences.clear();
      else if (typeof localStorage !== "undefined") localStorage.clear();
    } catch {
      /* noop */
    }
  },
};