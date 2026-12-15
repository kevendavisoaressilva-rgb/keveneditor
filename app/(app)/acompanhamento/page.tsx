import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getSessionProfile } from "@/lib/auth"
import { StatCard } from "@/components/stat-card"
import { StatusBadge } from "@/components/status-badge"
import { Card } from "@/components/ui/card"
import { computeStats, formatTotalDuration } from "@/lib/stats"
import { typeLabel, formatDate, formatDuration, type Project } from "@/lib/domain"
import { LayoutGrid, CheckCircle2, Loader2, Clock } from "lucide-react"

export default async function AcompanhamentoPage() {
  const session = await getSessionProfile()
  if (!session) redirect("/login")

  const supabase = await createClient()
  const [{ data }, { data: clientRow }] = await Promise.all([
    supabase.from("projects").select("*").order("date", { ascending: false, nullsFirst: false }),
    session.profile.client_id
      ? supabase.from("clients").select("name, brand_color").eq("id", session.profile.client_id).single()
      : Promise.resolve({ data: null }),
  ])
  const projects = (data ?? []) as Project[]
  const stats = computeStats(projects)
  const firstName = session.profile.full_name?.split(" ")[0] ?? "cliente"
  const clientName = (clientRow as { name?: string } | null)?.name ?? null

  return (
    <div className="space-y-8">
      <header>
        <p className="font-display text-sm font-bold uppercase tracking-widest text-secondary">
          {clientName ? `Área do cliente · ${clientName}` : "Área do cliente"}
        </p>
        <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-foreground text-balance sm:text-4xl">
          Olá, {firstName}. Acompanhe suas produções.
        </h1>
        <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">
          Aqui você vê o andamento de cada trabalho de motion design em tempo real, com status atualizado e prévia dos
          materiais entregues.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Trabalhos" value={stats.total} icon={LayoutGrid} tone="secondary" />
        <StatCard label="Entregues" value={stats.concluidos} icon={CheckCircle2} tone="primary" />
        <StatCard label="Em produção" value={stats.emAndamento} icon={Loader2} tone="accent" />
        <StatCard label="Tempo animado" value={formatTotalDuration(stats.totalSegundos)} icon={Clock} tone="muted" />
      </div>

      <section>
        <h2 className="font-display mb-4 text-lg font-bold text-foreground">Seus trabalhos</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.length === 0 && (
            <Card className="col-span-full p-10 text-center text-muted-foreground">
              Ainda não há trabalhos cadastrados. Assim que o Keven registrar uma produção, ela aparece aqui.
            </Card>
          )}
          {projects.map((p) => (
            <Card key={p.id} className="flex flex-col overflow-hidden p-0">
              <div className="relative aspect-video w-full overflow-hidden bg-muted">
                {p.preview_url || p.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.preview_url || p.thumbnail_url || "/placeholder.svg"}
                    alt={p.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary/25 via-primary/15 to-accent/20">
                    <span className="font-display text-2xl font-black tracking-tight text-foreground/80">
                      {typeLabel(p.type)}
                    </span>
                  </div>
                )}
                <div className="absolute left-3 top-3">
                  <StatusBadge status={p.status} />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-display text-lg font-bold leading-tight text-foreground">{p.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{typeLabel(p.type)}</p>
                {p.description ? (
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground/90">{p.description}</p>
                ) : null}
                <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
                  <span>{formatDate(p.date)}</span>
                  <span>{formatDuration(p.duration_seconds)}</span>
                </div>
                {p.project_url ? (
                  <a
                    href={p.project_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center justify-center rounded-lg bg-secondary/15 px-3 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-secondary/25"
                  >
                    Ver material entregue
                  </a>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
