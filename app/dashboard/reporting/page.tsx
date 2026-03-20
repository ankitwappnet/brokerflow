"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Download, TrendingUp, TrendingDown } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts"
import { toast } from "sonner"
import { fetcher } from "@/lib/fetcher"

interface StatsData {
  totalTransactions: number
  activeTransactions: number
  totalVolume: number
  totalCommissions: number
  pendingSignatures: number
  complianceIssues: number
}

interface Transaction {
  id: string
  property_address: string
  sale_price: number
  status: string
  created_at: string
  closing_date: string | null
  transaction_type: string
  client_name: string
}

interface TeamMember {
  id: string
  full_name: string
  role: string
  status: string
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value)
}

export default function ReportingPage() {
  const [period, setPeriod] = useState("last-6-months")

  const { data: stats, isLoading: loadingStats } = useSWR<StatsData>(
    "/api/stats",
    fetcher
  )
  const { data: transactions, isLoading: loadingTxns } = useSWR<Transaction[]>(
    "/api/transactions",
    fetcher
  )
  const { data: team } = useSWR<TeamMember[]>("/api/team", fetcher)

  // Build monthly chart data from real transactions
  const monthlyData = useMemo(() => {
    if (!transactions) return []
    const months = new Map<string, { count: number; revenue: number }>()

    for (const t of transactions) {
      const date = new Date(t.created_at)
      const key = date.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      })
      const existing = months.get(key) || { count: 0, revenue: 0 }
      existing.count += 1
      existing.revenue += Number(t.sale_price) || 0
      months.set(key, existing)
    }

    return Array.from(months.entries())
      .map(([month, data]) => ({ month, ...data }))
      .slice(-6)
  }, [transactions])

  const closedCount = useMemo(
    () =>
      transactions?.filter(
        (t) => t.status === "closed" || t.status === "Closed"
      ).length ?? 0,
    [transactions]
  )

  const avgPrice = useMemo(() => {
    if (!transactions || transactions.length === 0) return 0
    const total = transactions.reduce(
      (sum, t) => sum + (Number(t.sale_price) || 0),
      0
    )
    return total / transactions.length
  }, [transactions])

  function handleExport() {
    if (!transactions || transactions.length === 0) {
      toast.info("No data to export")
      return
    }
    const csv = [
      "Property,Client,Type,Status,Sale Price,Created,Closing Date",
      ...transactions.map(
        (t) =>
          `"${t.property_address}","${t.client_name}","${t.transaction_type}","${t.status}",${t.sale_price},"${t.created_at}","${t.closing_date || "TBD"}"`
      ),
    ].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `brokerage-report-${period}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Report exported successfully")
  }

  const isLoading = loadingStats || loadingTxns

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Reporting
          </h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive analytics and insights for your brokerage
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-30-days">Last 30 Days</SelectItem>
              <SelectItem value="last-3-months">Last 3 Months</SelectItem>
              <SelectItem value="last-6-months">Last 6 Months</SelectItem>
              <SelectItem value="last-year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            className="gap-2 bg-transparent"
            onClick={handleExport}
          >
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-1" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Volume
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {formatCurrency(stats?.totalVolume ?? 0)}
                </div>
                <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  From closed transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {stats?.totalTransactions ?? 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {closedCount} closed, {stats?.activeTransactions ?? 0}{" "}
                  active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg. Sale Price
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {formatCurrency(avgPrice)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across all transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Commissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {formatCurrency(stats?.totalCommissions ?? 0)}
                </div>
                <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  From closed deals
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Transaction Volume</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : monthlyData.length === 0 ? (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground text-sm">
                No transaction data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="hsl(var(--primary))"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : monthlyData.length === 0 ? (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground text-sm">
                No revenue data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis
                    className="text-xs"
                    tickFormatter={(value) => `$${value / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [
                      `$${(value / 1000).toFixed(0)}k`,
                      "Revenue",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Team Performance from real data */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display">Team Members</CardTitle>
        </CardHeader>
        <CardContent>
          {!team || team.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                Add team members in the Users & Roles page to see performance
                data here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {team.map((member, index) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-display font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium">{member.full_name}</div>
                      <div className="text-sm text-muted-foreground capitalize">
                        {member.role} {"•"} {member.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
