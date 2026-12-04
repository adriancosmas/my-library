"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { useMessages } from "@/lib/i18n"

const MESSAGES = {
  collection: "Collection",
} as const

const COLLECTION_PATH = /^\/collections\/[\w-]+$/

// Returns to the collection the visitor came from (`?from=`), else to the default list.
export default function BackLink({ href, label }: { href: string; label: string }) {
  const from = useSearchParams().get("from")
  const inCollection = from !== null && COLLECTION_PATH.test(from)
  const t = useMessages("backLink", MESSAGES)
  return (
    <Link
      href={inCollection ? from : href}
      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ChevronLeft className="size-4" /> {inCollection ? t("collection") : label}
    </Link>
  )
}
