import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

/**
 * Cria um cliente Supabase para o servidor. Sempre crie um novo cliente
 * dentro de cada função (importante para Fluid compute).
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookieOptions: { secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Chamado a partir de um Server Component — ignorável com proxy de sessão.
        }
      },
    },
  })
}
