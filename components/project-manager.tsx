"use client"

import { createProjectAction, deleteProjectAction, updateProjectAction } from "@/app/actions/projects"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  PROJECT_STATUS,
  PROJECT_TYPES,
  formatDate,
  formatDuration,
  typeLabel,
  type Client,
  type ProjectWithClient,
} from "@/lib/domain"
import { AlertCircle, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { useActionState, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

const initialState: { error?: string; success?: boolean } = {}

type ClientOption = Pick<Client, "id" | "name">

export function ProjectManager({
  projects,
  clients,
}: {
  projects: ProjectWithClient[]
  clients: ClientOption[]
}) {
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ProjectWithClient | null>(null)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [clientFilter, setClientFilter] = useState<string>("all")

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchQuery =
        !query ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        (p.program ?? "").toLowerCase().includes(query.toLowerCase())
      const matchStatus = statusFilter === "all" || p.status === statusFilter
      const matchClient = clientFilter === "all" || p.client_id === clientFilter
      return matchQuery && matchStatus && matchClient
    })
  }, [projects, query, statusFilter, clientFilter])

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(p: ProjectWithClient) {
    setEditing(p)
    setModalOpen(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou programa..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="w-full sm:w-44">
          <Select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}>
            <option value="all">Todos os clientes</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-full sm:w-44">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Todos os status</option>
            {PROJECT_STATUS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
        <Button onClick={openNew} size="lg" className="h-10 shrink-0 font-semibold">
          <Plus className="size-4" /> Novo trabalho
        </Button>
      </div>

      {/* Tabela (desktop) */}
      <Card className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-medium">Trabalho</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Duração</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <p className="font-medium">{p.name}</p>
                    {p.program && <p className="text-xs text-muted-foreground">{p.program}</p>}
                  </td>
                  <td className="px-4 py-3">
                    {p.client ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: p.client.brand_color ?? "var(--color-primary)" }}
                        />
                        <span className="text-muted-foreground">{p.client.name}</span>
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground/60">Sem cliente</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{typeLabel(p.type)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(p.date)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDuration(p.duration_seconds)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(p)} aria-label="Editar">
                        <Pencil className="size-4" />
                      </Button>
                      <DeleteButton id={p.id} onDeleted={() => router.refresh()} />
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    Nenhum trabalho encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Cards (mobile) */}
      <div className="flex flex-col gap-3 md:hidden">
        {filtered.map((p) => (
          <Card key={p.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">
                  {typeLabel(p.type)} · {formatDate(p.date)}
                </p>
              </div>
              <StatusBadge status={p.status} />
            </div>
            <div className="mt-3 flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={() => openEdit(p)} className="flex-1">
                <Pencil className="size-3.5" /> Editar
              </Button>
              <DeleteButton id={p.id} onDeleted={() => router.refresh()} />
            </div>
          </Card>
        ))}
        {!filtered.length && (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhum trabalho encontrado.</p>
        )}
      </div>

      {modalOpen && (
        <ProjectModal
          key={editing?.id ?? "new"}
          project={editing}
          clients={clients}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false)
            router.refresh()
          }}
        />
      )}
    </div>
  )
}

function DeleteButton({ id, onDeleted }: { id: string; onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    setPending(true)
    const fd = new FormData()
    fd.set("id", id)
    await deleteProjectAction(fd)
    setPending(false)
    onDeleted()
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <Button variant="destructive" size="sm" onClick={handleDelete} disabled={pending}>
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : "Confirmar"}
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={() => setConfirming(false)} aria-label="Cancelar">
          <X className="size-4" />
        </Button>
      </div>
    )
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => setConfirming(true)}
      aria-label="Excluir"
      className="text-muted-foreground hover:text-destructive"
    >
      <Trash2 className="size-4" />
    </Button>
  )
}

function ProjectModal({
  project,
  clients,
  onClose,
  onSaved,
}: {
  project: ProjectWithClient | null
  clients: ClientOption[]
  onClose: () => void
  onSaved: () => void
}) {
  const action = project ? updateProjectAction : createProjectAction
  const [state, formAction, pending] = useActionState(action, initialState)

  useEffect(() => {
    if (state?.success) onSaved()
  }, [state, onSaved])

  const durMin = project ? Math.floor((project.duration_seconds ?? 0) / 60) : 0
  const durSec = project ? (project.duration_seconds ?? 0) % 60 : 0

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <Card className="relative z-10 w-full max-w-lg rounded-b-none sm:rounded-b-xl">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="font-display text-lg font-semibold">
            {project ? "Editar trabalho" : "Novo trabalho"}
          </h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Fechar">
            <X className="size-4" />
          </Button>
        </div>

        <form action={formAction} className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto p-5">
          {project && <input type="hidden" name="id" value={project.id} />}

          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Nome do trabalho *</Label>
            <Input id="name" name="name" defaultValue={project?.name ?? ""} required placeholder="Ex: Vinheta de abertura" />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="client_id">Cliente</Label>
            <Select id="client_id" name="client_id" defaultValue={project?.client_id ?? ""}>
              <option value="">Sem cliente</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="type">Categoria</Label>
              <Select id="type" name="type" defaultValue={project?.type ?? "motion_design"}>
                {PROJECT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={project?.status ?? "pendente"}>
                {PROJECT_STATUS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="date">Data</Label>
              <Input id="date" name="date" type="date" defaultValue={project?.date ?? ""} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="program">Programa / Cliente</Label>
              <Input id="program" name="program" defaultValue={project?.program ?? ""} placeholder="Ex: Domingo Show" />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Duração</Label>
            <div className="flex items-center gap-2">
              <Input
                name="duration_min"
                type="number"
                min={0}
                defaultValue={durMin}
                className="w-full"
                aria-label="Minutos"
              />
              <span className="text-sm text-muted-foreground">min</span>
              <Input
                name="duration_sec"
                type="number"
                min={0}
                max={59}
                defaultValue={durSec}
                className="w-full"
                aria-label="Segundos"
              />
              <span className="text-sm text-muted-foreground">seg</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="project_url">Link do trabalho</Label>
            <Input
              id="project_url"
              name="project_url"
              type="url"
              defaultValue={project?.project_url ?? ""}
              placeholder="https://..."
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="thumbnail_url">Imagem de capa (URL)</Label>
            <Input
              id="thumbnail_url"
              name="thumbnail_url"
              type="url"
              defaultValue={project?.thumbnail_url ?? ""}
              placeholder="https://... (miniatura do trabalho)"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea id="description" name="description" defaultValue={project?.description ?? ""} rows={3} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="notes">Observações internas</Label>
            <Textarea id="notes" name="notes" defaultValue={project?.notes ?? ""} rows={2} />
          </div>

          {state?.error && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending} className="font-semibold">
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Salvando...
                </>
              ) : project ? (
                "Salvar alterações"
              ) : (
                "Criar trabalho"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
