import * as React from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

/**
 * NativeSheet — bottom-sheet em mobile (Drawer/vaul) e Dialog em desktop.
 * Drop-in replacement para Dialog quando o conteúdo for "ação contextual".
 *
 * Uso:
 *   <NativeSheet open={...} onOpenChange={...}>
 *     <NativeSheetContent>
 *       <NativeSheetHeader>
 *         <NativeSheetTitle>...</NativeSheetTitle>
 *       </NativeSheetHeader>
 *       ...corpo...
 *       <NativeSheetFooter>...</NativeSheetFooter>
 *     </NativeSheetContent>
 *   </NativeSheet>
 */

type ModeContext = { isMobile: boolean };
const NativeSheetCtx = React.createContext<ModeContext>({ isMobile: false });

export interface NativeSheetProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export const NativeSheet: React.FC<NativeSheetProps> = ({ open, onOpenChange, children }) => {
  const isMobile = useIsMobile();
  const ctx = React.useMemo(() => ({ isMobile }), [isMobile]);
  const Root = isMobile ? Drawer : Dialog;
  return (
    <NativeSheetCtx.Provider value={ctx}>
      <Root open={open} onOpenChange={onOpenChange}>
        {children}
      </Root>
    </NativeSheetCtx.Provider>
  );
};

export const NativeSheetTrigger: React.FC<React.ComponentProps<typeof DrawerTrigger>> = (props) => {
  const { isMobile } = React.useContext(NativeSheetCtx);
  return isMobile ? <DrawerTrigger {...props} /> : <DialogTrigger {...props} />;
};

export const NativeSheetContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { maxHeight?: string }
>(({ className, maxHeight = "85vh", children, ...props }, ref) => {
  const { isMobile } = React.useContext(NativeSheetCtx);
  if (isMobile) {
    return (
      <DrawerContent
        ref={ref}
        className={cn("focus:outline-none", className)}
        style={{ maxHeight }}
        {...props}
      >
        <div className="overflow-y-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{children}</div>
      </DrawerContent>
    );
  }
  return (
    <DialogContent ref={ref} className={cn("max-w-lg", className)} {...props}>
      {children}
    </DialogContent>
  );
});
NativeSheetContent.displayName = "NativeSheetContent";

export const NativeSheetHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = (props) => {
  const { isMobile } = React.useContext(NativeSheetCtx);
  return isMobile ? <DrawerHeader {...props} /> : <DialogHeader {...props} />;
};

export const NativeSheetFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = (props) => {
  const { isMobile } = React.useContext(NativeSheetCtx);
  return isMobile ? <DrawerFooter {...props} /> : <DialogFooter {...props} />;
};

export const NativeSheetTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>((props, ref) => {
  const { isMobile } = React.useContext(NativeSheetCtx);
  return isMobile ? <DrawerTitle ref={ref} {...props} /> : <DialogTitle ref={ref} {...props} />;
});
NativeSheetTitle.displayName = "NativeSheetTitle";

export const NativeSheetDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>((props, ref) => {
  const { isMobile } = React.useContext(NativeSheetCtx);
  return isMobile ? (
    <DrawerDescription ref={ref} {...props} />
  ) : (
    <DialogDescription ref={ref} {...props} />
  );
});
NativeSheetDescription.displayName = "NativeSheetDescription";