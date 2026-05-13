import { LoaderIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  text?: string;
  className?: string;
}

export const LoadingSpinner = ({ size = "md", text, className }: LoadingSpinnerProps) => {
  const sizeMap = {
    sm: 16,
    md: 32,
    lg: 48
  };

  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <LoaderIcon size={sizeMap[size]} className="animate-spin text-primary" />
      {text && (
        <p className="text-sm text-muted-foreground animate-pulse">{text}</p>
      )}
    </div>
  );
};
