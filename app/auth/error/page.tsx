import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AuthErrorPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-display text-3xl font-bold">Ops, algo deu errado</h1>
      <p className="max-w-md text-muted-foreground">
        Não foi possível concluir a autenticação. Tente entrar novamente.
      </p>
      <Button render={<Link href="/login">Voltar ao login</Link>} />
    </main>
  )
}
