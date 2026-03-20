"use client"

import type React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Shield, LayoutDashboard, Users, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getSupabaseClient } from "@/lib/supabase/client"
import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  // Skip layout chrome for login page
  if (pathname === "/admin/login") {
    return <>{children}</>
  }

  return <AdminShell pathname={pathname} router={router}>{children}</AdminShell>
}

function AdminShell({ pathname, router, children }: { pathname: string; router: ReturnType<typeof useRouter>; children: React.ReactNode }) {
  const { data } = useSWR<{ user: { email: string; full_name: string } }>("/api/admin/me", fetcher)

  async function handleSignOut() {
    const supabase = getSupabaseClient()
    await supabase.auth.signOut()
    router.push("/admin/login")
  }

  return (
    <div className="flex min-h-screen bg-[oklch(0.12_0.03_240)]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-[oklch(0.25_0.03_240)] bg-[oklch(0.15_0.03_240)]">
        <div className="flex h-16 items-center gap-2 px-6 border-b border-[oklch(0.25_0.03_240)]">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[oklch(0.65_0.15_230)]">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <span className="font-display font-semibold text-white">Admin Panel</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[oklch(0.65_0.15_230)] text-white"
                    : "text-[oklch(0.7_0.01_220)] hover:bg-[oklch(0.2_0.03_240)] hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-[oklch(0.25_0.03_240)]">
          <div className="flex items-center gap-3 mb-3 px-1">
            <div className="h-8 w-8 rounded-full bg-[oklch(0.25_0.03_240)] flex items-center justify-center text-xs font-medium text-white">
              {data?.user?.full_name?.charAt(0) || data?.user?.email?.charAt(0)?.toUpperCase() || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{data?.user?.full_name || "Admin"}</p>
              <p className="text-xs text-[oklch(0.5_0.01_220)] truncate">{data?.user?.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-[oklch(0.6_0.01_220)] hover:text-white hover:bg-[oklch(0.2_0.03_240)]"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex flex-1 flex-col">
        <header className="md:hidden flex h-14 items-center justify-between border-b border-[oklch(0.25_0.03_240)] bg-[oklch(0.15_0.03_240)] px-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[oklch(0.65_0.15_230)]" />
            <span className="font-display font-semibold text-white text-sm">Admin</span>
          </div>
          <div className="flex items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`p-2 rounded-lg ${
                  pathname === item.href
                    ? "bg-[oklch(0.65_0.15_230)] text-white"
                    : "text-[oklch(0.6_0.01_220)]"
                }`}
              >
                <item.icon className="h-4 w-4" />
              </Link>
            ))}
            <Button variant="ghost" size="icon" className="text-[oklch(0.6_0.01_220)]" onClick={async () => {
              const supabase = getSupabaseClient()
              await supabase.auth.signOut()
              window.location.href = "/admin/login"
            }}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}
