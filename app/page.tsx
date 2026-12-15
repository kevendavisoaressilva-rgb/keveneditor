import { getSessionProfile } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function Home() {
  const session = await getSessionProfile()
  if (!session) redirect("/login")
  redirect(session.profile.role === "admin" ? "/painel" : "/acompanhamento")
}
