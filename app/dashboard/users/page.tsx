"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { fetcher } from "@/lib/fetcher"

interface TeamMember {
  id: string
  full_name: string
  email: string
  role: string
  status: string
  permissions: Record<string, boolean> | null
  created_at: string
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

const roles = [
  {
    name: "Admin",
    permissions: [
      "Full access",
      "Manage users",
      "Configure settings",
      "View all transactions",
    ],
  },
  {
    name: "Broker",
    permissions: [
      "Manage agents",
      "Approve transactions",
      "View reports",
      "Edit compliance",
    ],
  },
  {
    name: "Agent",
    permissions: [
      "Create transactions",
      "Upload documents",
      "View own reports",
      "E-sign documents",
    ],
  },
]

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [addOpen, setAddOpen] = useState(false)
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "Agent",
  })
  const [addLoading, setAddLoading] = useState(false)

  const {
    data: members,
    isLoading,
    mutate,
  } = useSWR<TeamMember[]>("/api/team", fetcher, {
    refreshInterval: 30000,
  })

  const filtered = useMemo(() => {
    if (!members) return []
    return members.filter((u) => {
      const matchesSearch =
        !searchQuery ||
        [u.full_name, u.email].some((f) =>
          f?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      const matchesRole =
        roleFilter === "all" || u.role?.toLowerCase() === roleFilter
      const matchesStatus =
        statusFilter === "all" || u.status?.toLowerCase() === statusFilter
      return matchesSearch && matchesRole && matchesStatus
    })
  }, [members, searchQuery, roleFilter, statusFilter])

  async function handleAddUser() {
    if (!newUser.name || !newUser.email) {
      toast.error("Name and email are required")
      return
    }
    setAddLoading(true)
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        }),
      })
      if (res.ok) {
        setNewUser({ name: "", email: "", role: "Agent" })
        setAddOpen(false)
        mutate()
        toast.success(`${newUser.name} added to team`)
      } else {
        const err = await res.json()
        toast.error(err.error || "Failed to add user")
      }
    } finally {
      setAddLoading(false)
    }
  }

  async function handleToggleStatus(member: TeamMember) {
    const newStatus =
      member.status?.toLowerCase() === "active" ? "Inactive" : "Active"
    const res = await fetch(`/api/team/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    })
    if (res.ok) {
      mutate()
      toast.success(
        `${member.full_name} ${newStatus === "Active" ? "activated" : "deactivated"}`
      )
    } else {
      toast.error("Failed to update status")
    }
  }

  async function handleChangeRole(member: TeamMember, newRole: string) {
    const res = await fetch(`/api/team/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole }),
    })
    if (res.ok) {
      mutate()
      toast.success("Role updated successfully")
    } else {
      toast.error("Failed to update role")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Users & Roles
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage team members and their permissions
          </p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display">
                Add Team Member
              </DialogTitle>
              <DialogDescription>
                Invite a new member to your brokerage team.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="user-name">Full Name</Label>
                <Input
                  id="user-name"
                  placeholder="John Doe"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-email">Email Address</Label>
                <Input
                  id="user-email"
                  type="email"
                  placeholder="john@brokerage.com"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-role">Role</Label>
                <Select
                  value={newUser.role}
                  onValueChange={(v) =>
                    setNewUser((prev) => ({ ...prev, role: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Broker">Broker</SelectItem>
                    <SelectItem value="Agent">Agent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="bg-transparent"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddUser}
                disabled={addLoading || !newUser.name || !newUser.email}
              >
                {addLoading ? "Adding..." : "Add User"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="broker">Broker</SelectItem>
                <SelectItem value="agent">Agent</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            {(searchQuery ||
              roleFilter !== "all" ||
              statusFilter !== "all") && (
              <Button
                variant="outline"
                className="bg-transparent"
                onClick={() => {
                  setSearchQuery("")
                  setRoleFilter("all")
                  setStatusFilter("all")
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-display">Team Members</CardTitle>
            <span className="text-sm text-muted-foreground">
              {filtered.length} of {members?.length ?? 0} members
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 py-3 border-b last:border-0"
                >
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">
                {members && members.length > 0
                  ? "No users found matching your filters"
                  : "No team members yet. Add your first team member."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <Avatar>
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getInitials(member.full_name || "")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">
                          {member.full_name}
                        </span>
                        <Badge
                          variant={
                            member.status?.toLowerCase() === "active"
                              ? "secondary"
                              : "outline"
                          }
                          className="text-xs capitalize"
                        >
                          {member.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {member.email}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {member.role}
                    </Badge>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">User actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() =>
                          handleChangeRole(
                            member,
                            member.role === "Agent" ? "Broker" : "Agent"
                          )
                        }
                      >
                        Change to{" "}
                        {member.role === "Agent" ? "Broker" : "Agent"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          toast.success(
                            `Password reset email sent to ${member.full_name}`
                          )
                        }
                      >
                        Reset Password
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleToggleStatus(member)}
                      >
                        {member.status?.toLowerCase() === "active"
                          ? "Deactivate"
                          : "Activate"}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Roles */}
      <div>
        <h2 className="text-lg font-display font-semibold mb-4">
          Role Permissions
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {roles.map((role) => (
            <Card key={role.name}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-base">
                    {role.name}
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {members?.filter(
                      (u) =>
                        u.role?.toLowerCase() === role.name.toLowerCase()
                    ).length ?? 0}{" "}
                    users
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {role.permissions.map((permission, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-sm"
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <span>{permission}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
