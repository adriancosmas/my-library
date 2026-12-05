import { NextResponse } from "next/server"

/**
 * Browsers send `Origin` on every POST fetch. Rejecting missing or foreign origins stops other
 * sites from posting on a visitor's behalf and blocks the simplest scripted spam of the
 * write endpoints. Returns a 403 response to send, or null when the request may proceed.
 */
export function rejectCrossOrigin(req: Request): NextResponse | null {
  const origin = req.headers.get("origin")
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host")
  try {
    if (origin && host && new URL(origin).host === host) return null
  } catch {}
  return NextResponse.json({ error: "forbidden" }, { status: 403 })
}
