import { BrandLogo } from "@/components/brand-logo"
import { LoginForm } from "@/components/login-form"
import { getSessionProfile } from "@/lib/auth"
import { Sparkles } from "lucide-react"
import Image from "next/image"
import { redirect } from "next/navigation"

export default async function LoginPage() {
  const session = await getSessionProfile()
  if (session) {
    redirect(session.profile.role === "admin" ? "/painel" : "/acompanhamento")
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* fundo */}
      <div className="absolute inset-0 neon-grid opacity-60" aria-hidden="true" />
      <div
        className="absolute -left-24 top-10 size-72 rounded-full bg-secondary/25 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="absolute -right-24 bottom-0 size-80 rounded-full bg-primary/25 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card/70 shadow-2xl backdrop-blur-xl md:grid-cols-2">
        {/* painel esquerdo — vitrine */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-secondary/30 via-card to-primary/20 p-8 md:flex">
          <BrandLogo showTag={false} />
          <div className="flex flex-col items-start gap-5">
            <div className="relative size-28 overflow-hidden rounded-2xl border border-border shadow-lg">
              <Image
                src="/keven-perfil.png"
                alt="Foto profissional de Keven, motion designer"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col gap-2">
              <p className="inline-flex items-center gap-2 text-sm font-medium text-accent">
                <Sparkles className="size-4" /> Motion Designer
              </p>
              <h2 className="text-pretty font-display text-2xl font-bold leading-tight">
                KEVEN — CONTROLE DE TRABALHOS
              </h2>
              <p className="text-sm text-muted-foreground">
                Gestão de clientes, projetos e produção criativa.
              </p>
            </div>
          </div>
        </div>

        {/* painel direito — formulário */}
        <div className="flex flex-col justify-center gap-6 p-8 md:p-10">
          <div className="flex flex-col gap-1 md:hidden">
            <BrandLogo />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold">Bem-vindo de volta</h1>
            <p className="text-sm text-muted-foreground">Entre para acessar o painel de produção.</p>
          </div>

          <LoginForm />
        </div>
      </div>
    </main>
  )
}
