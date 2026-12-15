import { ClientManager } from "@/components/client-manager"
import { getSessionProfile } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import type { Client } from "@/lib/domain"
import { redirect } from "next/navigation"

export default async function ClientesPage() {
  const session = await getSessionProfile()
  if (!session) redirect("/login")
  if (session.profile.role !== "admin") redirect("/acompanhamento")

  const supabase = await createClient()
  const [{ data: clients }, { data: projects }] = await Promise.all([
    supabase.from("clients").select("*").order("name"),
    supabase.from("projects").select("client_id"),
  ])

  const counts = new Map<string, number>()
  for (const p of projects ?? []) {
    if (p.client_id) counts.set(p.client_id, (counts.get(p.client_id) ?? 0) + 1)
  }

  const withCounts = ((clients ?? []) as Client[]).map((c) => ({
    ...c,
    project_count: counts.get(c.id) ?? 0,
  }))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Clientes</h1>
        <p className="text-sm text-muted-foreground">
          Cadastre e organize os clientes atendidos pelo estúdio.
        </p>
      </div>
      <ClientManager clients={withCounts} />
    </div>
  )
}
