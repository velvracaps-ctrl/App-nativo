import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Custom Sun Icon
const SunIcon = ({ className }: { className?: string }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 3V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12 19V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M21 12H19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M5 12H3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M18.364 5.636L16.95 7.05" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M7.05 16.95L5.636 18.364" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M18.364 18.364L16.95 16.95" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M7.05 7.05L5.636 5.636" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// Custom Moon Icon
const MoonIcon = ({ className }: { className?: string }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-current", className)}
  >
    <path
      d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Evita hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <Button variant="ghost" size="icon" className="rounded-full" />;
  }

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    
    // Adiciona classe temporária para animação
    document.documentElement.classList.add('theme-transitioning');
    setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, 300);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="rounded-full hover:scale-110 transition-transform"
      title={theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
    >
      <SunIcon className="h-[22px] w-[22px] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <MoonIcon className="absolute h-[22px] w-[22px] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Alternar tema</span>
    </Button>
  );
};