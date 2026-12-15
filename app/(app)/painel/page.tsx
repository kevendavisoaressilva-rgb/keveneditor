import { StatCard } from "@/components/stat-card"
import { StatusBadge } from "@/components/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getSessionProfile } from "@/lib/auth"
import { formatDate, typeLabel, type Project } from "@/lib/domain"
import { computeStats, formatTotalDuration } from "@/lib/stats"
import { createClient } from "@/lib/supabase/server"
import { Building2, CheckCircle2, Clock, Film, Plus, Timer } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function PainelPage() {
  const session = await getSessionProfile()
  if (!session) redirect("/login")
  if (session.profile.role !== "admin") redirect("/acompanhamento")

  const supabase = await createClient()
  const [{ data }, { count: clientCount }] = await Promise.all([
    supabase.from("projects").select("*").order("date", { ascending: false }),
    supabase.from("clients").select("*", { count: "exact", head: true }),
  ])
  const projects = (data ?? []) as Project[]
  const stats = computeStats(projects)
  const recent = projects.slice(0, 5)

  return (
    <div className="flex flex-col gap-8">
      {/* identidade do Keven */}
      <header className="relative overflow-hidden rounded-2xl border border-border glass p-6 md:p-8">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-accent to-destructive"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-border shadow-lg md:size-20">
              <Image
                src="/keven-perfil.png"
                alt="Foto profissional de Keven, motion designer"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-accent">
                Motion Designer
              </p>
              <h1 className="text-balance font-display text-xl font-bold leading-tight md:text-2xl">
                KEVEN — CONTROLE DE TRABALHOS
              </h1>
              <p className="text-sm text-muted-foreground">
                Gestão de clientes, projetos e produção criativa.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/clientes"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent/20"
            >
              <Plus className="size-4" /> Novo Cliente
            </Link>
            <Link
              href="/projetos"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_0_22px_-8px_var(--color-primary)] transition-colors hover:bg-primary/90"
            >
              <Plus className="size-4" /> Novo Trabalho
            </Link>
          </div>
        </div>
      </header>

      {/* resumo de clientes e trabalhos */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Clientes" value={clientCount ?? 0} icon={Building2} tone="primary" />
        <StatCard label="Total de trabalhos" value={stats.total} icon={Film} tone="secondary" />
        <StatCard label="Concluídos" value={stats.concluidos} icon={CheckCircle2} tone="accent" />
        <StatCard label="Em andamento" value={stats.emAndamento} icon={Clock} tone="secondary" />
        <StatCard
          label="Tempo produzido"
          value={formatTotalDuration(stats.totalSegundos)}
          hint="Somatório das durações"
          icon={Timer}
          tone="muted"
        />
      </div>

      {/* trabalhos recentes */}
      <Card>
        <CardHeader>
          <CardTitle>Trabalhos recentes</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {recent.length ? (
            recent.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3 transition-colors hover:border-primary/40"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {typeLabel(p.type)} {p.program ? `· ${p.program}` : ""} · {formatDate(p.date)}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Nenhum trabalho cadastrado.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
