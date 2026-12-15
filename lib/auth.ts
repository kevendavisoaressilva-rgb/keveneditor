import { createClient } from "@/lib/supabase/server"
import type { Profile } from "@/lib/domain"

/**
 * Retorna o usuário autenticado e seu perfil, ou null se não autenticado.
 */
export async function getSessionProfile(): Promise<{ userId: string; email: string; profile: Profile } | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile) {
    // fallback: usa metadata
    return {
      userId: user.id,
      email: user.email ?? "",
      profile: {
        id: user.id,
        full_name: (user.user_metadata?.full_name as string) ?? null,
        role: (user.user_metadata?.role as Profile["role"]) ?? "client",
        job_title: (user.user_metadata?.job_title as string) ?? null,
        avatar_url: null,
        client_id: null,
      },
    }
  }

  return { userId: user.id, email: user.email ?? "", profile: profile as Profile }
}
