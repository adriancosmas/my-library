"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"
import { useMessages } from "@/lib/i18n"

const MESSAGES = {
  somethingWentWrong: "Something went wrong. Try again.",
  thanks: "Thanks! Your tool was sent for review.",
  submitAnother: "Submit another",
  name: "Name",
  toolNamePlaceholder: "Tool name",
  website: "Website",
  urlPlaceholder: "https://example.com",
  category: "Category",
  categoryPlaceholder: "e.g. AI, Design",
  description: "Description",
  descriptionPlaceholder: "What does it do?",
  submitForReview: "Submit for review",
} as const;

type Status = "idle" | "sending" | "done"

export default function SubmitForm({ categories }: { categories: string[] }) {
  const t = useMessages("submit", MESSAGES);
  const [status, setStatus] = useState<Status>("idle")
  const [error, setError] = useState("")

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setStatus("sending")
    setError("")
    try {
      const res = await fetch("/api/submit", {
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
          <Button className="rounded-full" onClick={() => setStatus("idle")}>
            <Plus className="size-4" /> {t("submitAnother")}
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="submit-name" className="text-sm font-medium">{t("name")}</label>
            <Input id="submit-name" name="name" required maxLength={100} placeholder={t("toolNamePlaceholder")} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="submit-url" className="text-sm font-medium">{t("website")}</label>
            <Input id="submit-url" name="url" required maxLength={300} inputMode="url" placeholder={t("urlPlaceholder")} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="submit-category" className="text-sm font-medium">{t("category")}</label>
            <Input id="submit-category" name="category" maxLength={50} list="submit-categories" placeholder={t("categoryPlaceholder")} />
            <datalist id="submit-categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="submit-description" className="text-sm font-medium">{t("description")}</label>
            <Textarea id="submit-description" name="description" maxLength={500} rows={3} placeholder={t("descriptionPlaceholder")} />
          </div>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={status === "sending"} className="w-full rounded-full">
            {status === "sending" ? <Spinner className="size-4" /> : null}
            {t("submitForReview")}
          </Button>
        </form>
      )}
    </>
  )
}
