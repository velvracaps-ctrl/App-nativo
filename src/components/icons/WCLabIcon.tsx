import React from "react";

// Ícone monoline 1.5px abstrato — laboratório / agentes IA do Modo Copa 2026.
// Mantém o padrão custom (sem Lucide/Phosphor) usado em todos os WCIcons.
export const WCLabIcon: React.FC<{
  className?: string;
  size?: number;
  strokeWidth?: number;
}> = ({ className, size = 22, strokeWidth = 1.5 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Núcleo central — IA de consenso */}
    <circle cx="12" cy="12" r="2.2" />
    {/* Agentes orbitando */}
    <circle cx="12" cy="4.3" r="1.1" />
    <circle cx="19.7" cy="12" r="1.1" />
    <circle cx="12" cy="19.7" r="1.1" />
    <circle cx="4.3" cy="12" r="1.1" />
    {/* Conexões */}
    <path d="M12 6.5 V9.8" />
    <path d="M17.5 12 H14.2" />
    <path d="M12 17.5 V14.2" />
    <path d="M6.5 12 H9.8" />
    {/* Diagonais sutis */}
    <path d="M6.5 6.5 L9.8 9.8" opacity="0.6" />
    <path d="M17.5 17.5 L14.2 14.2" opacity="0.6" />
  </svg>
);

export default WCLabIcon;