import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getSessionProfile } from "@/lib/auth"
import { ReportView } from "@/components/report-view"
import type { Project, Client } from "@/lib/domain"

export default async function RelatorioPage() {
  const session = await getSessionProfile()
  if (!session) redirect("/login")

  const supabase = await createClient()
  const isAdmin = session.profile.role === "admin"

  const [{ data: projectsData }, { data: clientsData }] = await Promise.all([
    supabase.from("projects").select("*").order("date", { ascending: false, nullsFirst: false }),
    isAdmin
      ? supabase.from("clients").select("*").order("name")
      : session.profile.client_id
        ? supabase.from("clients").select("*").eq("id", session.profile.client_id)
        : Promise.resolve({ data: [] }),
  ])

  const projects = (projectsData ?? []) as Project[]
  const clients = (clientsData ?? []) as Client[]
  const ownClientName = !isAdmin ? (clients[0]?.name ?? "Cliente") : null

  return (
    <ReportView projects={projects} clients={clients} isAdmin={isAdmin} ownClientName={ownClientName} />
  )
}
