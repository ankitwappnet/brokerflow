import { requireAdmin } from "@/lib/admin"
import { type NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  const { error, supabase } = await requireAdmin()
  if (error) return error

  const { searchParams } = request.nextUrl
  const search = searchParams.get("search") || ""
  const filter = searchParams.get("filter") || "all"
  const page = Number(searchParams.get("page") || "1")
  const limit = 20
  const offset = (page - 1) * limit

  let query = supabase
    .from("profiles")
    .select("id, full_name, email, role, avatar_url, is_admin, banned, banned_reason, created_at", { count: "exact" })

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
  }

  if (filter === "banned") query = query.eq("banned", true)
  else if (filter === "admins") query = query.eq("is_admin", true)
  else if (filter === "active") query = query.eq("banned", false)

  const { data, count, error: dbError } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1)

  if (dbError) return Response.json({ error: dbError.message }, { status: 500 })

  return Response.json({ users: data || [], total: count || 0, page, limit })
}
