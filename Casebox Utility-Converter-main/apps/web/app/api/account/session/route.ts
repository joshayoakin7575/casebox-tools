import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; const secret = process.env.RESOURCE_TOKEN_SUBJECT_SECRET; const authorization = request.headers.get("authorization") ?? "";
  if (!url || !anon || !secret) return NextResponse.json({ error: "Account token synchronization is not configured." }, { status: 503 });
  const response = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: authorization }, cache: "no-store" });
  if (!response.ok) return NextResponse.json({ error: "Invalid or expired authentication token." }, { status: 401 });
  const user = await response.json(); const signature = createHmac("sha256", secret).update(user.id).digest("hex"); const result = NextResponse.json({ userId: user.id });
  result.cookies.set("rt_subject", `${user.id}.${signature}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 }); return result;
}
export async function DELETE() { const response = new NextResponse(null, { status: 204 }); response.cookies.set("rt_subject", "", { httpOnly: true, path: "/", maxAge: 0 }); return response; }
