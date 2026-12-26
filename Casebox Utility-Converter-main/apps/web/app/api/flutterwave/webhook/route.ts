import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

export async function POST(request: Request) {
  const expected = process.env.FLW_SECRET_HASH ?? "";
  const received = request.headers.get("verif-hash") ?? "";
  const valid = expected.length === received.length && expected.length > 0 && timingSafeEqual(Buffer.from(expected), Buffer.from(received));
  if (!valid) return new NextResponse(null, { status: 401 });

  // Electricity providers should POST a verified reward payload here. The database
  // function is idempotent on purchase_reference and performs expiry extension atomically.
  const body = await request.json().catch(() => null) as {
    event?: string; user_id?: string; purchase_reference?: string;
    purchase_amount?: number; commission_amount?: number; reward_credits?: number;
  } | null;
  if (body?.event !== "electricity.purchase.success") return NextResponse.json({ received: true });
  const { user_id, purchase_reference, purchase_amount, commission_amount, reward_credits } = body;
  if (!user_id || !purchase_reference || !Number.isFinite(purchase_amount) || !Number.isInteger(reward_credits) || reward_credits <= 0) {
    return NextResponse.json({ error: "Invalid verified electricity reward payload." }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "Reward processing is not configured." }, { status: 503 });
  const response = await fetch(`${url}/rest/v1/rpc/apply_electricity_reward`, {
    method: "POST",
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_user_id: user_id, p_purchase_reference: purchase_reference, p_purchase_amount: purchase_amount, p_commission_amount: commission_amount ?? null, p_reward_credits: reward_credits }),
  });
  if (!response.ok) return NextResponse.json({ error: "Reward could not be recorded." }, { status: 502 });
  return NextResponse.json({ received: true });
}
