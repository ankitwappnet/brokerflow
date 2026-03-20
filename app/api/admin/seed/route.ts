import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

export async function POST() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Missing Supabase env vars" }, { status: 500 })
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const email = "admin@brokerflow.demo"
  const password = "Admin123!"

  // Check if user already exists
  const { data: existing } = await supabase.auth.admin.listUsers()
  const found = existing?.users?.find((u) => u.email === email)

  let userId: string

  if (found) {
    userId = found.id
    // Update password in case it changed
    await supabase.auth.admin.updateUserById(userId, { password, email_confirm: true })
  } else {
    // Create user with confirmed email
    const { data: created, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: "Demo Admin" },
    })

    if (error || !created.user) {
      return NextResponse.json({ error: error?.message || "Failed to create user" }, { status: 500 })
    }

    userId = created.user.id
  }

  // Upsert profile with admin flag
  await supabase.from("profiles").upsert(
    {
      id: userId,
      full_name: "Demo Admin",
      email,
      role: "admin",
      is_admin: true,
      banned: false,
    },
    { onConflict: "id" }
  )

  return NextResponse.json({ success: true, email, password, userId })
}
