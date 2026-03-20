import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch transactions for chart data
    const { data: transactions } = await supabase
      .from("transactions")
      .select("sale_price, transaction_type, status, closing_date, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })

    // Fetch commissions for revenue data
    const { data: commissions } = await supabase
      .from("commissions")
      .select("amount, commission_rate, status, created_at")
      .eq("user_id", user.id)

    // Aggregate by month
    const monthlyData: Record<string, { count: number; volume: number; commissions: number }> = {}
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

    // Initialize last 6 months
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = months[d.getMonth()]
      monthlyData[key] = { count: 0, volume: 0, commissions: 0 }
    }

    for (const t of transactions || []) {
      const d = new Date(t.created_at)
      const key = months[d.getMonth()]
      if (monthlyData[key]) {
        monthlyData[key].count += 1
        monthlyData[key].volume += t.sale_price || 0
      }
    }

    for (const c of commissions || []) {
      const d = new Date(c.created_at)
      const key = months[d.getMonth()]
      if (monthlyData[key]) {
        monthlyData[key].commissions += c.amount || 0
      }
    }

    const transactionData = Object.entries(monthlyData).map(([month, d]) => ({
      month,
      count: d.count,
    }))

    const revenueData = Object.entries(monthlyData).map(([month, d]) => ({
      month,
      revenue: d.volume,
      commissions: d.commissions,
    }))

    // Transaction type breakdown
    const typeMap: Record<string, number> = {}
    for (const t of transactions || []) {
      const type = t.transaction_type || "other"
      typeMap[type] = (typeMap[type] || 0) + 1
    }
    const typeBreakdown = Object.entries(typeMap).map(([type, count]) => ({ type, count }))

    // Summary stats
    const total = transactions?.length ?? 0
    const closedCount = transactions?.filter(t => t.status === "closed").length ?? 0
    const totalVolume = transactions?.reduce((sum, t) => sum + (t.sale_price || 0), 0) ?? 0
    const totalCommissions = commissions?.reduce((sum, c) => sum + (c.amount || 0), 0) ?? 0
    const avgDealSize = total > 0 ? totalVolume / total : 0

    return NextResponse.json({
      transactionData,
      revenueData,
      typeBreakdown,
      summary: {
        totalTransactions: total,
        closedTransactions: closedCount,
        totalVolume,
        totalCommissions,
        avgDealSize,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
