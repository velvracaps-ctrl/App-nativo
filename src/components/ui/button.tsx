import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight leading-none transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "liquid-glass-btn-primary text-primary-foreground hover:-translate-y-0.5",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "liquid-glass-btn-secondary text-foreground hover:text-accent-foreground",
        secondary:
          "liquid-glass-btn-secondary text-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        neon: "bg-gradient-to-r from-primary to-accent text-white shadow-lg hover:shadow-neon-strong hover:scale-105 transition-all duration-300",
        glass: "glass-effect hover:glass-strong border border-border/50 hover:border-primary/50",
      },
      size: {
        default: "h-control-md text-sm [padding-inline:var(--pad-x-md)]",
        sm:      "h-control-sm rounded-lg text-xs [padding-inline:var(--pad-x-sm)]",
        lg:      "h-control-xl rounded-xl text-base [padding-inline:var(--pad-x-lg)]",
        icon:    "h-control-sm aspect-square p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
