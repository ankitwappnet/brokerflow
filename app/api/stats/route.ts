import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Run all queries in parallel for speed
    const [
      totalTxnResult,
      activeTxnResult,
      pendingSigResult,
      closedTxnResult,
      complianceIssuesResult,
      recentTxnResult,
      activityResult,
    ] = await Promise.all([
      supabase
        .from("transactions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("transactions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .in("status", ["active", "Active", "in-escrow", "pending-signature"]),
      supabase
        .from("esign_requests")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .in("status", ["Pending", "Sent", "pending", "sent"]),
      supabase
        .from("transactions")
        .select("sale_price, commission_amount")
        .eq("user_id", user.id)
        .in("status", ["Closed", "closed"]),
      supabase
        .from("compliance_checklists")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .in("status", ["overdue", "Overdue", "missing", "Missing"]),
      supabase
        .from("transactions")
        .select("id, property_address, status, client_name, sale_price, transaction_type, closing_date, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10),
    ])

    const totalVolume =
      closedTxnResult.data?.reduce(
        (sum, t) => sum + (Number(t.sale_price) || 0),
        0
      ) || 0
    const totalCommissions =
      closedTxnResult.data?.reduce(
        (sum, t) => sum + (Number(t.commission_amount) || 0),
        0
      ) || 0

    return NextResponse.json({
      totalTransactions: totalTxnResult.count || 0,
      activeTransactions: activeTxnResult.count || 0,
      totalVolume,
      totalCommissions,
      pendingSignatures: pendingSigResult.count || 0,
      complianceIssues: complianceIssuesResult.count || 0,
      recentTransactions: recentTxnResult.data || [],
      activity: activityResult.data || [],
    })
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
