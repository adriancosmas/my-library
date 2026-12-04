"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"
import { useMessages } from "@/lib/i18n"

const MESSAGES = {
  somethingWentWrong: "Something went wrong. Try again.",
  thanks: "Thanks! Your feedback was sent.",
  sendAnother: "Send another",
  message: "Message",
  messagePlaceholder: "What's on your mind?",
  email: "Email",
  emailOptional: "(optional, if you want a reply)",
  emailPlaceholder: "you@example.com",
  sendFeedback: "Send feedback",
} as const;

type Status = "idle" | "sending" | "done"

export default function FeedbackForm() {
  const t = useMessages("feedback", MESSAGES);
  const pathname = usePathname()
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = { ...Object.fromEntries(new FormData(form)), path: pathname }
    setStatus("sending")
    setError("")
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.error || t("somethingWentWrong"))
      }
      form.reset()
      setStatus("done")
    } catch (err) {
      setError(err instanceof Error ? err.message : t("somethingWentWrong"))
      setStatus("idle")
    }
  }

  return (
    <>
    {status === "done" ? (
      <div className="space-y-4 py-2">
        <p className="text-sm text-foreground">{t("thanks")}</p>
        <Button className="rounded-full" onClick={() => setStatus("idle")}>{t("sendAnother")}</Button>
      </div>
    ) : (
      <form onSubmit={onSubmit} className="flex flex-1 flex-col gap-8">
        <div className="flex flex-col gap-2">
          <label htmlFor="feedback-message" className="block text-sm font-medium leading-none">{t("message")}</label>
          <Textarea id="feedback-message" name="message" className="min-h-36 shadow-none" required minLength={3} maxLength={2000} rows={5} placeholder={t("messagePlaceholder")} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="feedback-email" className="block text-sm font-medium leading-snug">
            {t("email")} <span className="font-normal text-muted-foreground">{t("emailOptional")}</span>
          </label>
          <Input id="feedback-email" className="shadow-none" name="email" type="email" maxLength={200} placeholder={t("emailPlaceholder")} />
        </div>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

        <Button type="submit" disabled={status === "sending"} size="lg" className="mt-auto w-full rounded-full">
          {status === "sending" ? <Spinner className="size-4" /> : null}
          {t("sendFeedback")}
        </Button>
      </form>
    )}
    </>
  )
}
