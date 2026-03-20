import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const transactionId = searchParams.get("transactionId")
    const folder = searchParams.get("folder")

    let query = supabase
      .from("documents")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (transactionId) {
      query = query.eq("transaction_id", transactionId)
    }
    if (folder) {
      query = query.eq("folder", folder)
    }

    const { data: documents, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(documents)
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const contentType = request.headers.get("content-type") || ""

    // Handle file upload via FormData
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData()
      const file = formData.get("file") as File
      const folder = (formData.get("folder") as string) || "Transactions"

      if (!file) {
        return NextResponse.json(
          { error: "No file provided" },
          { status: 400 }
        )
      }

      const ext = file.name.split(".").pop()
      const storagePath = `${user.id}/${folder}/${Date.now()}-${file.name}`

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        })

      if (uploadError) {
        return NextResponse.json(
          { error: uploadError.message },
          { status: 500 }
        )
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("documents").getPublicUrl(storagePath)

      const { data: document, error: dbError } = await supabase
        .from("documents")
        .insert({
          name: file.name,
          type: ext?.toUpperCase() || "FILE",
          size: file.size,
          url: publicUrl,
          folder,
          user_id: user.id,
          uploaded_by: user.id,
        })
        .select()
        .single()

      if (dbError) {
        return NextResponse.json({ error: dbError.message }, { status: 500 })
      }

      return NextResponse.json(document, { status: 201 })
    }

    // Handle JSON metadata-only insert
    const body = await request.json()

    const { data: document, error } = await supabase
      .from("documents")
      .insert({
        ...body,
        user_id: user.id,
        uploaded_by: user.id,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(document, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { error: "Document ID required" },
        { status: 400 }
      )
    }

    // Get doc to find storage path
    const { data: doc } = await supabase
      .from("documents")
      .select("url")
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    // Delete from database
    const { error } = await supabase
      .from("documents")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Try to delete from storage too (non-blocking)
    if (doc?.url) {
      try {
        const urlParts = doc.url.split("/documents/")
        if (urlParts[1]) {
          await supabase.storage.from("documents").remove([urlParts[1]])
        }
      } catch {
        // Storage deletion is best-effort
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
