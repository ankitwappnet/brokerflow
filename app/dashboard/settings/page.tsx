"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import useSWR from "swr"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Building2, Bell, Shield, CreditCard, Zap } from "lucide-react"
import { getSupabaseClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { fetcher } from "@/lib/fetcher"

interface Profile {
  id: string
  full_name: string | null
  email: string | null
  phone: string | null
  company_name: string | null
  avatar_url: string | null
}

export default function SettingsPage() {
  const searchParams = useSearchParams()
  const defaultTab = searchParams.get("tab") || "brokerage"

  const {
    data: profile,
    isLoading: loadingProfile,
    mutate: mutateProfile,
  } = useSWR<Profile>("/api/profile", fetcher)

  const [brokerageInfo, setBrokerageInfo] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
  })
  const [savingBrokerage, setSavingBrokerage] = useState(false)

  // Sync profile data into form state
  useEffect(() => {
    if (profile) {
      setBrokerageInfo({
        name: profile.full_name || "",
        phone: profile.phone || "",
        email: profile.email || "",
        company: profile.company_name || "",
      })
    }
  }, [profile])

  const [notifications, setNotifications] = useState({
    transactionUpdates: true,
    signatureRequests: true,
    complianceAlerts: true,
    commissionReports: false,
    marketingEmails: false,
  })
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  })
  const [savingPassword, setSavingPassword] = useState(false)

  async function handleSaveBrokerage() {
    setSavingBrokerage(true)
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: brokerageInfo.name,
          phone: brokerageInfo.phone,
          company_name: brokerageInfo.company,
        }),
      })
      if (res.ok) {
        mutateProfile()
        toast.success("Profile information saved")
      } else {
        const err = await res.json()
        toast.error(err.error || "Failed to save")
      }
    } finally {
      setSavingBrokerage(false)
    }
  }

  function handleCancelBrokerage() {
    if (profile) {
      setBrokerageInfo({
        name: profile.full_name || "",
        phone: profile.phone || "",
        email: profile.email || "",
        company: profile.company_name || "",
      })
    }
    toast.info("Changes discarded")
  }

  function handleNotificationToggle(key: keyof typeof notifications) {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
    toast.success("Notification preference updated")
  }

  async function handleUpdatePassword() {
    if (passwords.new !== passwords.confirm) {
      toast.error("Passwords do not match")
      return
    }
    if (passwords.new.length < 6) {
      toast.error("Password must be at least 6 characters")
      return
    }
    setSavingPassword(true)
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.auth.updateUser({
        password: passwords.new,
      })
      if (error) {
        toast.error(error.message)
      } else {
        toast.success("Password updated successfully")
        setPasswords({ current: "", new: "", confirm: "" })
      }
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">
          Settings
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your brokerage settings and preferences
        </p>
      </div>

      <Tabs defaultValue={defaultTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="brokerage">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        <TabsContent value="brokerage">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                <CardTitle className="font-display">
                  Profile Information
                </CardTitle>
              </div>
              <CardDescription>
                Update your profile and contact information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {loadingProfile ? (
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="brokerage-name">Full Name</Label>
                      <Input
                        id="brokerage-name"
                        value={brokerageInfo.name}
                        onChange={(e) =>
                          setBrokerageInfo((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Company Name</Label>
                      <Input
                        id="company"
                        value={brokerageInfo.company}
                        onChange={(e) =>
                          setBrokerageInfo((prev) => ({
                            ...prev,
                            company: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={brokerageInfo.phone}
                        onChange={(e) =>
                          setBrokerageInfo((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="settings-email">Email</Label>
                      <Input
                        id="settings-email"
                        type="email"
                        value={brokerageInfo.email}
                        disabled
                        className="opacity-60"
                      />
                    </div>
                  </div>
                  <Separator />
                  <div className="flex justify-end gap-3">
                    <Button
                      variant="outline"
                      className="bg-transparent"
                      onClick={handleCancelBrokerage}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveBrokerage}
                      disabled={savingBrokerage}
                    >
                      {savingBrokerage ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                <CardTitle className="font-display">
                  Notification Preferences
                </CardTitle>
              </div>
              <CardDescription>
                Choose what notifications you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {[
                  {
                    key: "transactionUpdates" as const,
                    label: "Transaction Updates",
                    desc: "Get notified when transaction status changes",
                  },
                  {
                    key: "signatureRequests" as const,
                    label: "Signature Requests",
                    desc: "Notifications when documents need signatures",
                  },
                  {
                    key: "complianceAlerts" as const,
                    label: "Compliance Alerts",
                    desc: "Alerts for compliance issues and deadlines",
                  },
                  {
                    key: "commissionReports" as const,
                    label: "Commission Reports",
                    desc: "Weekly commission summary reports",
                  },
                  {
                    key: "marketingEmails" as const,
                    label: "Marketing Emails",
                    desc: "Product updates and feature announcements",
                  },
                ].map((item, i) => (
                  <div key={item.key}>
                    {i > 0 && <Separator className="mb-4" />}
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>{item.label}</Label>
                        <p className="text-sm text-muted-foreground">
                          {item.desc}
                        </p>
                      </div>
                      <Switch
                        checked={notifications[item.key]}
                        onCheckedChange={() =>
                          handleNotificationToggle(item.key)
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                <CardTitle className="font-display">
                  Security Settings
                </CardTitle>
              </div>
              <CardDescription>
                Manage your account security and authentication
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-3">Change Password</h3>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="current-password">
                        Current Password
                      </Label>
                      <Input
                        id="current-password"
                        type="password"
                        value={passwords.current}
                        onChange={(e) =>
                          setPasswords((prev) => ({
                            ...prev,
                            current: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input
                        id="new-password"
                        type="password"
                        value={passwords.new}
                        onChange={(e) =>
                          setPasswords((prev) => ({
                            ...prev,
                            new: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">
                        Confirm New Password
                      </Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        value={passwords.confirm}
                        onChange={(e) =>
                          setPasswords((prev) => ({
                            ...prev,
                            confirm: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <Button
                      size="sm"
                      onClick={handleUpdatePassword}
                      disabled={savingPassword || !passwords.new}
                    >
                      {savingPassword ? "Updating..." : "Update Password"}
                    </Button>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Button variant="outline" className="bg-transparent">
                    Enable
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                <CardTitle className="font-display">
                  Billing & Subscription
                </CardTitle>
              </div>
              <CardDescription>
                Manage your subscription and payment methods
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 border border-border rounded-lg bg-muted/30">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-display font-semibold text-lg">
                      Growth Plan
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Up to 200 transactions per month
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-display font-bold">
                      $297
                    </div>
                    <p className="text-sm text-muted-foreground">per month</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="bg-transparent">
                    Change Plan
                  </Button>
                  <Button variant="outline" className="bg-transparent text-destructive hover:text-destructive">
                    Cancel Subscription
                  </Button>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-sm font-medium mb-3">Payment Method</h3>
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded bg-muted">
                      <CreditCard className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-medium">Visa ending in 4242</div>
                      <div className="text-sm text-muted-foreground">
                        Expires 12/2025
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-transparent"
                  >
                    Update
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
