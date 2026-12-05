import { timingSafeEqual } from "node:crypto"
import { revalidatePath, revalidateTag } from "next/cache"
import { NextResponse } from "next/server"
import { LIBRARIES_CACHE_TAG } from "@/lib/libraries"

/**
 * Called by Supabase Database Webhooks whenever directory content changes, so cached
 * pages show new tools right away instead of within the hour. Every page shares the
 * cached tool list (sidebar, search, related tools), so the whole site is refreshed.
 *
 * Auth: the webhook sends `Authorization: Bearer <REVALIDATE_SECRET>`.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret) return NextResponse.json({ error: "REVALIDATE_SECRET is not set" }, { status: 503 })

  const given = Buffer.from(req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "")
  const expected = Buffer.from(secret)
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  // Expire the shared tool list now (not stale-while-revalidate), then every cached page.
  revalidateTag(LIBRARIES_CACHE_TAG, { expire: 0 })
  revalidatePath("/", "layout")
  return NextResponse.json({ revalidated: true })
}
