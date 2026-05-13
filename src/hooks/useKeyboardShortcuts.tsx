import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { isNative } from "@/lib/platform";

export const useKeyboardShortcuts = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // No app nativo (Capacitor) atalhos de teclado são irrelevantes.
    if (isNative) return;
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K = Busca rápida
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"]') as HTMLInputElement;
        searchInput?.focus();
      }

      // Ctrl/Cmd + H = Home
      if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
        e.preventDefault();
        navigate('/');
        toast({ description: "Navegado para Home" });
      }

      // Ctrl/Cmd + P = Perfil
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        navigate('/profile');
        toast({ description: "Navegado para Perfil" });
      }

      // Ctrl/Cmd + D = Dashboard
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        navigate('/dashboard');
        toast({ description: "Navegado para Dashboard" });
      }

      // Ctrl/Cmd + M = Marketplace
      if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
        e.preventDefault();
        navigate('/marketplace');
        toast({ description: "Navegado para Marketplace" });
      }

      // ? = Mostrar atalhos
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        toast({
          title: "Atalhos de Teclado",
          description: (
            <div className="space-y-1 text-sm">
              <div><kbd className="px-2 py-1 bg-muted rounded">Ctrl+K</kbd> Busca</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">Ctrl+H</kbd> Home</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">Ctrl+P</kbd> Perfil</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">Ctrl+D</kbd> Dashboard</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">Ctrl+M</kbd> Marketplace</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">?</kbd> Ajuda</div>
            </div>
          ),
        });
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [navigate]);
};
