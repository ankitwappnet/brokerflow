"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, FileText, DollarSign, ArrowRightLeft, ShieldCheck, PenTool, AlertTriangle, Loader2 } from "lucide-react"
import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"

interface Metrics {
  totalUsers: number
  totalTransactions: number
  totalDocuments: number
  totalEsign: number
  totalCompliance: number
  totalRevenue: number
  totalCommissions: number
  activeTransactions: number
  complianceIssues: number
}

export default function AdminDashboardPage() {
  const { data, isLoading } = useSWR<Metrics>("/api/admin/metrics", fetcher, { refreshInterval: 15000 })

  const cards = [
    { label: "Total Users", value: data?.totalUsers ?? 0, icon: Users, color: "text-[oklch(0.65_0.15_230)]" },
    { label: "Transactions", value: data?.totalTransactions ?? 0, icon: ArrowRightLeft, color: "text-emerald-400" },
    { label: "Active Deals", value: data?.activeTransactions ?? 0, icon: FileText, color: "text-amber-400" },
    { label: "Documents", value: data?.totalDocuments ?? 0, icon: FileText, color: "text-cyan-400" },
    { label: "E-Signatures", value: data?.totalEsign ?? 0, icon: PenTool, color: "text-violet-400" },
    { label: "Compliance Items", value: data?.totalCompliance ?? 0, icon: ShieldCheck, color: "text-teal-400" },
    {
      label: "Total Revenue",
      value: `$${(data?.totalRevenue ?? 0).toLocaleString()}`,
      icon: DollarSign,
      color: "text-green-400",
    },
    {
      label: "Total Commissions",
      value: `$${(data?.totalCommissions ?? 0).toLocaleString()}`,
      icon: DollarSign,
      color: "text-emerald-400",
    },
    {
      label: "Compliance Issues",
      value: data?.complianceIssues ?? 0,
      icon: AlertTriangle,
      color: data?.complianceIssues ? "text-red-400" : "text-green-400",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-white">Admin Dashboard</h1>
        <p className="text-[oklch(0.6_0.01_220)] mt-1">Platform-wide overview and metrics</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[oklch(0.65_0.15_230)]" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Card
              key={card.label}
              className="border-[oklch(0.25_0.03_240)] bg-[oklch(0.18_0.03_240)]"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-[oklch(0.6_0.01_220)]">
                  {card.label}
                </CardTitle>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{card.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
