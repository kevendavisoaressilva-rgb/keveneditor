"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { StatusBadge } from "@/components/status-badge"
import { typeLabel, formatDate, formatDuration, type Project, type Client } from "@/lib/domain"
import { computeStats, formatTotalDuration } from "@/lib/stats"
import { Printer } from "lucide-react"

export function ReportView({
  projects,
  clients,
  isAdmin,
  ownClientName,
}: {
  projects: Project[]
  clients: Client[]
  isAdmin: boolean
  ownClientName: string | null
}) {
  const [selectedClient, setSelectedClient] = useState<string>("all")

  const activeClient = useMemo(
    () => (selectedClient === "all" ? null : (clients.find((c) => c.id === selectedClient) ?? null)),
    [clients, selectedClient],
  )

  const visibleProjects = useMemo(() => {
    if (!isAdmin || selectedClient === "all") return projects
    return projects.filter((p) => p.client_id === selectedClient)
  }, [projects, isAdmin, selectedClient])

  const stats = computeStats(visibleProjects)
  const now = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })

  const headerClientName = isAdmin ? (activeClient?.name ?? "Todos os clientes") : (ownClientName ?? "Cliente")
  const brandColor = (isAdmin ? activeClient?.brand_color : clients[0]?.brand_color) ?? "var(--color-primary)"
  const brandLogo = isAdmin ? activeClient?.logo_url : clients[0]?.logo_url

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="font-display text-3xl font-black tracking-tight text-foreground">Relatório de Produção</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Resumo completo dos trabalhos entregues para apresentação e arquivo.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <div className="w-52">
              <Select
                aria-label="Selecionar cliente do relatório"
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
              >
                <option value="all">Todos os clientes</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <Button onClick={() => window.print()} className="gap-2">
            <Printer className="h-4 w-4" />
            Exportar PDF
          </Button>
        </div>
      </div>

      <div className="report-sheet rounded-2xl border border-border bg-card p-6 sm:p-10 print:border-0 print:bg-white print:p-0">
        {/* Cabeçalho do relatório */}
        <header className="flex flex-wrap items-center justify-between gap-6 border-b border-border pb-6 print:text-black">
          <div className="flex items-center gap-4">
            <div className="relative h-14 w-14 overflow-hidden rounded-xl ring-2 ring-primary/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/keven-perfil.png" alt="Keven Motion Designer" className="h-full w-full object-cover" />
            </div>
            <div>
              <p className="font-display text-lg font-black leading-none text-foreground print:text-black">
                Keven Motion Studio
              </p>
              <p className="text-sm text-muted-foreground print:text-neutral-600">Motion Design & Animação</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-right">
            <div>
              <p
                className="font-display text-sm font-bold uppercase tracking-widest"
                style={{ color: brandColor }}
              >
                Cliente
              </p>
              <p className="text-lg font-bold text-foreground print:text-black">{headerClientName}</p>
              <p className="text-xs text-muted-foreground print:text-neutral-600">Emitido em {now}</p>
            </div>
            {brandLogo ? (
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg ring-1 ring-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brandLogo || "/placeholder.svg"} alt={headerClientName} className="h-full w-full object-cover" />
              </div>
            ) : (
              <span
                className="h-12 w-12 shrink-0 rounded-lg"
                style={{ backgroundColor: brandColor, opacity: 0.25 }}
                aria-hidden
              />
            )}
          </div>
        </header>

        {/* Resumo numérico */}
        <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total de trabalhos", value: stats.total },
            { label: "Concluídos", value: stats.concluidos },
            { label: "Em andamento", value: stats.emAndamento },
            { label: "Tempo total animado", value: formatTotalDuration(stats.totalSegundos) },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-border bg-muted/40 p-4 print:border-neutral-300 print:bg-neutral-50"
            >
              <p className="font-display text-2xl font-black text-foreground print:text-black">{item.value}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground print:text-neutral-600">
                {item.label}
              </p>
            </div>
          ))}
        </section>

        {/* Tabela de trabalhos */}
        <section className="mt-8">
          <h2 className="font-display mb-3 text-sm font-bold uppercase tracking-widest text-primary">
            Detalhamento dos trabalhos
          </h2>
          <div className="overflow-hidden rounded-xl border border-border print:border-neutral-300">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground print:bg-neutral-100 print:text-neutral-700">
                  <th className="px-4 py-3 font-semibold">Trabalho</th>
                  <th className="px-4 py-3 font-semibold">Tipo</th>
                  <th className="px-4 py-3 font-semibold">Data</th>
                  <th className="px-4 py-3 font-semibold">Duração</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleProjects.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      Nenhum trabalho registrado ainda.
                    </td>
                  </tr>
                )}
                {visibleProjects.map((p, i) => (
                  <tr key={p.id} className={i % 2 === 0 ? "bg-card print:bg-white" : "bg-muted/30 print:bg-neutral-50"}>
                    <td className="px-4 py-3 font-medium text-foreground print:text-black">
                      {p.name}
                      {p.program ? (
                        <span className="block text-xs text-muted-foreground print:text-neutral-500">{p.program}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground print:text-neutral-700">{typeLabel(p.type)}</td>
                    <td className="px-4 py-3 text-muted-foreground print:text-neutral-700">{formatDate(p.date)}</td>
                    <td className="px-4 py-3 text-muted-foreground print:text-neutral-700">
                      {formatDuration(p.duration_seconds)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="mt-8 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground print:text-neutral-500">
          <span>Relatório gerado automaticamente pela plataforma IELTV Motion Manager.</span>
          <span>{now}</span>
        </footer>
      </div>
    </div>
  )
}
