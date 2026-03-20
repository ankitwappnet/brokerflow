import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const email = "admin@brokerflow.demo"
const password = "Admin123!"

async function seed() {
  // Check if user already exists
  const { data: existing } = await supabase.auth.admin.listUsers()
  const found = existing?.users?.find((u) => u.email === email)

  let userId

  if (found) {
    userId = found.id
    await supabase.auth.admin.updateUserById(userId, { password, email_confirm: true })
    console.log("Existing user found, password updated:", userId)
  } else {
    const { data: created, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: "Demo Admin" },
    })
    if (error) {
      console.error("Failed to create user:", error.message)
      process.exit(1)
    }
    userId = created.user.id
    console.log("Created new user:", userId)
  }

  // Upsert profile with admin flag
  const { error: profileError } = await supabase.from("profiles").upsert(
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

  if (profileError) {
    console.error("Profile upsert error:", profileError.message)
  } else {
    console.log("Profile upserted with is_admin=true")
  }

  console.log("Done! Login with:", email, "/", password)
}

seed()
