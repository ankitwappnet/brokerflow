import { requireAdmin } from "@/lib/admin"

export async function GET() {
  const { error, user, supabase } = await requireAdmin()
  if (error) return error

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, avatar_url, role")
    .eq("id", user.id)
    .single()

  return Response.json({ user: { id: user.id, email: user.email, ...profile } })
}
