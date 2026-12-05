import { NextResponse } from "next/server"
import { rejectCrossOrigin } from "@/lib/same-origin"
import { rejectRateLimited } from "@/lib/rate-limit"
import { getSupabaseClient } from "@/lib/supabaseClient"
import { getRequestT } from "@/lib/i18n-server"

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "")
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const MESSAGES = {
  invalidRequest: "Invalid request.",
  messageRequired: "Write a short message first.",
  emailInvalid: "Enter a valid email or leave it empty.",
  unavailable: "Feedback is unavailable.",
  sendFailed: "Could not send your feedback. Try again later.",
} as const

export async function POST(req: Request) {
  const forbidden = rejectCrossOrigin(req)
  if (forbidden) return forbidden
  const limited = await rejectRateLimited(req, "feedback")
  if (limited) return limited
  const t = await getRequestT("feedback", MESSAGES)
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: t("invalidRequest") }, { status: 400 })

  // Honeypot: real users never fill this field. Pretend success so bots move on.
  if (str(body.website, 100)) return new NextResponse(null, { status: 204 })

  const message = str(body.message, 2000)
  const email = str(body.email, 200)
  const path = str(body.path, 200)

  if (message.length < 3) return NextResponse.json({ error: t("messageRequired") }, { status: 400 })
  if (email && !EMAIL.test(email)) return NextResponse.json({ error: t("emailInvalid") }, { status: 400 })

  const client = getSupabaseClient()
  if (!client) return NextResponse.json({ error: t("unavailable") }, { status: 503 })

  const { error } = await client.rpc("submit_feedback", {
    p_message: message,
    p_email: email,
    p_path: path.startsWith("/") ? path : "",
  })
  if (error) {
    console.warn("submit_feedback failed:", error.message)
    return NextResponse.json({ error: t("sendFailed") }, { status: 500 })
  }
  return new NextResponse(null, { status: 204 })
}
