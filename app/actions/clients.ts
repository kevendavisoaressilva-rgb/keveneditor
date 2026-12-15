"use server"

import { getSessionProfile } from "@/lib/auth"
import { createClient as createSupabaseClient } from "@/lib/supabase/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

export type ClientActionState = {
  error?: string
  success?: boolean
  warning?: string
}

function adminClient() {
  return createAdminClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

async function ensureAdmin() {
  const session = await getSessionProfile()
  if (!session || session.profile.role !== "admin") return null
  return session
}

function parseClientForm(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    contact_email: (String(formData.get("contact_email") ?? "").trim() || null) as string | null,
    logo_url: (String(formData.get("logo_url") ?? "").trim() || null) as string | null,
    brand_color: (String(formData.get("brand_color") ?? "").trim() || null) as string | null,
    notes: (String(formData.get("notes") ?? "").trim() || null) as string | null,
  }
}

function revalidateAll() {
  revalidatePath("/painel")
  revalidatePath("/projetos")
  revalidatePath("/clientes")
  revalidatePath("/acompanhamento")
  revalidatePath("/relatorio")
}

export async function createClientAction(_prev: ClientActionState, formData: FormData): Promise<ClientActionState> {
  const session = await ensureAdmin()
  if (!session) return { error: "Apenas o administrador pode cadastrar clientes." }

  const values = parseClientForm(formData)
  if (!values.name) return { error: "O nome do cliente é obrigatório." }

  // Login de acesso opcional para o cliente
  const createLogin = String(formData.get("create_login") ?? "") === "on"
  const loginEmail = String(formData.get("login_email") ?? "")
    .trim()
    .toLowerCase()
  const loginPassword = String(formData.get("login_password") ?? "").trim()

  if (createLogin) {
    if (!loginEmail) return { error: "Informe o e-mail de acesso do cliente." }
    if (loginPassword.length < 8) return { error: "A senha de acesso deve ter no mínimo 8 caracteres." }
  }

  const supabase = await createSupabaseClient()
  const { data: inserted, error } = await supabase.from("clients").insert(values).select("id").single()
  if (error) return { error: "Erro ao salvar: " + error.message }

  if (createLogin && inserted) {
    const admin = adminClient()
    const { data: created, error: authError } = await admin.auth.admin.createUser({
      email: loginEmail,
      password: loginPassword,
      email_confirm: true,
      user_metadata: { role: "client", full_name: values.name },
    })

    if (authError || !created?.user) {
      revalidateAll()
      return {
        success: true,
        warning:
          "Cliente cadastrado, mas o login não pôde ser criado: " +
          (authError?.message ?? "erro desconhecido") +
          ". Você pode tentar novamente editando o cliente.",
      }
    }

    // Vincula o perfil recém-criado ao cliente (trigger já criou o perfil com role=client)
    const { error: linkError } = await admin.from("profiles").update({ client_id: inserted.id }).eq("id", created.user.id)
    if (linkError) {
      revalidateAll()
      return {
        success: true,
        warning: "Login criado, mas não foi possível vinculá-lo ao cliente automaticamente.",
      }
    }
  }

  revalidateAll()
  return { success: true }
}

export async function updateClientAction(_prev: ClientActionState, formData: FormData): Promise<ClientActionState> {
  const session = await ensureAdmin()
  if (!session) return { error: "Apenas o administrador pode editar clientes." }

  const id = String(formData.get("id") ?? "")
  if (!id) return { error: "Cliente não encontrado." }

  const values = parseClientForm(formData)
  if (!values.name) return { error: "O nome do cliente é obrigatório." }

  const supabase = await createSupabaseClient()
  const { error } = await supabase.from("clients").update(values).eq("id", id)
  if (error) return { error: "Erro ao atualizar: " + error.message }

  revalidateAll()
  return { success: true }
}

export async function deleteClientAction(formData: FormData) {
  const session = await ensureAdmin()
  if (!session) return

  const id = String(formData.get("id") ?? "")
  if (!id) return

  const supabase = await createSupabaseClient()
  // Trabalhos vinculados têm client_id setado para null (on delete set null) — nenhum trabalho é apagado.
  await supabase.from("clients").delete().eq("id", id)

  revalidateAll()
}
