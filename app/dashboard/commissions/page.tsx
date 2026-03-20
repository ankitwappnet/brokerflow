"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Calculator,
  DollarSign,
  TrendingUp,
  Download,
  Plus,
  Trash2,
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { fetcher } from "@/lib/fetcher"

interface Commission {
  id: string
  transaction_id: string | null
  gross_commission: number
  brokerage_split_percent: number
  brokerage_split_amount: number
  agent_split_percent: number
  agent_split_amount: number
  referral_fee: number
  transaction_fee: number
  net_commission: number
  payment_status: string
  payment_date: string | null
  notes: string | null
  created_at: string
  transactions?: {
    property_address: string
    sale_price: number
    client_name: string
    transaction_type: string
  } | null
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value)
}

export default function CommissionsPage() {
  const [calcPrice, setCalcPrice] = useState("")
  const [calcRate, setCalcRate] = useState("")
  const [calcSplits, setCalcSplits] = useState([
    { name: "Agent", percentage: "70" },
    { name: "Brokerage", percentage: "30" },
  ])

  const {
    data: commissions,
    isLoading,
    mutate,
  } = useSWR<Commission[]>("/api/commissions", fetcher, {
    refreshInterval: 30000,
  })

  const totalGross = useMemo(
    () =>
      commissions?.reduce(
        (sum, c) => sum + (Number(c.gross_commission) || 0),
        0
      ) ?? 0,
    [commissions]
  )

  const pendingAmount = useMemo(
    () =>
      commissions
        ?.filter(
          (c) =>
            c.payment_status === "pending" || c.payment_status === "calculated"
        )
        .reduce((sum, c) => sum + (Number(c.net_commission) || 0), 0) ?? 0,
    [commissions]
  )

  const pendingCount = useMemo(
    () =>
      commissions?.filter(
        (c) =>
          c.payment_status === "pending" || c.payment_status === "calculated"
      ).length ?? 0,
    [commissions]
  )

  const calcGross = useMemo(() => {
    const price = Number.parseFloat(calcPrice) || 0
    const rate = Number.parseFloat(calcRate) || 0
    return (price * rate) / 100
  }, [calcPrice, calcRate])

  function addSplit() {
    setCalcSplits((prev) => [...prev, { name: "", percentage: "0" }])
  }

  function removeSplit(index: number) {
    setCalcSplits((prev) => prev.filter((_, i) => i !== index))
  }

  function updateSplit(
    index: number,
    field: "name" | "percentage",
    value: string
  ) {
    setCalcSplits((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    )
  }

  function handleExport() {
    if (!commissions || commissions.length === 0) {
      toast.info("No commissions to export")
      return
    }
    const csv = [
      "Property,Sale Price,Gross Commission,Agent Split,Brokerage Split,Net,Status",
      ...commissions.map(
        (c) =>
          `"${c.transactions?.property_address || "N/A"}",${c.transactions?.sale_price || 0},${c.gross_commission},${c.agent_split_amount},${c.brokerage_split_amount},${c.net_commission},${c.payment_status}`
      ),
    ].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "commissions-report.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Report exported successfully")
  }

  async function handleDisburse(id: string) {
    const res = await fetch("/api/commissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, payment_status: "paid" }),
    })
    if (res.ok) {
      mutate()
      toast.success("Commission marked as paid")
    } else {
      toast.error("Failed to update commission")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Commissions
          </h1>
          <p className="text-muted-foreground mt-1">
            Calculate and track commission splits for all transactions
          </p>
        </div>
        <Button
          variant="outline"
          className="gap-2 bg-transparent"
          onClick={handleExport}
        >
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 sm:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-1" />
                <Skeleton className="h-3 w-28" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Commissions
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {formatCurrency(totalGross)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {commissions?.length ?? 0} transactions
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Disbursement
                </CardTitle>
                <Calculator className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {formatCurrency(pendingAmount)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {pendingCount} transactions
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Paid Out
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {formatCurrency(totalGross - pendingAmount)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {(commissions?.length ?? 0) - pendingCount} paid
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="calculator">Calculator</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full rounded-lg" />
            ))
          ) : !commissions || commissions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  No commission records yet. They will appear when transactions
                  have commission data.
                </p>
              </CardContent>
            </Card>
          ) : (
            commissions.map((c) => (
              <Card key={c.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="font-display text-base">
                          {c.transactions?.property_address || "Unknown Property"}
                        </CardTitle>
                        <Badge
                          variant={
                            c.payment_status === "paid"
                              ? "secondary"
                              : c.payment_status === "calculated"
                                ? "outline"
                                : "default"
                          }
                          className="text-xs capitalize"
                        >
                          {c.payment_status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground font-mono">
                        {c.transaction_id?.slice(0, 8) || "N/A"}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">
                        Sale Price
                      </div>
                      <div className="text-xl font-display font-bold">
                        {formatCurrency(
                          c.transactions?.sale_price ?? 0
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm font-medium">
                        Gross Commission
                      </span>
                      <span className="text-lg font-display font-bold">
                        {formatCurrency(Number(c.gross_commission))}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">
                        Commission Splits
                      </h4>
                      <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium">Agent</span>
                          <Badge variant="outline" className="text-xs">
                            {c.agent_split_percent}%
                          </Badge>
                        </div>
                        <span className="font-semibold">
                          {formatCurrency(Number(c.agent_split_amount))}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium">
                            Brokerage
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {c.brokerage_split_percent}%
                          </Badge>
                        </div>
                        <span className="font-semibold">
                          {formatCurrency(Number(c.brokerage_split_amount))}
                        </span>
                      </div>
                      {(Number(c.referral_fee) > 0 ||
                        Number(c.transaction_fee) > 0) && (
                        <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                          <span className="text-sm font-medium">
                            Fees & Referrals
                          </span>
                          <span className="font-semibold text-destructive">
                            -
                            {formatCurrency(
                              Number(c.referral_fee) +
                                Number(c.transaction_fee)
                            )}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <span className="text-sm font-medium">
                          Net Commission
                        </span>
                        <span className="text-lg font-display font-bold">
                          {formatCurrency(Number(c.net_commission))}
                        </span>
                      </div>
                    </div>
                    {(c.payment_status === "pending" ||
                      c.payment_status === "calculated") && (
                      <Button
                        className="w-full"
                        onClick={() => handleDisburse(c.id)}
                      >
                        Process Disbursement
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="calculator">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">
                Commission Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sale-price">Sale Price</Label>
                  <Input
                    id="sale-price"
                    type="number"
                    placeholder="675000"
                    value={calcPrice}
                    onChange={(e) => setCalcPrice(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commission-rate">
                    Commission Rate (%)
                  </Label>
                  <Input
                    id="commission-rate"
                    type="number"
                    placeholder="3"
                    step="0.1"
                    value={calcRate}
                    onChange={(e) => setCalcRate(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">
                    Gross Commission
                  </span>
                  <span className="text-2xl font-display font-bold">
                    {formatCurrency(calcGross)}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-medium">Configure Splits</h4>
                <div className="space-y-3">
                  {calcSplits.map((split, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Input
                        placeholder="Agent name"
                        className="flex-1"
                        value={split.name}
                        onChange={(e) =>
                          updateSplit(index, "name", e.target.value)
                        }
                      />
                      <Input
                        type="number"
                        placeholder="70"
                        className="w-24"
                        value={split.percentage}
                        onChange={(e) =>
                          updateSplit(index, "percentage", e.target.value)
                        }
                      />
                      <span className="text-sm text-muted-foreground shrink-0">
                        %
                      </span>
                      <span className="text-sm font-medium shrink-0 w-24 text-right">
                        {formatCurrency(
                          (calcGross *
                            (Number.parseFloat(split.percentage) || 0)) /
                            100
                        )}
                      </span>
                      {calcSplits.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeSplit(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove split</span>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  className="w-full bg-transparent gap-2"
                  onClick={addSplit}
                >
                  <Plus className="h-4 w-4" />
                  Add Split
                </Button>
              </div>

              <div className="p-3 border border-border rounded-lg text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Split</span>
                  <span
                    className={`font-medium ${
                      calcSplits.reduce(
                        (sum, s) =>
                          sum + (Number.parseFloat(s.percentage) || 0),
                        0
                      ) === 100
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {calcSplits.reduce(
                      (sum, s) =>
                        sum + (Number.parseFloat(s.percentage) || 0),
                      0
                    )}
                    %
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
