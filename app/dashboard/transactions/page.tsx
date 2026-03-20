"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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

interface Transaction {
  id: string
  property_address: string
  transaction_type: string
  status: string
  client_name: string
  sale_price: number
  closing_date: string | null
  created_at: string
  commission_amount: number | null
  notes: string | null
}

const getStatusColor = (
  status: string
): "default" | "secondary" | "outline" | "destructive" => {
  const colors: Record<
    string,
    "default" | "secondary" | "outline" | "destructive"
  > = {
    "pending-signature": "default",
    "in-escrow": "secondary",
    "under-review": "outline",
    active: "outline",
    closed: "secondary",
  }
  return colors[status] || "outline"
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value)
}

function TableSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 py-3 border-b last:border-0"
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-48 flex-1" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-8 w-8" />
        </div>
      ))}
    </div>
  )
}

export default function TransactionsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [newTxnOpen, setNewTxnOpen] = useState(false)
  const [newTxnLoading, setNewTxnLoading] = useState(false)
  const [newTxn, setNewTxn] = useState({
    property: "",
    type: "sale",
    client: "",
    value: "",
  })

  const {
    data: transactions,
    isLoading,
    mutate,
  } = useSWR<Transaction[]>("/api/transactions", fetcher, {
    refreshInterval: 30000,
  })

  const filtered = useMemo(() => {
    if (!transactions) return []
    return transactions.filter((t) => {
      const matchesSearch =
        !searchQuery ||
        [t.property_address, t.client_name, t.id].some((f) =>
          f?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      const matchesStatus =
        statusFilter === "all" || t.status === statusFilter
      const matchesType =
        typeFilter === "all" || t.transaction_type?.toLowerCase() === typeFilter
      return matchesSearch && matchesStatus && matchesType
    })
  }, [transactions, searchQuery, statusFilter, typeFilter])

  async function handleCreateTransaction() {
    setNewTxnLoading(true)
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_address: newTxn.property,
          transaction_type: newTxn.type,
          client_name: newTxn.client,
          sale_price: Number.parseFloat(newTxn.value) || 0,
          status: "active",
        }),
      })
      if (res.ok) {
        setNewTxnOpen(false)
        setNewTxn({ property: "", type: "sale", client: "", value: "" })
        mutate()
        toast.success("Transaction created successfully")
      } else {
        toast.error("Failed to create transaction")
      }
    } finally {
      setNewTxnLoading(false)
    }
  }

  async function handleArchive(id: string) {
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" })
    if (res.ok) {
      mutate()
      toast.success("Transaction archived")
    } else {
      toast.error("Failed to archive transaction")
    }
  }

  async function handleStatusChange(id: string, newStatus: string) {
    const res = await fetch(`/api/transactions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    })
    if (res.ok) {
      mutate()
      toast.success(`Transaction updated to ${newStatus.replace(/-/g, " ")}`)
    } else {
      toast.error("Failed to update transaction")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Transactions
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage all your real estate transactions in one place
          </p>
        </div>
        <Dialog open={newTxnOpen} onOpenChange={setNewTxnOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Transaction
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display">
                Create New Transaction
              </DialogTitle>
              <DialogDescription>
                Add a new real estate transaction to your pipeline.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="txn-property">Property Address</Label>
                <Input
                  id="txn-property"
                  placeholder="123 Main St, Seattle, WA"
                  value={newTxn.property}
                  onChange={(e) =>
                    setNewTxn((prev) => ({
                      ...prev,
                      property: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="txn-type">Transaction Type</Label>
                <Select
                  value={newTxn.type}
                  onValueChange={(v) =>
                    setNewTxn((prev) => ({ ...prev, type: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sale">Sale</SelectItem>
                    <SelectItem value="purchase">Purchase</SelectItem>
                    <SelectItem value="lease">Lease</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="txn-client">Client Name</Label>
                <Input
                  id="txn-client"
                  placeholder="John Doe"
                  value={newTxn.client}
                  onChange={(e) =>
                    setNewTxn((prev) => ({
                      ...prev,
                      client: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="txn-value">Sale Price ($)</Label>
                <Input
                  id="txn-value"
                  type="number"
                  placeholder="500000"
                  value={newTxn.value}
                  onChange={(e) =>
                    setNewTxn((prev) => ({
                      ...prev,
                      value: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setNewTxnOpen(false)}
                className="bg-transparent"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateTransaction}
                disabled={newTxnLoading || !newTxn.property}
              >
                {newTxnLoading ? "Creating..." : "Create Transaction"}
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
                placeholder="Search by property, client, or ID..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending-signature">
                  Pending Signature
                </SelectItem>
                <SelectItem value="in-escrow">In Escrow</SelectItem>
                <SelectItem value="under-review">Under Review</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="sale">Sale</SelectItem>
                <SelectItem value="purchase">Purchase</SelectItem>
                <SelectItem value="lease">Lease</SelectItem>
              </SelectContent>
            </Select>
            {(searchQuery ||
              statusFilter !== "all" ||
              typeFilter !== "all") && (
              <Button
                variant="outline"
                className="bg-transparent"
                onClick={() => {
                  setSearchQuery("")
                  setStatusFilter("all")
                  setTypeFilter("all")
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-display">All Transactions</CardTitle>
            <span className="text-sm text-muted-foreground">
              {filtered.length} of {transactions?.length ?? 0} transactions
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-2">
                {transactions && transactions.length > 0
                  ? "No transactions found"
                  : "No transactions yet"}
              </p>
              <p className="text-sm text-muted-foreground">
                {transactions && transactions.length > 0
                  ? "Try adjusting your search or filters"
                  : "Create your first transaction to get started."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-display font-semibold">
                      Property
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-display font-semibold">
                      Type
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-display font-semibold">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-display font-semibold">
                      Client
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-display font-semibold">
                      Value
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-display font-semibold">
                      Closing Date
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-display font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((txn) => (
                    <tr
                      key={txn.id}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="max-w-xs">
                          <div className="font-medium text-sm">
                            {txn.property_address}
                          </div>
                          <div className="text-xs text-muted-foreground font-mono">
                            {txn.id.slice(0, 8)}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm capitalize">
                          {txn.transaction_type}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={getStatusColor(txn.status)}
                          className="text-xs capitalize"
                        >
                          {txn.status.replace(/-/g, " ")}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm">
                          {txn.client_name}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-sm">
                          {formatCurrency(txn.sale_price)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm">
                          {txn.closing_date
                            ? new Date(
                                txn.closing_date
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "TBD"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                router.push("/dashboard/esign")
                              }
                            >
                              Send for Signature
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleStatusChange(txn.id, "in-escrow")
                              }
                            >
                              Move to Escrow
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleStatusChange(txn.id, "closed")
                              }
                            >
                              Mark as Closed
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push("/dashboard/documents")
                              }
                            >
                              View Documents
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleArchive(txn.id)}
                            >
                              Archive
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
