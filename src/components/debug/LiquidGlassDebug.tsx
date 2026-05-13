import { useEffect, useState } from "react";

/**
 * Debug overlay para classes liquid-glass-row*.
 * Ativação:
 *  - URL: ?debug=glass
 *  - Atalho: Ctrl/Cmd + Shift + G
 *  - Persistência: localStorage.debugGlass = "1"
 */
export const LiquidGlassDebug = () => {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    const url = new URLSearchParams(window.location.search);
    return url.get("debug") === "glass" || localStorage.getItem("debugGlass") === "1";
  });
  const [counts, setCounts] = useState({ success: 0, danger: 0, observing: 0, base: 0 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "g") {
        e.preventDefault();
        setEnabled((v) => {
          const next = !v;
          if (next) localStorage.setItem("debugGlass", "1");
          else localStorage.removeItem("debugGlass");
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove("debug-glass");
      return;
    }
    root.classList.add("debug-glass");

    const recount = () => {
      const success = document.querySelectorAll(".liquid-glass-row-success").length;
      const danger = document.querySelectorAll(".liquid-glass-row-danger").length;
      const all = document.querySelectorAll(
        ".liquid-glass-row, .liquid-glass-row-success, .liquid-glass-row-danger"
      ).length;
      const observing = document.querySelectorAll(".liquid-glass-row.opacity-80").length;
      const base = all - success - danger;
      setCounts({ success, danger, observing, base });
    };

    recount();
    const obs = new MutationObserver(recount);
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    return () => {
      obs.disconnect();
      root.classList.remove("debug-glass");
    };
  }, [enabled]);

  if (!enabled) return null;

  const total = counts.success + counts.danger + counts.base;

  return (
    <div
      role="status"
      aria-label="Liquid Glass debug overlay"
      style={{
        position: "fixed",
        bottom: 12,
        right: 12,
        zIndex: 99999,
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 11,
        lineHeight: 1.4,
        background: "hsl(0 0% 0% / 0.85)",
        color: "white",
        padding: "8px 10px",
        borderRadius: 8,
        border: "1px solid hsl(0 0% 100% / 0.2)",
        boxShadow: "0 8px 24px -8px hsl(0 0% 0% / 0.6)",
        maxWidth: 220,
        backdropFilter: "blur(8px)",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 4, display: "flex", justifyContent: "space-between", gap: 8 }}>
        <span>Glass Debug</span>
        <button
          onClick={() => {
            localStorage.removeItem("debugGlass");
            setEnabled(false);
          }}
          style={{
            background: "transparent",
            color: "white",
            border: "1px solid hsl(0 0% 100% / 0.3)",
            borderRadius: 4,
            padding: "0 6px",
            cursor: "pointer",
            fontSize: 10,
          }}
          aria-label="Fechar debug"
        >
          ×
        </button>
      </div>
      <div>Total rows: <b>{total}</b></div>
      <div style={{ color: "hsl(142 76% 60%)" }}>● Success: {counts.success}</div>
      <div style={{ color: "hsl(0 84% 70%)" }}>● Danger: {counts.danger}</div>
      <div style={{ color: "hsl(45 93% 65%)" }}>● Observing: {counts.observing}</div>
      <div style={{ color: "hsl(210 40% 80%)" }}>● Base: {Math.max(0, counts.base - counts.observing)}</div>
      <div style={{ marginTop: 4, opacity: 0.6, fontSize: 10 }}>Ctrl+Shift+G</div>
    </div>
  );
};
