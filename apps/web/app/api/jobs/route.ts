import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
const backend = process.env.BACKEND_API_URL; const secret = process.env.BACKEND_SHARED_SECRET;
export async function POST(request: Request) { const { userId } = await auth(); if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 }); if (!backend || !secret) return NextResponse.json({ error: "Backend is not configured" }, { status: 503 }); const body = await request.json(); const response = await fetch(`${backend}/api/jobs`, { method: "POST", headers: { "content-type": "application/json", "x-casebox-secret": secret }, body: JSON.stringify({ ...body, user_id: userId }), cache: "no-store" }); return NextResponse.json(await response.json(), { status: response.status }); }
