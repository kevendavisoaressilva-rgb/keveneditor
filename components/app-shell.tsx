"use client"

import { signOutAction } from "@/app/actions/auth"
import { BrandLogo } from "@/components/brand-logo"
import { Button } from "@/components/ui/button"
import type { Profile } from "@/lib/domain"
import { cn } from "@/lib/utils"
import { Bell, Building2, FileBarChart, FolderKanban, KeyRound, LayoutDashboard, LogOut, Menu, Search, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> }

const adminNav: NavItem[] = [
  { href: "/painel", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clientes", label: "Clientes", icon: Building2 },
  { href: "/projetos", label: "Trabalhos", icon: FolderKanban },
  { href: "/relatorio", label: "Relatórios", icon: FileBarChart },
  { href: "/acessos", label: "Acessos", icon: KeyRound },
]

const clientNav: NavItem[] = [
  { href: "/acompanhamento", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/relatorio", label: "Relatórios", icon: FileBarChart },
]

export function AppShell({
  profile,
  email,
  children,
}: {
  profile: Profile
  email: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const nav = profile.role === "admin" ? adminNav : clientNav
  const isKeven = profile.role === "admin"

  const initials = (profile.full_name ?? email)
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const pageTitle = nav.find((n) => pathname.startsWith(n.href))?.label ?? "Dashboard"

  const avatar = (size: string) =>
    isKeven ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="/keven-perfil.png"
        alt="Keven"
        className={cn("shrink-0 rounded-full object-cover ring-1 ring-border", size)}
      />
    ) : (
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary ring-1 ring-primary/30",
          size,
        )}
      >
        {initials || "U"}
      </span>
    )

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <SidebarContent nav={nav} pathname={pathname} profile={profile} isKeven={isKeven} initials={initials} />
      </aside>

      {/* Sidebar mobile */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col border-r border-sidebar-border bg-sidebar">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Fechar menu"
            >
              <X className="size-5" />
            </button>
            <SidebarContent
              nav={nav}
              pathname={pathname}
              profile={profile}
              isKeven={isKeven}
              initials={initials}
              onNavigate={() => setOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Conteúdo */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border glass px-4 md:px-8">
          <button
            onClick={() => setOpen(true)}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
            aria-label="Abrir menu"
          >
            <Menu className="size-5" />
          </button>

          <div className="flex flex-col leading-none md:min-w-40">
            <span className="font-display text-base font-semibold tracking-tight md:text-lg">{pageTitle}</span>
            <span className="mt-0.5 hidden text-[11px] text-muted-foreground md:block">KEVEN · Controle de Trabalhos</span>
          </div>

          {/* Busca */}
          <div className="ml-auto hidden items-center gap-2 rounded-lg border border-border bg-card/50 px-3 py-2 text-sm text-muted-foreground lg:flex lg:w-64">
            <Search className="size-4" />
            <input
              type="text"
              placeholder="Buscar..."
              className="w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          {/* Notificações */}
          <button
            className="relative ml-auto rounded-lg border border-border bg-card/50 p-2 text-muted-foreground transition-colors hover:text-foreground lg:ml-0"
            aria-label="Notificações"
          >
            <Bell className="size-4.5" />
            <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
          </button>

          {/* Avatar */}
          <div className="flex items-center gap-2.5 rounded-full border border-border bg-card/50 py-1 pl-1 pr-3">
            {avatar("size-8")}
            <div className="hidden flex-col leading-tight sm:flex">
              <span className="text-sm font-medium">{profile.full_name ?? "Usuário"}</span>
              <span className="text-[11px] text-muted-foreground">{isKeven ? "Motion Designer" : "Cliente"}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  )
}

function SidebarContent({
  nav,
  pathname,
  profile,
  isKeven,
  initials,
  onNavigate,
}: {
  nav: NavItem[]
  pathname: string
  profile: Profile
  isKeven: boolean
  initials: string
  onNavigate?: () => void
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Marca */}
      <div className="flex h-16 items-center border-b border-sidebar-border px-5">
        <BrandLogo />
      </div>

      {/* Bloco de perfil */}
      <div className="border-b border-sidebar-border p-4">
        <div className="relative flex flex-col items-center gap-2 overflow-hidden rounded-xl border border-border bg-card/50 p-4 text-center">
          <span className="pointer-events-none absolute inset-x-0 top-0 h-px rgb-line opacity-70" />
          {isKeven ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/keven-perfil.png"
              alt="Keven"
              className="size-16 rounded-full object-cover ring-2 ring-primary/40 shadow-[0_0_24px_oklch(0.62_0.19_256/35%)]"
            />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full bg-primary/20 text-lg font-bold text-primary ring-2 ring-primary/30">
              {initials || "U"}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold tracking-wide">{profile.full_name ?? "Usuário"}</p>
            <p className="truncate text-xs text-muted-foreground">{isKeven ? "Motion Designer" : "Cliente"}</p>
          </div>
        </div>
      </div>

      {/* Navegação */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/70">
          Menu
        </p>
        {nav.map((item) => {
          const active = pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-primary/12 text-foreground shadow-[inset_0_0_0_1px_oklch(0.62_0.19_256/30%)]"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full rgb-line shadow-[0_0_10px_oklch(0.62_0.19_256/60%)]" />
              )}
              <Icon
                className={cn(
                  "size-4.5 transition-colors",
                  active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                )}
              />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Rodapé */}
      <div className="border-t border-sidebar-border p-3">
        {isKeven && (
          <div className="mb-2 flex items-center gap-2 rounded-lg border border-border bg-card/50 px-3 py-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="size-2 rounded-full bg-primary" />
              <span className="size-2 rounded-full bg-secondary" />
              <span className="size-2 rounded-full bg-accent" />
            </span>
            Painel do administrador
          </div>
        )}
        <form action={signOutAction}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start text-muted-foreground transition-colors hover:text-foreground"
          >
            <LogOut className="size-4" /> Sair
          </Button>
        </form>
      </div>
    </div>
  )
}
