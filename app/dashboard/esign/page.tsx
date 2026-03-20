"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Upload, Send, FileText, CheckCircle2, Clock } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { fetcher } from "@/lib/fetcher"

interface ESignRequest {
  id: string
  document_name: string
  recipient_name: string
  recipient_email: string
  status: string
  message: string | null
  sent_date: string | null
  signed_date: string | null
  transaction_id: string | null
  created_at: string
}

function timeAgo(dateStr: string | null) {
  if (!dateStr) return ""
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days > 1 ? "s" : ""} ago`
}

export default function ESignPage() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [recipientName, setRecipientName] = useState("")
  const [recipientEmail, setRecipientEmail] = useState("")
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)

  const {
    data: requests,
    isLoading,
    mutate,
  } = useSWR<ESignRequest[]>("/api/esign", fetcher, {
    refreshInterval: 15000,
  })

  const pendingList = useMemo(
    () =>
      requests?.filter(
        (r) =>
          r.status === "Sent" ||
          r.status === "Pending" ||
          r.status === "sent" ||
          r.status === "pending" ||
          r.status === "viewed"
      ) ?? [],
    [requests]
  )

  const completedList = useMemo(
    () =>
      requests?.filter(
        (r) =>
          r.status === "Completed" ||
          r.status === "completed" ||
          r.status === "signed"
      ) ?? [],
    [requests]
  )

  function handleFileSelect() {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".pdf,.doc,.docx"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        setSelectedFile(file.name)
        toast.success(`${file.name} selected`)
      }
    }
    input.click()
  }

  async function handleSend() {
    if (!selectedFile || !recipientName || !recipientEmail) {
      toast.error("Please fill in all required fields")
      return
    }
    setSending(true)
    try {
      const res = await fetch("/api/esign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_name: selectedFile.replace(/\.[^.]+$/, ""),
          recipient_name: recipientName,
          recipient_email: recipientEmail,
          message: message || null,
        }),
      })
      if (res.ok) {
        setSelectedFile(null)
        setRecipientName("")
        setRecipientEmail("")
        setMessage("")
        mutate()
        toast.success(`Document sent to ${recipientName} for signature`)
      } else {
        const err = await res.json()
        toast.error(err.error || "Failed to send")
      }
    } finally {
      setSending(false)
    }
  }

  async function handleRemind(id: string) {
    toast.success("Reminder sent")
  }

  async function handleCancel(id: string) {
    const res = await fetch(`/api/esign/${id}`, { method: "DELETE" })
    if (res.ok) {
      mutate()
      toast.success("Signature request cancelled")
    } else {
      toast.error("Failed to cancel request")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            E-Sign
          </h1>
          <p className="text-muted-foreground mt-1">
            Send documents for signature and track completion status
          </p>
        </div>
      </div>

      <Tabs defaultValue="send" className="space-y-6">
        <TabsList>
          <TabsTrigger value="send">Send for Signature</TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({pendingList.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedList.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="send" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Upload Document</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <button
                type="button"
                onClick={handleFileSelect}
                className="w-full border-2 border-dashed border-border rounded-lg p-12 text-center hover:border-primary/50 transition-colors cursor-pointer"
              >
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-display font-semibold mb-2">
                  {selectedFile || "Upload your document"}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {selectedFile
                    ? "Click to change file"
                    : "Drag and drop your file here, or click to browse"}
                </p>
                <span className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-transparent h-9 px-4 py-2 hover:bg-accent hover:text-accent-foreground">
                  {selectedFile ? "Change File" : "Select File"}
                </span>
              </button>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="recipient-name">Recipient Name</Label>
                  <Input
                    id="recipient-name"
                    placeholder="John Doe"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recipient-email">Recipient Email</Label>
                  <Input
                    id="recipient-email"
                    type="email"
                    placeholder="john@example.com"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message (Optional)</Label>
                <Textarea
                  id="message"
                  placeholder="Add a personal message for the recipient..."
                  className="resize-none"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <Button
                className="w-full gap-2"
                onClick={handleSend}
                disabled={
                  sending ||
                  !selectedFile ||
                  !recipientName ||
                  !recipientEmail
                }
              >
                <Send className="h-4 w-4" />
                {sending ? "Sending..." : "Send for Signature"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">
                Pending Signatures
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full rounded-lg" />
                  ))}
                </div>
              ) : pendingList.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    No pending signature requests
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingList.map((sig) => (
                    <div
                      key={sig.id}
                      className="flex items-start justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-start gap-4 flex-1">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted shrink-0">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium truncate">
                              {sig.document_name}
                            </h4>
                            <Badge
                              variant={
                                sig.status === "viewed"
                                  ? "secondary"
                                  : "outline"
                              }
                              className="text-xs"
                            >
                              {sig.status === "viewed" ? (
                                <>
                                  <Clock className="h-3 w-3 mr-1" />
                                  Viewed
                                </>
                              ) : (
                                "Pending"
                              )}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm">
                            <span className="text-muted-foreground">
                              To:{" "}
                              <span className="text-foreground font-medium">
                                {sig.recipient_name}
                              </span>
                            </span>
                            <span className="text-muted-foreground">
                              Sent {timeAgo(sig.sent_date)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-transparent"
                          onClick={() => handleRemind(sig.id)}
                        >
                          Remind
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancel(sig.id)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display">
                Completed Signatures
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full rounded-lg" />
                  ))}
                </div>
              ) : completedList.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    No completed signatures yet
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {completedList.map((sig) => (
                    <div
                      key={sig.id}
                      className="flex items-start justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-start gap-4 flex-1">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10 shrink-0">
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">
                              {sig.document_name}
                            </h4>
                            <Badge variant="secondary" className="text-xs">
                              Completed
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm">
                            <span className="text-muted-foreground">
                              Signed by:{" "}
                              <span className="text-foreground font-medium">
                                {sig.recipient_name}
                              </span>
                            </span>
                            <span className="text-muted-foreground">
                              Completed {timeAgo(sig.signed_date)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-transparent"
                        onClick={() =>
                          toast.success(
                            `Downloading ${sig.document_name}...`
                          )
                        }
                      >
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
