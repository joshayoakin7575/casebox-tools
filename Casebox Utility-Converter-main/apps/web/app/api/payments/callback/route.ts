import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url); const id = url.searchParams.get("transaction_id"); const txRef = url.searchParams.get("tx_ref");
  if (url.searchParams.get("status") !== "successful" || !id || !txRef) return NextResponse.redirect(new URL("/?payment=cancelled", url));
  const secretKey = process.env.FLW_SECRET_KEY; if (!secretKey) return NextResponse.redirect(new URL("/?payment=failed", url));
  const response = await fetch(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(id)}/verify`, { headers: { Authorization: `Bearer ${secretKey}` }, cache: "no-store" });
  const result = await response.json(); const data = result.data ?? {}; const expectedAmount = Number(process.env.FLW_PAYMENT_AMOUNT ?? "5000"); const expectedCurrency = (process.env.FLW_PAYMENT_CURRENCY ?? "NGN").toUpperCase();
  const valid = response.ok && data.status === "successful" && data.tx_ref === txRef && String(data.currency).toUpperCase() === expectedCurrency && Number(data.amount) >= expectedAmount;
  return NextResponse.redirect(new URL(`/?payment=${valid ? "successful" : "failed"}`, url));
}
