"use client"

import { useState } from "react"
import Link from "next/link"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  FileText,
  Clock,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  Plus,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { fetcher } from "@/lib/fetcher"

interface StatsData {
  totalTransactions: number
  activeTransactions: number
  totalVolume: number
  totalCommissions: number
  pendingSignatures: number
  complianceIssues: number
  recentTransactions: Array<{
    id: string
    property_address: string
    status: string
    client_name: string
    sale_price: number
    transaction_type: string
    closing_date: string | null
    created_at: string
  }>
  activity: Array<{
    id: string
    action: string
    description: string
    entity_type: string
    created_at: string
  }>
}

const getStatusColor = (status: string) => {
  const colors: Record<string, "default" | "secondary" | "outline"> = {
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

function StatsCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-4" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-16 mb-1" />
        <Skeleton className="h-3 w-32" />
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const [newTxnOpen, setNewTxnOpen] = useState(false)
  const [newTxnLoading, setNewTxnLoading] = useState(false)
  const [newTxn, setNewTxn] = useState({
    property: "",
    type: "sale",
    client: "",
    value: "",
  })

  const {
    data: stats,
    isLoading,
    mutate,
  } = useSWR<StatsData>("/api/stats", fetcher, {
    refreshInterval: 30000,
  })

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
        router.push("/dashboard/transactions")
      }
    } finally {
      setNewTxnLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here{"'"}s what{"'"}s happening today.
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
                <Label htmlFor="property">Property Address</Label>
                <Input
                  id="property"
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
                <Label htmlFor="type">Transaction Type</Label>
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
                <Label htmlFor="client">Client Name</Label>
                <Input
                  id="client"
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
                <Label htmlFor="value">Sale Price ($)</Label>
                <Input
                  id="value"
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

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Deals
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {stats?.activeTransactions ?? 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats?.totalTransactions ?? 0} total transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Signatures
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {stats?.pendingSignatures ?? 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Awaiting recipient action
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Compliance Issues
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {stats?.complianceIssues ?? 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Require immediate attention
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Closed Volume
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {formatCurrency(stats?.totalVolume ?? 0)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="text-green-600 inline-flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    {formatCurrency(stats?.totalCommissions ?? 0)}
                  </span>{" "}
                  in commissions
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-display">Recent Transactions</CardTitle>
            <Link href="/dashboard/transactions">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-5 w-20" />
                </div>
              ))}
            </div>
          ) : stats?.recentTransactions && stats.recentTransactions.length > 0 ? (
            <div className="space-y-4">
              {stats.recentTransactions.map((transaction) => (
                <Link
                  key={transaction.id}
                  href="/dashboard/transactions"
                  className="flex items-center justify-between py-3 border-b last:border-0 hover:bg-muted/50 -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">
                          {transaction.property_address}
                        </span>
                        <Badge
                          variant={getStatusColor(transaction.status)}
                          className="text-xs"
                        >
                          {transaction.status.replace(/-/g, " ")}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{transaction.client_name}</span>
                        <span>{"•"}</span>
                        <span className="capitalize">
                          {transaction.transaction_type}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {formatCurrency(transaction.sale_price)}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-2">
                No transactions yet
              </p>
              <p className="text-sm text-muted-foreground">
                Create your first transaction to get started.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          ) : stats?.activity && stats.activity.length > 0 ? (
            <div className="space-y-3">
              {stats.activity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <div className="font-medium text-sm">{item.description}</div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {item.entity_type} {"•"} {item.action}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                No activity yet. Actions you take will appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
