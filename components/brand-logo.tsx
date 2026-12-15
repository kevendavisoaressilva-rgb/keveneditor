import { cn } from "@/lib/utils"

export function BrandLogo({ className, showTag = true }: { className?: string; showTag?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {/* Marca RGB — três traços sobrepostos (motion) */}
      <span className="relative flex size-9 items-center justify-center rounded-lg bg-background/60 rgb-border">
        <span className="flex items-end gap-[3px]">
          <span className="h-3.5 w-[3px] rounded-full bg-primary" />
          <span className="h-5 w-[3px] rounded-full bg-secondary" />
          <span className="h-2.5 w-[3px] rounded-full bg-accent" />
        </span>
      </span>
      <div className="flex flex-col leading-none">
        <span className="font-display text-base font-bold tracking-[0.18em] text-foreground">KEVEN</span>
        {showTag && (
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
            Controle de Trabalhos
          </span>
        )}
      </div>
    </div>
  )
}
