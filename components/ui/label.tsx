import { cn } from "@/lib/utils"
import type * as React from "react"

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      className={cn("text-sm font-medium leading-none text-foreground/90 select-none", className)}
      {...props}
    />
  )
}
