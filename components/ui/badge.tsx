import { cn } from "@/lib/utils"
import type * as React from "react"

type Tone = "muted" | "primary" | "secondary" | "accent" | "destructive"

const toneClasses: Record<Tone, string> = {
  muted: "bg-muted text-muted-foreground border-border",
  primary: "bg-primary/15 text-primary border-primary/30",
  secondary: "bg-secondary/20 text-secondary-foreground border-secondary/40",
  accent: "bg-accent/20 text-accent border-accent/40",
  destructive: "bg-destructive/15 text-destructive border-destructive/30",
}

export function Badge({
  tone = "muted",
  className,
  ...props
}: React.ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  )
}
