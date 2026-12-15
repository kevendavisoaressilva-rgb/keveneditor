"use client"

import { createClientAction, deleteClientAction, updateClientAction, type ClientActionState } from "@/app/actions/clients"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Client } from "@/lib/domain"
import { AlertCircle, Building2, KeyRound, Loader2, Mail, Pencil, Plus, Trash2, X } from "lucide-react"
import { useActionState, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

const initialState: ClientActionState = {}

type ClientWithCount = Client & { project_count: number }

export function ClientManager({ clients }: { clients: ClientWithCount[] }) {
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [query, setQuery] = useState("")

  const filtered = useMemo(
    () => clients.filter((c) => !query || c.name.toLowerCase().includes(query.toLowerCase())),
    [clients, query],
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Building2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar cliente..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
          size="lg"
          className="h-10 shrink-0 font-semibold"
        >
          <Plus className="size-4" /> Novo cliente
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <Card key={c.id} className="flex flex-col gap-4 p-5">
            <div className="flex items-start gap-3">
              <div
                className="flex size-11 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white"
                style={{ backgroundColor: c.brand_color ?? "var(--color-primary)" }}
              >
                {c.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display font-semibold">{c.name}</p>
                {c.contact_email && (
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <Mail className="size-3" /> {c.contact_email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-sm">
              <span className="text-muted-foreground">Trabalhos</span>
              <span className="font-display text-lg font-bold text-accent">{c.project_count}</span>
            </div>

            <div className="mt-auto flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => {
                  setEditing(c)
                  setModalOpen(true)
                }}
              >
                <Pencil className="size-3.5" /> Editar
              </Button>
              <DeleteClientButton
                id={c.id}
                count={c.project_count}
                onDeleted={() => router.refresh()}
              />
            </div>
          </Card>
        ))}
        {!filtered.length && (
          <Card className="col-span-full p-10 text-center text-sm text-muted-foreground">
            Nenhum cliente cadastrado ainda.
          </Card>
        )}
      </div>

      {modalOpen && (
        <ClientModal
          key={editing?.id ?? "new"}
          client={editing}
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

function DeleteClientButton({
  id,
  count,
  onDeleted,
}: {
  id: string
  count: number
  onDeleted: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    setPending(true)
    const fd = new FormData()
    fd.set("id", id)
    await deleteClientAction(fd)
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
      aria-label="Excluir cliente"
      className="text-muted-foreground hover:text-destructive"
      title={count > 0 ? `${count} trabalho(s) serão desvinculados, não apagados` : undefined}
    >
      <Trash2 className="size-4" />
    </Button>
  )
}

function ClientModal({
  client,
  onClose,
  onSaved,
}: {
  client: Client | null
  onClose: () => void
  onSaved: () => void
}) {
  const action = client ? updateClientAction : createClientAction
  const [state, formAction, pending] = useActionState(action, initialState)
  const [createLogin, setCreateLogin] = useState(false)

  useEffect(() => {
    // Fecha automaticamente só quando não há aviso a exibir
    if (state?.success && !state?.warning) onSaved()
  }, [state, onSaved])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <Card className="relative z-10 w-full max-w-md rounded-b-none sm:rounded-b-xl">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="font-display text-lg font-semibold">
            {client ? "Editar cliente" : "Novo cliente"}
          </h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Fechar">
            <X className="size-4" />
          </Button>
        </div>

        <form action={formAction} className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto p-5">
          {client && <input type="hidden" name="id" value={client.id} />}

          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Nome do cliente *</Label>
            <Input id="name" name="name" defaultValue={client?.name ?? ""} required placeholder="Ex: IELTV" />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="contact_email">E-mail de contato</Label>
            <Input
              id="contact_email"
              name="contact_email"
              type="email"
              defaultValue={client?.contact_email ?? ""}
              placeholder="contato@cliente.com"
            />
          </div>

          {!client && (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-3">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="create_login"
                  checked={createLogin}
                  onChange={(e) => setCreateLogin(e.target.checked)}
                  className="size-4 accent-[var(--color-primary)]"
                />
                <KeyRound className="size-4 text-accent" />
                Criar login de acesso para este cliente
              </label>
              {createLogin && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="login_email">E-mail de acesso *</Label>
                    <Input
                      id="login_email"
                      name="login_email"
                      type="email"
                      placeholder="cliente@email.com"
                      required={createLogin}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="login_password">Senha de acesso *</Label>
                    <Input
                      id="login_password"
                      name="login_password"
                      type="text"
                      placeholder="mínimo 8 caracteres"
                      required={createLogin}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    O cliente entrará com este e-mail e senha para acompanhar apenas os próprios trabalhos.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-[1fr_auto] items-end gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="logo_url">URL do logo</Label>
              <Input
                id="logo_url"
                name="logo_url"
                defaultValue={client?.logo_url ?? ""}
                placeholder="https://..."
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="brand_color">Cor</Label>
              <input
                id="brand_color"
                name="brand_color"
                type="color"
                defaultValue={client?.brand_color ?? "#d81ad8"}
                className="h-10 w-16 cursor-pointer rounded-lg border border-input bg-background p-1"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea id="notes" name="notes" defaultValue={client?.notes ?? ""} rows={2} />
          </div>

          {state?.error && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          {state?.warning && (
            <div className="flex items-start gap-2 rounded-lg border border-secondary/40 bg-secondary/10 px-3 py-2 text-sm text-foreground">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-secondary" />
              <span>{state.warning}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="outline" onClick={state?.warning ? onSaved : onClose}>
              {state?.warning ? "Fechar" : "Cancelar"}
            </Button>
            <Button type="submit" disabled={pending} className="font-semibold">
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Salvando...
                </>
              ) : client ? (
                "Salvar alterações"
              ) : (
                "Criar cliente"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
