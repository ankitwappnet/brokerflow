"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Folder,
  FileText,
  Upload,
  Search,
  MoreHorizontal,
  Download,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { fetcher } from "@/lib/fetcher"

interface Document {
  id: string
  name: string
  type: string
  size: number
  url: string
  folder: string
  created_at: string
  updated_at: string
}

const FOLDERS = [
  "Transactions",
  "Templates",
  "Compliance",
  "Contracts",
  "Marketing",
  "Archive",
]

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [uploading, setUploading] = useState(false)

  const {
    data: documents,
    isLoading,
    mutate,
  } = useSWR<Document[]>("/api/documents", fetcher, {
    refreshInterval: 30000,
  })

  const filteredFiles = useMemo(() => {
    if (!documents) return []
    if (!searchQuery) return documents
    return documents.filter((f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [documents, searchQuery])

  // Compute folder stats from real data
  const folderStats = useMemo(() => {
    if (!documents) return FOLDERS.map((name) => ({ name, fileCount: 0, size: "0 B" }))
    return FOLDERS.map((name) => {
      const folderDocs = documents.filter((d) => d.folder === name)
      const totalSize = folderDocs.reduce(
        (sum, d) => sum + (Number(d.size) || 0),
        0
      )
      return { name, fileCount: folderDocs.length, size: formatFileSize(totalSize) }
    })
  }, [documents])

  const filteredFolders = useMemo(() => {
    if (!searchQuery) return folderStats
    return folderStats.filter((f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [folderStats, searchQuery])

  async function handleUpload() {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".pdf,.doc,.docx,.xlsx,.zip,.png,.jpg,.jpeg"
    input.multiple = true
    input.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files
      if (!files || files.length === 0) return

      setUploading(true)
      try {
        for (const file of Array.from(files)) {
          const formData = new FormData()
          formData.append("file", file)
          formData.append("folder", "Transactions")

          const res = await fetch("/api/documents", {
            method: "POST",
            body: formData,
          })

          if (res.ok) {
            toast.success(`${file.name} uploaded successfully`)
          } else {
            const err = await res.json()
            toast.error(`Failed to upload ${file.name}: ${err.error}`)
          }
        }
        mutate()
      } finally {
        setUploading(false)
      }
    }
    input.click()
  }

  async function handleDelete(id: string, name: string) {
    const res = await fetch(`/api/documents?id=${id}`, { method: "DELETE" })
    if (res.ok) {
      mutate()
      toast.success(`${name} deleted`)
    } else {
      toast.error("Failed to delete file")
    }
  }

  function handleDownload(doc: Document) {
    if (doc.url) {
      window.open(doc.url, "_blank")
    } else {
      toast.info("No download URL available")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Documents
          </h1>
          <p className="text-muted-foreground mt-1">
            Organize and access all your transaction documents
          </p>
        </div>
        <Button className="gap-2" onClick={handleUpload} disabled={uploading}>
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading..." : "Upload Document"}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Folders */}
      <div>
        <h2 className="text-lg font-display font-semibold mb-4">Folders</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-12 w-12 rounded-lg mb-4" />
                    <Skeleton className="h-5 w-24 mb-1" />
                    <Skeleton className="h-4 w-32" />
                  </CardContent>
                </Card>
              ))
            : filteredFolders.map((folder) => (
                <Card
                  key={folder.name}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Folder className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                    <h3 className="font-display font-semibold mb-1">
                      {folder.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {folder.fileCount} files {"•"} {folder.size}
                    </p>
                  </CardContent>
                </Card>
              ))}
        </div>
      </div>

      {/* Recent Files */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display">
            {searchQuery ? "Search Results" : "Recent Files"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-2">No documents found</p>
              <p className="text-sm text-muted-foreground">
                {documents && documents.length > 0
                  ? "Try adjusting your search"
                  : "Upload your first document to get started."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted shrink-0">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{file.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {file.type} {"•"} {formatFileSize(Number(file.size))}{" "}
                        {"•"} {file.folder} {"•"} {timeAgo(file.created_at)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-transparent gap-1"
                      onClick={() => handleDownload(file)}
                    >
                      <Download className="h-3 w-3" />
                      Download
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleDownload(file)}
                        >
                          Open
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            navigator.clipboard.writeText(file.url)
                            toast.success("Share link copied")
                          }}
                        >
                          Share
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(file.id, file.name)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
