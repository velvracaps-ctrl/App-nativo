import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, waitFor, fireEvent } from "@testing-library/react";

// Mocks devem ser declarados antes da importação do componente
vi.mock("@/lib/pwaVersion", () => ({
  INTELLIGENCE_VERSION: "v-test-2.0.0",
  INTELLIGENCE_RELEASE_NOTES: "Notas de teste com melhorias importantes.",
}));

const nukeAllPWACachesMock = vi.fn().mockResolvedValue(undefined);
const hardReloadWithCacheBustMock = vi.fn();

vi.mock("@/lib/pwaUpdater", () => ({
  nukeAllPWACaches: (...args: unknown[]) => nukeAllPWACachesMock(...args),
  hardReloadWithCacheBust: (...args: unknown[]) =>
    hardReloadWithCacheBustMock(...args),
}));

// Mock dos ícones para evitar carregar a árvore completa
vi.mock("@/components/icons", () => ({
  RefreshIcon: (props: Record<string, unknown>) => (
    <span data-testid="refresh-icon" {...props} />
  ),
  CloseIcon: (props: Record<string, unknown>) => (
    <span data-testid="close-icon" {...props} />
  ),
  ZapIcon: (props: Record<string, unknown>) => (
    <span data-testid="zap-icon" {...props} />
  ),
}));

import { IntelligenceUpdateBanner } from "./IntelligenceUpdateBanner";

const STORAGE_KEY = "tm_intelligence_version";
const DISMISS_KEY = "tm_intelligence_dismissed";
const CURRENT_VERSION = "v-test-2.0.0";

describe("IntelligenceUpdateBanner", () => {
  beforeEach(() => {
    localStorage.clear();
    nukeAllPWACachesMock.mockClear();
    hardReloadWithCacheBustMock.mockClear();
  });

  afterEach(() => {
    cleanup();
  });

  it("não renderiza nada na primeira visita e armazena a versão atual", () => {
    render(<IntelligenceUpdateBanner />);
    expect(screen.queryByText(/Nova versão dos palpites/i)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(CURRENT_VERSION);
  });

  it("exibe o banner quando a versão armazenada difere da versão atual", () => {
    localStorage.setItem(STORAGE_KEY, "v-old-1.0.0");
    render(<IntelligenceUpdateBanner />);
    expect(screen.getByText(/^Nova versão dos palpites$/i)).toBeInTheDocument();
    expect(screen.getByText(CURRENT_VERSION)).toBeInTheDocument();
    expect(
      screen.getByText(/Notas de teste com melhorias importantes/i)
    ).toBeInTheDocument();
  });

  it("não exibe o banner se o usuário já dispensou esta versão", () => {
    localStorage.setItem(STORAGE_KEY, "v-old-1.0.0");
    localStorage.setItem(DISMISS_KEY, CURRENT_VERSION);
    render(<IntelligenceUpdateBanner />);
    expect(screen.queryByText(/Nova versão dos palpites/i)).toBeNull();
  });

  it("exibe novamente se o dismiss foi de uma versão antiga", () => {
    localStorage.setItem(STORAGE_KEY, "v-old-1.0.0");
    localStorage.setItem(DISMISS_KEY, "v-other-old");
    render(<IntelligenceUpdateBanner />);
    expect(screen.getByText(/^Nova versão dos palpites$/i)).toBeInTheDocument();
  });

  it("ao clicar em 'Depois' fecha o banner e persiste o dismiss", () => {
    localStorage.setItem(STORAGE_KEY, "v-old-1.0.0");
    render(<IntelligenceUpdateBanner />);

    fireEvent.click(screen.getByRole("button", { name: /depois/i }));

    expect(screen.queryByText(/^Nova versão dos palpites$/i)).toBeNull();
    expect(localStorage.getItem(DISMISS_KEY)).toBe(CURRENT_VERSION);
  });

  it("ao clicar no botão de fechar (X) também dispensa a versão", () => {
    localStorage.setItem(STORAGE_KEY, "v-old-1.0.0");
    render(<IntelligenceUpdateBanner />);

    fireEvent.click(screen.getByRole("button", { name: /fechar/i }));

    expect(screen.queryByText(/^Nova versão dos palpites$/i)).toBeNull();
    expect(localStorage.getItem(DISMISS_KEY)).toBe(CURRENT_VERSION);
  });

  it("ao clicar em 'Atualizar agora' limpa caches, atualiza versão e força reload", async () => {
    localStorage.setItem(STORAGE_KEY, "v-old-1.0.0");
    // Pré-condição: nenhum dismiss da versão atual, para o banner aparecer
    render(<IntelligenceUpdateBanner />);

    fireEvent.click(screen.getByRole("button", { name: /atualizar agora/i }));

    // Versão atual deve ter sido persistida e dismiss limpo
    expect(localStorage.getItem(STORAGE_KEY)).toBe(CURRENT_VERSION);
    expect(localStorage.getItem(DISMISS_KEY)).toBeNull();

    // Estado de "Atualizando…" visível e botão "Depois" desabilitado
    expect(screen.getByText(/Atualizando…/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /depois/i })).toBeDisabled();

    expect(nukeAllPWACachesMock).toHaveBeenCalledTimes(1);

    await waitFor(() =>
      expect(hardReloadWithCacheBustMock).toHaveBeenCalledTimes(1)
    );
  });
});