import { createHmac, timingSafeEqual } from "node:crypto";
import { normalizeDeviceId, DEVICE_ID_HEADER } from "./device-id";

export type UsageScope = "converter" | "ai-notemaker";
type UsageCheckOptions = { bytes?: number; units?: number };
type UsageCheckResult = { allowed: boolean; retryAfterSeconds: number; message: string };
export type UsageStatusEntry = { used: number; limit: number; remaining: number; windowSeconds: number; retryAfterSeconds: number; blocked: boolean; subjectLabel: string };
export type UsageStatusSnapshot = { blocked: boolean; retryAfterSeconds: number; message: string; count: UsageStatusEntry; bytes?: UsageStatusEntry };

const WINDOW_SECONDS = 4 * 60 * 60;
const positive = (value: string | undefined, fallback: number) => { const parsed = Number.parseInt(value ?? "", 10); return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback; };
const limits: Record<UsageScope, number> = {
  converter: positive(process.env.CONVERTER_USAGE_LIMIT, 100),
  "ai-notemaker": positive(process.env.AI_NOTEMAKER_USAGE_LIMIT, 100),
};

type Bucket = { allowed: boolean; capacity: number; remaining: number; used: number; reload_at: string; retry_after_seconds: number };
const cookieValue = (request: Request, name: string) => request.headers.get("cookie")?.split(";").map(v => v.trim()).find(v => v.startsWith(`${name}=`))?.slice(name.length + 1);
const signedUser = (request: Request) => {
  const raw = cookieValue(request, "rt_subject"); const secret = process.env.RESOURCE_TOKEN_SUBJECT_SECRET;
  if (!raw || !secret) return null;
  const [id, signature] = decodeURIComponent(raw).split("."); if (!id || !signature) return null;
  const expected = createHmac("sha256", secret).update(id).digest("hex");
  if (expected.length !== signature.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return null;
  return `user:${id}`;
};
const subject = (request: Request) => {
  const user = signedUser(request); if (user) return { key: user, label: "account" };
  const device = normalizeDeviceId(request.headers.get(DEVICE_ID_HEADER)?.trim() ?? "");
  if (device) return { key: `device:${device}`, label: "device" };
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "anonymous";
  return { key: `network:${ip.replace(/[^a-z0-9:.-]/gi, "-").slice(0, 80)}`, label: "network" };
};
async function bucket(request: Request, scope: UsageScope, cost: number, consume: boolean): Promise<Bucket> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, ""); const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase resource-token storage is not configured.");
  const response = await fetch(`${url}/rest/v1/rpc/use_resource_tokens`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_subject_key: subject(request).key, p_app_id: "Casebox Utility", p_scope: scope, p_cost: Math.max(Math.floor(cost), 0), p_capacity: limits[scope], p_window_seconds: WINDOW_SECONDS, p_consume: consume }), cache: "no-store" });
  if (!response.ok) throw new Error(`Resource-token database returned ${response.status}.`);
  const value = await response.json(); return (Array.isArray(value) ? value[0] : value) as Bucket;
}
const entry = (request: Request, scope: UsageScope, value: Bucket): UsageStatusEntry => ({ used: value.used, limit: value.capacity, remaining: value.remaining, windowSeconds: WINDOW_SECONDS, retryAfterSeconds: value.retry_after_seconds, blocked: value.remaining <= 0, subjectLabel: subject(request).label });
const message = (scope: UsageScope) => `Resource token limit reached for ${scope === "converter" ? "converter" : "NoteMaker"}.`;

export async function getUsageStatus(request: Request, scope: UsageScope): Promise<UsageStatusSnapshot> {
  const value = await bucket(request, scope, 0, false); const count = entry(request, scope, value);
  return { blocked: count.blocked, retryAfterSeconds: count.retryAfterSeconds, message: count.blocked ? message(scope) : "", count };
}
export async function peekUsageLimit(request: Request, scope: UsageScope, options: UsageCheckOptions = {}): Promise<UsageCheckResult> {
  const units = Math.max(Math.floor(options.units ?? 1), 1); const value = await bucket(request, scope, units, false); const allowed = value.remaining >= units;
  return { allowed, retryAfterSeconds: allowed ? 0 : value.retry_after_seconds, message: allowed ? "" : message(scope) };
}
export async function consumeUsageLimit(request: Request, scope: UsageScope, options: UsageCheckOptions = {}): Promise<UsageCheckResult> {
  const units = Math.max(Math.floor(options.units ?? 1), 1); const value = await bucket(request, scope, units, true);
  return { allowed: value.allowed, retryAfterSeconds: value.allowed ? 0 : value.retry_after_seconds, message: value.allowed ? "" : message(scope) };
}
