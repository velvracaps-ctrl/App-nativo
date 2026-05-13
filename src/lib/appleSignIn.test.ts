import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock platform — controlamos isNative/isIOS por teste
vi.mock("./platform", () => ({ isNative: true, isIOS: true }));

// Mock Supabase client
const signInWithIdToken = vi.fn();
const signInWithOAuth = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signInWithIdToken: (...a: any[]) => signInWithIdToken(...a), signInWithOAuth: (...a: any[]) => signInWithOAuth(...a) } },
}));

// Mock Apple plugin (módulo dinâmico)
const authorize = vi.fn();
vi.mock("@capacitor-community/apple-sign-in", () => ({
  SignInWithApple: { authorize: (...a: any[]) => authorize(...a) },
}));

import { signInWithApple } from "./appleSignIn";

describe("signInWithApple (iOS nativo)", () => {
  beforeEach(() => {
    authorize.mockReset();
    signInWithIdToken.mockReset();
    signInWithOAuth.mockReset();
    // crypto.randomUUID polyfill p/ jsdom
    if (!(globalThis as any).crypto?.randomUUID) {
      (globalThis as any).crypto = { ...(globalThis as any).crypto, randomUUID: () => "uuid-test" };
    }
  });

  it("sucesso: troca identityToken por sessão Supabase", async () => {
    authorize.mockResolvedValue({ response: { identityToken: "tok-123" } });
    signInWithIdToken.mockResolvedValue({ error: null });

    const res = await signInWithApple();

    expect(res).toEqual({ ok: true });
    expect(authorize).toHaveBeenCalledOnce();
    expect(signInWithIdToken).toHaveBeenCalledWith({ provider: "apple", token: "tok-123" });
    expect(signInWithOAuth).not.toHaveBeenCalled();
  });

  it("cancel: usuário cancela na sheet Apple → ok:false / error:cancelled", async () => {
    authorize.mockRejectedValue(new Error("The user canceled the authorization attempt"));

    const res = await signInWithApple();

    expect(res).toEqual({ ok: false, error: "cancelled" });
    expect(signInWithIdToken).not.toHaveBeenCalled();
  });

  it("sem identityToken: retorna no-identity-token", async () => {
    authorize.mockResolvedValue({ response: {} });

    const res = await signInWithApple();

    expect(res).toEqual({ ok: false, error: "no-identity-token" });
    expect(signInWithIdToken).not.toHaveBeenCalled();
  });

  it("erro Supabase: propaga error.message", async () => {
    authorize.mockResolvedValue({ response: { identityToken: "tok-xyz" } });
    signInWithIdToken.mockResolvedValue({ error: { message: "invalid grant" } });

    const res = await signInWithApple();

    expect(res).toEqual({ ok: false, error: "invalid grant" });
  });

  it("erro nativo genérico: retorna a mensagem original", async () => {
    authorize.mockRejectedValue(new Error("network unreachable"));

    const res = await signInWithApple();

    expect(res).toEqual({ ok: false, error: "network unreachable" });
  });
});
