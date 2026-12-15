"use server"

import { getSessionProfile } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import type { ProjectStatus, ProjectType } from "@/lib/domain"
import { revalidatePath } from "next/cache"

function revalidateAll() {
  revalidatePath("/painel")
  revalidatePath("/projetos")
  revalidatePath("/clientes")
  revalidatePath("/acompanhamento")
  revalidatePath("/relatorio")
}

function parseForm(formData: FormData) {
  const durationMin = Number(formData.get("duration_min") ?? 0)
  const durationSec = Number(formData.get("duration_sec") ?? 0)
  return {
    name: String(formData.get("name") ?? "").trim(),
    date: (String(formData.get("date") ?? "").trim() || null) as string | null,
    type: String(formData.get("type") ?? "outro") as ProjectType,
    status: String(formData.get("status") ?? "pendente") as ProjectStatus,
    program: (String(formData.get("program") ?? "").trim() || null) as string | null,
    description: (String(formData.get("description") ?? "").trim() || null) as string | null,
    project_url: (String(formData.get("project_url") ?? "").trim() || null) as string | null,
    thumbnail_url: (String(formData.get("thumbnail_url") ?? "").trim() || null) as string | null,
    client_id: (String(formData.get("client_id") ?? "").trim() || null) as string | null,
    notes: (String(formData.get("notes") ?? "").trim() || null) as string | null,
    duration_seconds: Math.max(0, Math.floor(durationMin) * 60 + Math.floor(durationSec)),
  }
}

async function ensureAdmin() {
  const session = await getSessionProfile()
  if (!session || session.profile.role !== "admin") {
    return null
  }
  return session
}

export async function createProjectAction(_prev: unknown, formData: FormData) {
  const session = await ensureAdmin()
  if (!session) return { error: "Apenas o administrador pode criar trabalhos." }

  const values = parseForm(formData)
  if (!values.name) return { error: "O nome do trabalho é obrigatório." }

  const supabase = await createClient()
  const { error } = await supabase.from("projects").insert({ ...values, created_by: session.userId })
  if (error) return { error: "Erro ao salvar: " + error.message }

  revalidateAll()
  return { success: true }
}

export async function updateProjectAction(_prev: unknown, formData: FormData) {
  const session = await ensureAdmin()
  if (!session) return { error: "Apenas o administrador pode editar trabalhos." }

  const id = String(formData.get("id") ?? "")
  if (!id) return { error: "Trabalho não encontrado." }

  const values = parseForm(formData)
  if (!values.name) return { error: "O nome do trabalho é obrigatório." }

  const supabase = await createClient()
  const { error } = await supabase.from("projects").update(values).eq("id", id)
  if (error) return { error: "Erro ao atualizar: " + error.message }

  revalidateAll()
  return { success: true }
}

export async function deleteProjectAction(formData: FormData) {
  const session = await ensureAdmin()
  if (!session) return

  const id = String(formData.get("id") ?? "")
  if (!id) return

  const supabase = await createClient()
  await supabase.from("projects").delete().eq("id", id)

  revalidateAll()
}
