import * as React from "react"

import { cn } from "@/lib/utils"
import Icon from "./icon"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, icon, ...props }, ref) => {
    return icon ? (
      <div className="relative">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Icon className="text-primary/60 dark:text-white p-2 text-[15px]">{icon}</Icon>
          </div>
          <input
            type={type}
            className={cn(
              "flex h-9 w-full rounded-[12px] border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
              className
            )}
            ref={ref}
            {...props}
          />
        </div>
      </div>
    ) : (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-[12px] border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props} />
    )
  }
)
Input.displayName = "Input"

export { Input }
