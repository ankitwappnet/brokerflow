import { requireAdmin } from "@/lib/admin"
import { type NextRequest } from "next/server"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error, user, supabase } = await requireAdmin()
  if (error) return error

  const { id } = await params
  const body = await request.json()
  const { action, reason } = body

  if (id === user.id) {
    return Response.json({ error: "Cannot modify your own account" }, { status: 400 })
  }

  let update: Record<string, unknown> = {}

  switch (action) {
    case "ban":
      update = { banned: true, banned_reason: reason || "Banned by admin" }
      break
    case "unban":
      update = { banned: false, banned_reason: null }
      break
    case "promote":
      update = { is_admin: true }
      break
    case "demote":
      update = { is_admin: false }
      break
    default:
      return Response.json({ error: "Invalid action" }, { status: 400 })
  }

  const { error: dbError } = await supabase.from("profiles").update(update).eq("id", id)

  if (dbError) return Response.json({ error: dbError.message }, { status: 500 })

  // Log action
  await supabase.from("activity_log").insert({
    user_id: user.id,
    action: `admin_${action}_user`,
    entity_type: "user",
    entity_id: id,
    description: `Admin ${action} user ${id}${reason ? `: ${reason}` : ""}`,
  })

  return Response.json({ success: true })
}
