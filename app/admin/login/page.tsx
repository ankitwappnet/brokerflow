"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getSupabaseClient } from "@/lib/supabase/client"
import { Shield, AlertTriangle } from "lucide-react"

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const supabase = getSupabaseClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    // Verify admin status via API
    const res = await fetch("/api/admin/me")
    if (!res.ok) {
      await supabase.auth.signOut()
      setError("Access denied. This account does not have administrator privileges.")
      setLoading(false)
      return
    }

    router.push("/admin")
    router.refresh()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[oklch(0.12_0.03_240)] px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[oklch(0.65_0.15_230)]">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-display font-semibold text-white">BrokerFlow</span>
          </Link>
          <p className="text-sm text-[oklch(0.6_0.01_220)]">Administration Panel</p>
        </div>

        <Card className="border-[oklch(0.25_0.03_240)] bg-[oklch(0.18_0.03_240)]">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-display text-white">Admin Sign In</CardTitle>
            <CardDescription className="text-[oklch(0.6_0.01_220)]">
              Enter your administrator credentials to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin}>
              {error && (
                <div className="mb-4 p-3 text-sm text-red-400 bg-red-950/40 rounded-lg border border-red-900/50 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[oklch(0.8_0.01_220)]">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    className="border-[oklch(0.3_0.03_240)] bg-[oklch(0.15_0.03_240)] text-white placeholder:text-[oklch(0.45_0.01_220)]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-[oklch(0.8_0.01_220)]">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    className="border-[oklch(0.3_0.03_240)] bg-[oklch(0.15_0.03_240)] text-white placeholder:text-[oklch(0.45_0.01_220)]"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Verifying..." : "Sign in to Admin Panel"}
                </Button>
              </div>
            </form>

            <div className="mt-6 text-center text-sm">
              <Link href="/login" className="text-[oklch(0.65_0.15_230)] hover:underline">
                Back to regular sign in
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-[oklch(0.45_0.01_220)] mt-6">
          Unauthorized access attempts are logged and monitored.
        </p>
      </div>
    </div>
  )
}
