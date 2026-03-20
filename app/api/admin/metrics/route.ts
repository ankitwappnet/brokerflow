import { requireAdmin } from "@/lib/admin"

export async function GET() {
  const { error, supabase } = await requireAdmin()
  if (error) return error

  const [profiles, transactions, documents, commissions, esign, compliance] = await Promise.all([
    supabase.from("profiles").select("id, created_at, banned", { count: "exact", head: true }),
    supabase.from("transactions").select("id, sale_price, status", { count: "exact" }),
    supabase.from("documents").select("id", { count: "exact", head: true }),
    supabase.from("commissions").select("id, net_commission"),
    supabase.from("esign_requests").select("id", { count: "exact", head: true }),
    supabase.from("compliance_checklists").select("id, status", { count: "exact" }),
  ])

  const totalRevenue = (transactions.data || []).reduce((sum, t) => sum + Number(t.sale_price || 0), 0)
  const totalCommissions = (commissions.data || []).reduce((sum, c) => sum + Number(c.net_commission || 0), 0)
  const activeTransactions = (transactions.data || []).filter((t) => t.status === "active" || t.status === "pending").length
  const complianceIssues = (compliance.data || []).filter((c) => c.status === "overdue" || c.status === "issue").length

  return Response.json({
    totalUsers: profiles.count || 0,
    totalTransactions: transactions.count || 0,
    totalDocuments: documents.count || 0,
    totalEsign: esign.count || 0,
    totalCompliance: compliance.count || 0,
    totalRevenue,
    totalCommissions,
    activeTransactions,
    complianceIssues,
    recentUsers: [],
  })
}
