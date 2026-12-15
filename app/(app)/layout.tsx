import { AppShell } from "@/components/app-shell"
import { getSessionProfile } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionProfile()
  if (!session) redirect("/login")

  return (
    <AppShell profile={session.profile} email={session.email}>
      {children}
    </AppShell>
  )
}
