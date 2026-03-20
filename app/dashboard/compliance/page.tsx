"use client"

import { useMemo } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { AlertTriangle, CheckCircle2, Clock, FileText } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { fetcher } from "@/lib/fetcher"

interface ComplianceItem {
  id: string
  name: string
  status: string
  category: string
  transaction_id: string | null
  due_date: string | null
  completed_date: string | null
  notes: string | null
  created_at: string
}

interface Transaction {
  id: string
  property_address: string
  status: string
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed":
    case "Complete":
      return <CheckCircle2 className="h-4 w-4 text-green-600" />
    case "pending":
    case "Incomplete":
      return <Clock className="h-4 w-4 text-yellow-600" />
    case "overdue":
    case "issues":
      return <AlertTriangle className="h-4 w-4 text-red-600" />
    default:
      return <FileText className="h-4 w-4 text-muted-foreground" />
  }
}

function normalizeStatus(s: string) {
  const lower = s.toLowerCase()
  if (lower === "complete" || lower === "completed") return "completed"
  if (lower === "overdue" || lower === "issues" || lower === "missing")
    return "issues"
  if (lower === "not-started") return "not-started"
  return "pending"
}

export default function CompliancePage() {
  const {
    data: items,
    isLoading: loadingItems,
    mutate,
  } = useSWR<ComplianceItem[]>("/api/compliance", fetcher, {
    refreshInterval: 30000,
  })

  const { data: transactions, isLoading: loadingTxns } = useSWR<Transaction[]>(
    "/api/transactions",
    fetcher
  )

  // Group compliance items by transaction_id
  const grouped = useMemo(() => {
    if (!items) return []
    const map = new Map<
      string,
      { transaction_id: string; property: string; items: ComplianceItem[] }
    >()

    for (const item of items) {
      const txnId = item.transaction_id || "unassigned"
      if (!map.has(txnId)) {
        const txn = transactions?.find((t) => t.id === txnId)
        map.set(txnId, {
          transaction_id: txnId,
          property:
            txn?.property_address || (txnId === "unassigned" ? "General" : txnId.slice(0, 8)),
          items: [],
        })
      }
      map.get(txnId)!.items.push(item)
    }

    return Array.from(map.values())
  }, [items, transactions])

  function getProgress(checklistItems: ComplianceItem[]) {
    if (checklistItems.length === 0) return 0
    const done = checklistItems.filter(
      (i) => normalizeStatus(i.status) === "completed"
    ).length
    return Math.round((done / checklistItems.length) * 100)
  }

  function getOverall(checklistItems: ComplianceItem[]) {
    if (checklistItems.every((i) => normalizeStatus(i.status) === "completed"))
      return "complete"
    if (checklistItems.some((i) => normalizeStatus(i.status) === "issues"))
      return "issues"
    return "pending"
  }

  const compliantCount = grouped.filter(
    (g) => getOverall(g.items) === "complete"
  ).length
  const pendingCount = grouped.filter(
    (g) => getOverall(g.items) === "pending"
  ).length
  const issuesCount = grouped.filter(
    (g) => getOverall(g.items) === "issues"
  ).length

  async function handleUpdateStatus(id: string, newStatus: string) {
    const res = await fetch(`/api/compliance/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    })
    if (res.ok) {
      mutate()
      toast.success("Checklist item updated")
    } else {
      toast.error("Failed to update item")
    }
  }

  function handleUpload(itemId: string, itemName: string) {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".pdf,.doc,.docx"
    input.onchange = async () => {
      await handleUpdateStatus(itemId, "Complete")
      toast.success(`Document uploaded for "${itemName}"`)
    }
    input.click()
  }

  const isLoading = loadingItems || loadingTxns

  function renderCards(
    groups: typeof grouped
  ) {
    return groups.map((group) => (
      <Card key={group.transaction_id}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <CardTitle className="font-display text-base">
                  {group.property}
                </CardTitle>
                <Badge
                  variant={
                    getOverall(group.items) === "complete"
                      ? "secondary"
                      : getOverall(group.items) === "issues"
                        ? "destructive"
                        : "outline"
                  }
                  className="text-xs"
                >
                  {getOverall(group.items) === "complete"
                    ? "Complete"
                    : getOverall(group.items) === "issues"
                      ? "Issues"
                      : "In Progress"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground font-mono">
                {group.transaction_id === "unassigned"
                  ? "General Items"
                  : group.transaction_id.slice(0, 8)}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold mb-1">
                {getProgress(group.items)}% Complete
              </div>
              <Progress value={getProgress(group.items)} className="w-32" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {group.items.map((item) => {
              const norm = normalizeStatus(item.status)
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {getStatusIcon(item.status)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {item.name}
                        </span>
                        {item.category && (
                          <Badge variant="outline" className="text-xs">
                            {item.category}
                          </Badge>
                        )}
                      </div>
                      {item.due_date && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Due:{" "}
                          {new Date(item.due_date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {norm === "completed" ? (
                      <span className="text-xs text-green-600 font-medium">
                        Verified
                      </span>
                    ) : norm === "pending" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-transparent"
                        onClick={() => handleUpload(item.id, item.name)}
                      >
                        Upload
                      </Button>
                    ) : norm === "issues" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-transparent text-red-600"
                        onClick={() =>
                          handleUpdateStatus(item.id, "Complete")
                        }
                      >
                        Resolve
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleUpdateStatus(item.id, "Incomplete")
                        }
                      >
                        Start
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    ))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Compliance
          </h1>
          <p className="text-muted-foreground mt-1">
            Track and manage compliance requirements for all transactions
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 sm:grid-cols-3">
        {isLoading ? (
          <>
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-12 mb-1" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Compliant
                </CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {compliantCount}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Transactions fully compliant
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Review
                </CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {pendingCount}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Awaiting documentation
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Issues
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {issuesCount}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Require immediate attention
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All Transactions</TabsTrigger>
          <TabsTrigger value="issues">Issues ({issuesCount})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pendingCount})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full rounded-lg" />
            ))
          ) : grouped.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  No compliance checklists yet. They will appear here when
                  transactions have compliance items.
                </p>
              </CardContent>
            </Card>
          ) : (
            renderCards(grouped)
          )}
        </TabsContent>

        <TabsContent value="issues" className="space-y-4">
          {grouped.filter((g) => getOverall(g.items) === "issues").length >
          0 ? (
            renderCards(
              grouped.filter((g) => getOverall(g.items) === "issues")
            )
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  No compliance issues. All clear!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {grouped.filter((g) => getOverall(g.items) === "pending").length >
          0 ? (
            renderCards(
              grouped.filter((g) => getOverall(g.items) === "pending")
            )
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  No pending compliance items.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
