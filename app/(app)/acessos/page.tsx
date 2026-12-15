import { AccessPanel } from "@/components/access-panel"
import { getSessionProfile } from "@/lib/auth"
import { ShieldAlert } from "lucide-react"
import { redirect } from "next/navigation"

export default async function AcessosPage() {
  const session = await getSessionProfile()
  if (!session) redirect("/login")
  if (session.profile.role !== "admin") redirect("/acompanhamento")

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Área restrita do administrador</p>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Acessos do Sistema</h1>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm text-accent">
        <ShieldAlert className="mt-0.5 size-5 shrink-0" />
        <p className="leading-relaxed text-pretty">
          Esta aba é visível somente para você (administrador). As credenciais abaixo dão acesso ao IELTV Motion Manager
          &mdash; guarde-as com segurança e altere as senhas periodicamente.
        </p>
      </div>

      <AccessPanel />
    </div>
  )
}
