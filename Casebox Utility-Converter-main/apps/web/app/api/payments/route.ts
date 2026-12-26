import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secretKey = process.env.FLW_SECRET_KEY;
  const authorization = request.headers.get("authorization") ?? "";
  if (!supabaseUrl || !anonKey || !secretKey) return NextResponse.json({ error: "Authentication or payments are not configured." }, { status: 503 });
  const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: authorization }, cache: "no-store" });
  if (!userResponse.ok) return NextResponse.json({ error: "Sign in before making a payment." }, { status: 401 });
  const user = await userResponse.json();
  const amount = Number(process.env.FLW_PAYMENT_AMOUNT ?? "5000");
  const currency = (process.env.FLW_PAYMENT_CURRENCY ?? "NGN").toUpperCase();
  const txRef = `web-${crypto.randomUUID()}`;
  const origin = new URL(request.url).origin;
  const response = await fetch("https://api.flutterwave.com/v3/payments", { method: "POST", headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ tx_ref: txRef, amount, currency, redirect_url: `${origin}/api/payments/callback`, customer: { email: user.email ?? `${user.id}@phone.user`, name: user.user_metadata?.full_name ?? "Customer", phonenumber: user.phone ?? "" }, customizations: { title: process.env.FLW_PAYMENT_TITLE ?? "Premium access", description: "Direct test payment" }, meta: { user_id: user.id } }) });
  const result = await response.json();
  if (!response.ok || result.status !== "success") return NextResponse.json({ error: result.message ?? "Flutterwave could not initialize payment." }, { status: 502 });
  return NextResponse.json({ link: result.data.link, txRef });
}
