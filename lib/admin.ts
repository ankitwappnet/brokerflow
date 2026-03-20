import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function requireAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: NextResponse.json({ error: "Not authenticated" }, { status: 401 }), user: null, supabase }
  }

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) {
    return { error: NextResponse.json({ error: "Not authorized" }, { status: 403 }), user: null, supabase }
  }

  return { error: null, user, supabase }
}
