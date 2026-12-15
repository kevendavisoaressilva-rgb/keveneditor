"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function signInAction(_prev: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    return { error: "Informe e-mail e senha." }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return { error: "E-mail ainda não confirmado. Verifique sua caixa de entrada." }
    }
    return { error: "E-mail ou senha inválidos." }
  }

  const role = (data.user?.user_metadata?.role as string) ?? "client"
  redirect(role === "admin" ? "/painel" : "/acompanhamento")
}

export async function signOutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}
