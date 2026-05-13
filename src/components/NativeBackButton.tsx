import { ChevronLeft } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/native";
import { isIOS } from "@/lib/platform";
import { getBackFallback } from "@/lib/backFallback";

interface NativeBackButtonProps {
  className?: string;
  fallbackTo?: string;
  label?: string;
}

/**
 * Botão de voltar para toolbars de telas internas.
 * Usa a mesma lógica do swipe-back e do hardware back: navigate(-1).
 * Estilo iOS (chevron + label) ou Android (apenas chevron) conforme plataforma.
 */
export const NativeBackButton = ({
  className,
  fallbackTo,
  label = "Voltar",
}: NativeBackButtonProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    haptic("light");
    const target = fallbackTo ?? getBackFallback(location.pathname);
    if (window.history.length > 1 && location.key !== "default") {
      navigate(-1);
    } else {
      navigate(target);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-1 -ml-1 px-2 py-2 rounded-md",
        "text-foreground/90 hover:text-foreground",
        "hover:bg-primary/[0.06] active:bg-primary/[0.10]",
        "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        "min-h-[40px] min-w-[40px]",
        className,
      )}
    >
      <ChevronLeft className="h-5 w-5" strokeWidth={2.25} />
      {isIOS && <span className="text-[15px] leading-none">{label}</span>}
    </button>
  );
};

export default NativeBackButton;