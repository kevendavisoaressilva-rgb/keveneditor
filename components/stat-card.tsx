import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string
  value: string | number
  hint?: string
  icon: React.ComponentType<{ className?: string }>
  tone?: "primary" | "secondary" | "accent" | "muted"
}) {
  const toneMap = {
    primary: {
      chip: "text-primary bg-primary/15 ring-1 ring-primary/25",
      bar: "bg-primary",
      glow: "shadow-[0_0_20px_oklch(0.62_0.19_256/35%)]",
    },
    secondary: {
      chip: "text-secondary bg-secondary/15 ring-1 ring-secondary/25",
      bar: "bg-secondary",
      glow: "shadow-[0_0_20px_oklch(0.7_0.18_152/30%)]",
    },
    accent: {
      chip: "text-accent bg-accent/15 ring-1 ring-accent/25",
      bar: "bg-accent",
      glow: "shadow-[0_0_20px_oklch(0.63_0.23_26/30%)]",
    },
    muted: {
      chip: "text-muted-foreground bg-muted ring-1 ring-border",
      bar: "bg-muted-foreground/40",
      glow: "",
    },
  }
  const t = toneMap[tone]
  return (
    <Card className="group relative overflow-hidden p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-border/80">
      <span className={cn("absolute inset-x-0 top-0 h-0.5 opacity-70", t.bar)} />
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
          <span className="font-display text-3xl font-bold tracking-tight tabular-nums">{value}</span>
          {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
        </div>
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-lg transition-shadow duration-200 group-hover:opacity-100",
            t.chip,
            t.glow,
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
    </Card>
  )
}
