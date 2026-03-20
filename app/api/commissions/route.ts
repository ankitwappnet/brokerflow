import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch commissions with the related transaction data
    const { data: commissions, error } = await supabase
      .from("commissions")
      .select("*, transactions(property_address, sale_price, client_name, transaction_type)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(commissions)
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

    const body = await request.json()

    const grossCommission = Number(body.gross_commission) || 0
    const brokerageSplitPercent = Number(body.brokerage_split_percent) || 30
    const agentSplitPercent = 100 - brokerageSplitPercent
    const brokerageSplitAmount = (grossCommission * brokerageSplitPercent) / 100
    const agentSplitAmount = (grossCommission * agentSplitPercent) / 100
    const referralFee = Number(body.referral_fee) || 0
    const transactionFee = Number(body.transaction_fee) || 0
    const netCommission = agentSplitAmount - referralFee - transactionFee

    const { data: commission, error } = await supabase
      .from("commissions")
      .insert({
        transaction_id: body.transaction_id,
        user_id: user.id,
        gross_commission: grossCommission,
        brokerage_split_percent: brokerageSplitPercent,
        brokerage_split_amount: brokerageSplitAmount,
        agent_split_percent: agentSplitPercent,
        agent_split_amount: agentSplitAmount,
        referral_fee: referralFee,
        transaction_fee: transactionFee,
        net_commission: netCommission,
        payment_status: "pending",
        notes: body.notes || null,
      })
      .select("*, transactions(property_address, sale_price, client_name, transaction_type)")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(commission, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    const updateData: Record<string, unknown> = { ...body }
    if (body.payment_status === "paid") {
      updateData.payment_date = new Date().toISOString().split("T")[0]
    }
    delete updateData.id

    const { data: commission, error } = await supabase
      .from("commissions")
      .update(updateData)
      .eq("id", body.id)
      .eq("user_id", user.id)
      .select("*, transactions(property_address, sale_price, client_name, transaction_type)")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(commission)
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
