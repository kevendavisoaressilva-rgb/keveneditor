"use client"

import { changeUserEmail, changeUserPassword } from "@/app/actions/admin"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Check, Copy, Eye, EyeOff, KeyRound, Loader2, Lock, Shield, User } from "lucide-react"
import { useState } from "react"

type Access = {
  role: "admin" | "client"
  label: string
  person: string
  email: string
  password: string
  note: string
}

const accesses: Access[] = [
  {
    role: "admin",
    label: "Administrador",
    person: "Keven — Motion Designer",
    email: "keven@ieltv.com",
    password: "IELTV@2026",
    note: "Controle total: cria, edita e exclui trabalhos, vê o painel e esta aba de acessos.",
  },
  {
    role: "client",
    label: "Cliente",
    person: "Equipe IELTV",
    email: "contato@ieltv.com",
    password: "IELTV@2026",
    note: "Acesso somente leitura: acompanha a produção e gera o relatório. Não vê esta aba.",
  },
]

export function AccessPanel() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {accesses.map((a) => (
        <AccessCard key={a.email} access={a} />
      ))}
    </div>
  )
}

function AccessCard({ access }: { access: Access }) {
  const [email, setEmail] = useState(access.email)
  const [password, setPassword] = useState(access.password)
  const [show, setShow] = useState(false)
  const [copied, setCopied] = useState<"email" | "password" | null>(null)
  const isAdmin = access.role === "admin"

  function copy(value: string, field: "email" | "password") {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(field)
      setTimeout(() => setCopied(null), 1500)
    })
  }

  return (
    <Card className={isAdmin ? "border-accent/40" : "border-secondary/40"}>
      <CardHeader className="flex-row items-center gap-3">
        <span
          className={
            "flex size-10 items-center justify-center rounded-xl " +
            (isAdmin ? "bg-accent/15 text-accent" : "bg-secondary/15 text-secondary")
          }
        >
          {isAdmin ? <Shield className="size-5" /> : <User className="size-5" />}
        </span>
        <div className="flex-1">
          <CardTitle className="text-base">{access.person}</CardTitle>
          <p className="text-xs text-muted-foreground">{access.note.split(":")[0]}</p>
        </div>
        <Badge tone={isAdmin ? "accent" : "secondary"}>{access.label}</Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Field label="E-mail" value={email} copied={copied === "email"} onCopy={() => copy(email, "email")} />
        <ChangeEmailForm
          email={email}
          onChanged={(newEmail) => setEmail(newEmail)}
        />
        <div className="flex items-center gap-2">
          <Field
            label="Senha"
            value={show ? password : "•".repeat(password.length)}
            copied={copied === "password"}
            onCopy={() => copy(password, "password")}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="mt-5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={show ? "Ocultar senha" : "Mostrar senha"}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{access.note}</p>

        <ChangePasswordForm
          email={email}
          onChanged={(newPass) => {
            setPassword(newPass)
            setShow(true)
          }}
        />
      </CardContent>
    </Card>
  )
}

function ChangeEmailForm({ email, onChanged }: { email: string; onChanged: (newEmail: string) => void }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(email)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setPending(true)
    const res = await changeUserEmail(email, value)
    setPending(false)
    if (!res.ok) {
      setError(res.error ?? "Erro ao trocar o e-mail.")
      return
    }
    onChanged(res.email ?? value.trim().toLowerCase())
    setSuccess(true)
    setTimeout(() => {
      setSuccess(false)
      setOpen(false)
    }, 1800)
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => { setValue(email); setOpen(true) }}
        className="flex items-center gap-2 self-start rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <User className="size-3.5" />
        Editar e-mail
      </button>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-lg border border-border bg-background/40 p-3">
      <span className="text-xs font-medium text-muted-foreground">Novo e-mail de acesso</span>
      <div className="flex items-center gap-2">
        <Input
          type="email"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="novo@email.com"
          className="flex-1"
          autoFocus
          required
        />
        <Button type="submit" disabled={pending || !value.trim()} className="shrink-0">
          {pending ? <Loader2 className="size-4 animate-spin" /> : "Salvar"}
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {success && (
        <p className="flex items-center gap-1.5 text-xs text-accent">
          <Check className="size-3.5" /> E-mail atualizado com sucesso.
        </p>
      )}
      {!pending && !success && (
        <button type="button" onClick={() => { setOpen(false); setError(null) }} className="self-start text-xs text-muted-foreground underline-offset-2 hover:underline">
          Cancelar
        </button>
      )}
    </form>
  )
}

function ChangePasswordForm({ email, onChanged }: { email: string; onChanged: (newPass: string) => void }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setPending(true)
    const res = await changeUserPassword(email, value)
    setPending(false)
    if (!res.ok) {
      setError(res.error ?? "Erro ao trocar a senha.")
      return
    }
    onChanged(value.trim())
    setSuccess(true)
    setValue("")
    setTimeout(() => {
      setSuccess(false)
      setOpen(false)
    }, 1800)
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 self-start rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Lock className="size-3.5" />
        Trocar senha
      </button>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-lg border border-border bg-background/40 p-3">
      <span className="text-xs font-medium text-muted-foreground">Nova senha (mínimo 8 caracteres)</span>
      <div className="flex items-center gap-2">
        <Input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Digite a nova senha"
          className="flex-1"
          autoFocus
        />
        <Button type="submit" disabled={pending || value.trim().length < 8} className="shrink-0">
          {pending ? <Loader2 className="size-4 animate-spin" /> : "Salvar"}
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {success && (
        <p className="flex items-center gap-1.5 text-xs text-accent">
          <Check className="size-3.5" />
          Senha atualizada com sucesso.
        </p>
      )}
      {!pending && !success && (
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            setValue("")
            setError(null)
          }}
          className="self-start text-xs text-muted-foreground underline-offset-2 hover:underline"
        >
          Cancelar
        </button>
      )}
    </form>
  )
}

function Field({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string
  value: string
  copied: boolean
  onCopy: () => void
}) {
  return (
    <div className="flex-1">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2 rounded-lg border border-border bg-input px-3 py-2">
        <KeyRound className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate font-mono text-sm">{value}</span>
        <button
          type="button"
          onClick={onCopy}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label={`Copiar ${label}`}
        >
          {copied ? <Check className="size-3.5 text-accent" /> : <Copy className="size-3.5" />}
        </button>
      </div>
    </div>
  )
}
