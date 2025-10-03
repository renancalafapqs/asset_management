import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-background font-light shadow hover:bg-primary/80 rounded-lg p-2",
        success:
          "border-transparent bg-success text-foreground font-light shadow hover:bg-success/80 rounded-lg p-2",
        primary:
          "border-transparent bg-primary text-background font-light shadow hover:bg-primary/80 rounded-lg p-2",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground font-light hover:bg-secondary/80 rounded-lg p-2",
        warning:
          "border-transparent bg-warning text-foreground font-light hover:bg-warning/50 rounded-lg p-2",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground font-light shadow hover:bg-destructive/80 rounded-lg p-2",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
