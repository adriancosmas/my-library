"use client"

import { useRouter } from "next/navigation"
import { ui } from "@/lib/ui"
import { ChevronDown } from "lucide-react"
import { useMessages } from "@/lib/i18n"

const MESSAGES = {
  sort: "Sort",
  newest: "Newest",
  oldest: "Oldest",
  aToZ: "A–Z",
  popular: "Popular",
} as const

type MessageKey = keyof typeof MESSAGES

const OPTIONS: { value: string; label: MessageKey }[] = [
  { value: "newest", label: "newest" },
  { value: "oldest", label: "oldest" },
  { value: "name", label: "aToZ" },
  { value: "popular", label: "popular" },
]

export default function SortSelect({ value }: { value?: string }) {
  const router = useRouter()
  const t = useMessages("sortSelect", MESSAGES)

  return (
    <label className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
      {t("sort")}
      <div className="relative">
      <select
        value={OPTIONS.some((o) => o.value === value) ? value : "newest"}
        onChange={(e) => {
          // Read at change time: `useSearchParams` would drop this control from static HTML.
          const params = new URLSearchParams(window.location.search)
          if (e.target.value === "newest") params.delete("sort")
          else params.set("sort", e.target.value)
          params.delete("page")
          const qs = params.toString()
          router.push(qs ? `/?${qs}` : "/")
        }}
        className={ui.select}
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{t(o.label)}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      </div>
    </label>
  )
}
