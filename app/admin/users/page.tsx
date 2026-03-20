"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Search, MoreHorizontal, ShieldCheck, ShieldOff, Ban, UserCheck, Loader2 } from "lucide-react"
import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"
import { toast } from "sonner"

interface User {
  id: string
  full_name: string | null
  email: string | null
  role: string | null
  avatar_url: string | null
  is_admin: boolean
  banned: boolean
  banned_reason: string | null
  created_at: string
}

const filters = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Banned", value: "banned" },
  { label: "Admins", value: "admins" },
]

export default function AdminUsersPage() {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [banTarget, setBanTarget] = useState<User | null>(null)
  const [banReason, setBanReason] = useState("")
  const [acting, setActing] = useState(false)

  const params = new URLSearchParams({ filter, page: String(page) })
  if (search) params.set("search", search)

  const { data, isLoading, mutate } = useSWR<{ users: User[]; total: number }>(
    `/api/admin/users?${params}`,
    fetcher,
    { refreshInterval: 30000 }
  )

  const users = data?.users || []
  const total = data?.total || 0
  const totalPages = Math.max(1, Math.ceil(total / 20))

  async function handleAction(userId: string, action: string, reason?: string) {
    setActing(true)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Action failed")
      }
      toast.success(`User ${action === "ban" ? "banned" : action === "unban" ? "unbanned" : action === "promote" ? "promoted to admin" : "demoted from admin"} successfully`)
      mutate()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed")
    } finally {
      setActing(false)
      setBanTarget(null)
      setBanReason("")
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-white">User Management</h1>
        <p className="text-[oklch(0.6_0.01_220)] mt-1">Manage platform users, roles, and access</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[oklch(0.5_0.01_220)]" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="pl-9 border-[oklch(0.3_0.03_240)] bg-[oklch(0.15_0.03_240)] text-white placeholder:text-[oklch(0.45_0.01_220)]"
          />
        </div>
        <div className="flex gap-1">
          {filters.map((f) => (
            <Button
              key={f.value}
              variant={filter === f.value ? "default" : "ghost"}
              size="sm"
              onClick={() => { setFilter(f.value); setPage(1) }}
              className={filter !== f.value ? "text-[oklch(0.6_0.01_220)] hover:text-white hover:bg-[oklch(0.2_0.03_240)]" : ""}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Users table */}
      <Card className="border-[oklch(0.25_0.03_240)] bg-[oklch(0.18_0.03_240)]">
        <CardHeader>
          <CardTitle className="text-white text-lg">
            Users <span className="text-[oklch(0.5_0.01_220)] font-normal text-sm ml-2">({total})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[oklch(0.65_0.15_230)]" />
            </div>
          ) : users.length === 0 ? (
            <p className="text-center py-12 text-[oklch(0.5_0.01_220)]">No users found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[oklch(0.25_0.03_240)]">
                    <th className="text-left py-3 px-2 text-xs font-medium text-[oklch(0.5_0.01_220)] uppercase tracking-wider">User</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-[oklch(0.5_0.01_220)] uppercase tracking-wider">Role</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-[oklch(0.5_0.01_220)] uppercase tracking-wider">Status</th>
                    <th className="text-left py-3 px-2 text-xs font-medium text-[oklch(0.5_0.01_220)] uppercase tracking-wider">Joined</th>
                    <th className="text-right py-3 px-2 text-xs font-medium text-[oklch(0.5_0.01_220)] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[oklch(0.22_0.03_240)]">
                  {users.map((u) => (
                    <tr key={u.id} className="group">
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-[oklch(0.25_0.03_240)] flex items-center justify-center text-xs font-medium text-white shrink-0">
                            {u.full_name?.charAt(0) || u.email?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">{u.full_name || "Unnamed"}</p>
                            <p className="text-xs text-[oklch(0.5_0.01_220)] truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm text-[oklch(0.7_0.01_220)] capitalize">{u.role || "agent"}</span>
                          {u.is_admin && <Badge className="bg-[oklch(0.65_0.15_230)] text-white text-[10px] px-1.5 py-0">Admin</Badge>}
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        {u.banned ? (
                          <Badge variant="destructive" className="text-xs">Banned</Badge>
                        ) : (
                          <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">Active</Badge>
                        )}
                      </td>
                      <td className="py-3 px-2 text-sm text-[oklch(0.6_0.01_220)]">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-[oklch(0.5_0.01_220)] hover:text-white hover:bg-[oklch(0.25_0.03_240)]" disabled={acting}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-[oklch(0.2_0.03_240)] border-[oklch(0.3_0.03_240)] text-white">
                            {u.is_admin ? (
                              <DropdownMenuItem onClick={() => handleAction(u.id, "demote")} className="gap-2 focus:bg-[oklch(0.25_0.03_240)]">
                                <ShieldOff className="h-4 w-4" /> Remove Admin
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => handleAction(u.id, "promote")} className="gap-2 focus:bg-[oklch(0.25_0.03_240)]">
                                <ShieldCheck className="h-4 w-4" /> Promote to Admin
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator className="bg-[oklch(0.3_0.03_240)]" />
                            {u.banned ? (
                              <DropdownMenuItem onClick={() => handleAction(u.id, "unban")} className="gap-2 focus:bg-[oklch(0.25_0.03_240)]">
                                <UserCheck className="h-4 w-4" /> Unban User
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => { setBanTarget(u); setBanReason("") }} className="gap-2 text-red-400 focus:bg-red-950/40 focus:text-red-400">
                                <Ban className="h-4 w-4" /> Ban User
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 mt-4 border-t border-[oklch(0.25_0.03_240)]">
              <p className="text-sm text-[oklch(0.5_0.01_220)]">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="text-[oklch(0.7_0.01_220)] hover:text-white hover:bg-[oklch(0.2_0.03_240)]">
                  Previous
                </Button>
                <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="text-[oklch(0.7_0.01_220)] hover:text-white hover:bg-[oklch(0.2_0.03_240)]">
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ban dialog */}
      <Dialog open={!!banTarget} onOpenChange={(open) => !open && setBanTarget(null)}>
        <DialogContent className="bg-[oklch(0.18_0.03_240)] border-[oklch(0.25_0.03_240)] text-white">
          <DialogHeader>
            <DialogTitle>Ban User</DialogTitle>
            <DialogDescription className="text-[oklch(0.6_0.01_220)]">
              Ban <strong className="text-white">{banTarget?.full_name || banTarget?.email}</strong> from the platform. They will be unable to access their account.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Reason for ban (optional)..."
            value={banReason}
            onChange={(e) => setBanReason(e.target.value)}
            className="border-[oklch(0.3_0.03_240)] bg-[oklch(0.15_0.03_240)] text-white placeholder:text-[oklch(0.45_0.01_220)]"
            rows={3}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setBanTarget(null)} className="text-[oklch(0.7_0.01_220)] hover:text-white hover:bg-[oklch(0.2_0.03_240)] bg-transparent">
              Cancel
            </Button>
            <Button variant="destructive" disabled={acting} onClick={() => banTarget && handleAction(banTarget.id, "ban", banReason)}>
              {acting ? "Banning..." : "Ban User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
