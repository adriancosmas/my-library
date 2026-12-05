import { createHash } from "node:crypto"
import { NextResponse } from "next/server"
import { getSupabaseClient } from "./supabaseClient"

/**
 * Per-visitor limits for the public write routes. `/api/view` has none on purpose: it runs on
 * every page load, so a second database call there would double the cost of each visit;
 * its bot filter and same-origin check cover it. Counts live in Supabase
 * (`supabase/add_rate_limits.sql`) because serverless instances share no memory.
 * The key is a salted hash of the IP, so no address is stored.
 */
export const LIMITS = {
  click: { limit: 60, windowSeconds: 60 },
  submit: { limit: 5, windowSeconds: 3600 },
  feedback: { limit: 5, windowSeconds: 3600 },
} as const

/**
 * Returns a 429 response when the visitor is over the limit for `bucket`, else null.
 * Fails open: without Supabase, or before the migration runs, every request passes.
 */
export async function rejectRateLimited(req: Request, bucket: keyof typeof LIMITS): Promise<NextResponse | null> {
  const client = getSupabaseClient()
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
  if (!client || !ip) return null

  const { limit, windowSeconds } = LIMITS[bucket]
  const key = createHash("sha256")
    .update(`${process.env.VISITOR_SALT ?? "best-tools"}|rate|${ip}`)
    .digest("hex")
    .slice(0, 32)

  const { data, error } = await client.rpc("rate_limit_hit", {
    p_key: `${bucket}:${key}`,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  })
  if (error || data !== false) return null
  return NextResponse.json(
    { error: "Too many requests. Try again later." },
    { status: 429, headers: { "Retry-After": String(windowSeconds) } },
  )
}
