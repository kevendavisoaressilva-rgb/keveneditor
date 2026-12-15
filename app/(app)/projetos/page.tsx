import { ProjectManager } from "@/components/project-manager"
import { getSessionProfile } from "@/lib/auth"
import type { Client, ProjectWithClient } from "@/lib/domain"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function ProjetosPage() {
  const session = await getSessionProfile()
  if (!session) redirect("/login")
  if (session.profile.role !== "admin") redirect("/acompanhamento")

  const supabase = await createClient()
  const [{ data }, { data: clientsData }] = await Promise.all([
    supabase
      .from("projects")
      .select("*, client:clients(id, name, brand_color)")
      .order("date", { ascending: false }),
    supabase.from("clients").select("id, name").order("name"),
  ])

  const projects = (data ?? []) as ProjectWithClient[]
  const clients = (clientsData ?? []) as Pick<Client, "id" | "name">[]

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold md:text-3xl">Trabalhos</h1>
        <p className="text-sm text-muted-foreground">
          Cadastre, edite e acompanhe todas as produções de motion.
        </p>
      </header>
      <ProjectManager projects={projects} clients={clients} />
    </div>
  )
}
