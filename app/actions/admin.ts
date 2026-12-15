"use server"

import { getSessionProfile } from "@/lib/auth"
import { createClient as createAdminClient } from "@supabase/supabase-js"

/**
 * Troca a senha de um usuário identificado pelo e-mail.
 * Somente administradores autenticados podem executar esta ação.
 * Usa a service role key no servidor (nunca exposta ao cliente).
 */
async function findUserByEmail(email: string) {
  const admin = createAdminClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (error) return { admin, user: null, error }
  const user = data.users.find((u) => u.email?.toLowerCase() === email.trim().toLowerCase()) ?? null
  return { admin, user, error: null }
}

export async function changeUserPassword(
  email: string,
  newPassword: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile()
  if (!session || session.profile.role !== "admin") {
    return { ok: false, error: "Acesso negado." }
  }

  const trimmed = newPassword.trim()
  if (trimmed.length < 8) {
    return { ok: false, error: "A senha deve ter no mínimo 8 caracteres." }
  }

  const { admin, user: target, error: listError } = await findUserByEmail(email)
  if (listError) {
    return { ok: false, error: "Não foi possível localizar o usuário." }
  }
  if (!target) {
    return { ok: false, error: "Usuário não encontrado." }
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(target.id, {
    password: trimmed,
  })
  if (updateError) {
    return { ok: false, error: "Falha ao atualizar a senha." }
  }

  return { ok: true }
}

export async function changeUserEmail(
  currentEmail: string,
  newEmail: string,
): Promise<{ ok: boolean; email?: string; error?: string }> {
  const session = await getSessionProfile()
  if (!session || session.profile.role !== "admin") {
    return { ok: false, error: "Acesso negado." }
  }

  const email = newEmail.trim().toLowerCase()
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Informe um e-mail válido." }
  }

  const { admin, user: target, error: listError } = await findUserByEmail(currentEmail)
  if (listError) return { ok: false, error: "Não foi possível localizar o usuário." }
  if (!target) return { ok: false, error: "Usuário não encontrado." }

  const { error: updateError } = await admin.auth.admin.updateUserById(target.id, { email })
  if (updateError) {
    if (updateError.message.toLowerCase().includes("already") || updateError.message.toLowerCase().includes("exists")) {
      return { ok: false, error: "Este e-mail já está em uso." }
    }
    return { ok: false, error: "Falha ao atualizar o e-mail." }
  }

  return { ok: true, email }
}


