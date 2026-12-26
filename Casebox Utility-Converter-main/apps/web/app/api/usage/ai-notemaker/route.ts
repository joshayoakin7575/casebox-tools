import { NextResponse } from "next/server";
import { getUsageStatus } from "../../../../src/lib/usage-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const usage = await getUsageStatus(request, "ai-notemaker");
  return NextResponse.json(usage, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
