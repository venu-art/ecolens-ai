import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground",
        outline: 
          "text-foreground border-border",
        eco:
          "border-transparent gradient-eco text-primary-foreground shadow-sm",
        gold:
          "border-transparent gradient-gold text-accent-foreground shadow-sm",
        leaf:
          "border-eco-leaf/30 bg-eco-leaf/10 text-eco-leaf",
        ocean:
          "border-eco-ocean/30 bg-eco-ocean/10 text-eco-ocean",
        earth:
          "border-eco-earth/30 bg-eco-earth/10 text-eco-earth",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
