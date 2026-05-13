import { type ReactNode, useState, isValidElement, cloneElement } from "react";
import { useNavigate } from "react-router-dom";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from "@/components/ui/drawer";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

/**
 * InfoDisclosure — primitivo adaptativo para tornar QUALQUER informação clicável.
 *
 * Padrão de navegação responsiva:
 * - Mobile (<768px): SEMPRE Drawer (bottom sheet) com CTA dentro.
 * - Desktop (>=768px):
 *     • Se houver `ctaHref` → navega DIRETO para a página (sem modal).
 *     • Se não houver → abre Dialog (info-only).
 *     • Forçar com `desktopMode="dialog" | "navigate"`.
 *
 * O primeiro filho vira o trigger clicável (com role/aria-label automáticos).
 */
export interface InfoDisclosureProps {
  title: string;
  description?: string;
  body?: ReactNode;
  /** Botão CTA opcional dentro do disclosure (ex.: "Ver detalhes") */
  ctaLabel?: string;
  ctaHref?: string;
  onCta?: () => void;
  /** Trigger clicável (filho único). Se não for um elemento, é envolvido por <button>. */
  children: ReactNode;
  /** Classe extra para o wrapper do trigger */
  triggerClassName?: string;
  /** aria-label do trigger (fallback ao title) */
  triggerLabel?: string;
  /** Comportamento desktop. Default: "auto" (navega se houver ctaHref/onCta). */
  desktopMode?: "auto" | "navigate" | "dialog";
}

export const InfoDisclosure = ({
  title,
  description,
  body,
  ctaLabel,
  ctaHref,
  onCta,
  children,
  triggerClassName,
  triggerLabel,
  desktopMode = "auto",
}: InfoDisclosureProps) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleCta = () => {
    setOpen(false);
    if (onCta) onCta();
    else if (ctaHref) navigate(ctaHref);
  };

  // Desktop: navega direto quando há destino
  const desktopShouldNavigate =
    !isMobile &&
    (desktopMode === "navigate" ||
      (desktopMode === "auto" && (ctaHref || onCta)));

  // Trigger: se for elemento React, anexa onClick + role; senão envolve em <button>.
  const handleTriggerActivate = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (desktopShouldNavigate) {
      if (onCta) onCta();
      else if (ctaHref) navigate(ctaHref);
    } else {
      setOpen(true);
    }
  };

  const trigger = isValidElement(children)
    ? cloneElement(children as React.ReactElement, {
        onClick: (e: React.MouseEvent) => {
          (children as React.ReactElement).props.onClick?.(e);
          handleTriggerActivate(e);
        },
        role: (children as React.ReactElement).props.role ?? "button",
        tabIndex: (children as React.ReactElement).props.tabIndex ?? 0,
        "aria-label":
          (children as React.ReactElement).props["aria-label"] ?? triggerLabel ?? title,
        onKeyDown: (e: React.KeyboardEvent) => {
          (children as React.ReactElement).props.onKeyDown?.(e);
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleTriggerActivate(e);
          }
        },
        className: cn((children as React.ReactElement).props.className, "cursor-pointer", triggerClassName),
      })
    : (
      <button
        type="button"
        onClick={handleTriggerActivate}
        className={cn("cursor-pointer", triggerClassName)}
        aria-label={triggerLabel ?? title}
      >
        {children}
      </button>
    );

  const content = (
    <>
      {body}
    </>
  );

  // Desktop com destino: só renderiza o trigger (clique navega)
  if (desktopShouldNavigate) {
    return <>{trigger}</>;
  }

  if (isMobile) {
    return (
      <>
        {trigger}
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent className="max-h-[85vh]">
            <DrawerHeader className="text-left">
              <DrawerTitle>{title}</DrawerTitle>
              {description && <DrawerDescription>{description}</DrawerDescription>}
            </DrawerHeader>
            {body && <div className="px-4 pb-4 overflow-y-auto">{content}</div>}
            <DrawerFooter className="pt-2">
              {ctaLabel && (
                <Button onClick={handleCta} className="w-full">
                  {ctaLabel}
                </Button>
              )}
              <Button variant="outline" onClick={() => setOpen(false)} className="w-full">
                Fechar
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <>
      {trigger}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
          {body && <div className="overflow-y-auto max-h-[60vh]">{content}</div>}
          {(ctaLabel || true) && (
            <DialogFooter className="gap-2 sm:gap-2">
              {ctaLabel && <Button onClick={handleCta}>{ctaLabel}</Button>}
              <Button variant="outline" onClick={() => setOpen(false)}>
                Fechar
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default InfoDisclosure;
