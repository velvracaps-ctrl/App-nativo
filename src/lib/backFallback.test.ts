import { describe, it, expect } from "vitest";
import { getBackFallback } from "./backFallback";

describe("getBackFallback", () => {
  const cases: Array<[string, string]> = [
    // Detalhes do jogo → Home
    ["/match/123", "/"],
    ["/match/abc-def", "/"],

    // Perfis públicos → Comunidade
    ["/user/42", "/community"],
    ["/profile/xyz", "/community"],

    // Mensagens → Comunidade
    ["/messages", "/community"],
    ["/messages/conversation-1", "/community"],

    // Checkout → Planos
    ["/success", "/plans"],

    // Telas administrativas → Admin
    ["/admin-profile", "/admin"],
    ["/debug-admin", "/admin"],
    ["/partnership-keys", "/admin"],
    ["/logo-generator", "/admin"],

    // Ferramentas premium → Marketplace
    ["/simulator", "/premium-bets"],
    ["/advanced-analytics", "/premium-bets"],

    // Stats → Profile
    ["/stats", "/profile"],

    // Auth helpers → Login
    ["/reset-password", "/auth"],

    // Copa → Home
    ["/copa-2026", "/"],
    ["/copa-2026-preview", "/"],

    // Páginas legais e utilitárias → Profile
    ["/privacy", "/profile"],
    ["/terms", "/profile"],
    ["/install", "/profile"],
    ["/icon-preview", "/profile"],

    // News interno → Lista de news
    ["/news/article-slug", "/news"],

    // Plans / Audio / Marketplace → Home
    ["/plans", "/"],
    ["/audio", "/"],
    ["/premium-bets", "/"],
    ["/marketplace", "/"],
  ];

  it.each(cases)("rota %s → fallback %s", (route, expected) => {
    expect(getBackFallback(route)).toBe(expected);
  });

  it("retorna o default quando nenhum matcher casa", () => {
    expect(getBackFallback("/rota-inexistente")).toBe("/");
    expect(getBackFallback("/qualquer/coisa")).toBe("/");
  });

  it("respeita o defaultFallback customizado", () => {
    expect(getBackFallback("/rota-x", "/auth")).toBe("/auth");
  });

  it("aplica a primeira regra que casa (ordem importa)", () => {
    // /messages é mais específico que catch-all → community
    expect(getBackFallback("/messages")).toBe("/community");
  });
});