"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { useMessages } from "@/lib/i18n"

const MESSAGES = {
  collection: "Collection",
} as const

const COLLECTION_PATH = /^\/collections\/[\w-]+$/

type Props = { href: string; label: React.ReactNode }

const className = "inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"

/**
 * Returns to the collection the visitor came from (`?from=`), else to the default list.
 * Static pages get the plain link in their HTML; `useSearchParams` alone would leave it out.
 */
export default function BackLink(props: Props) {
  return (
    <Suspense
      fallback={
        <Link href={props.href} className={className}>
          <ChevronLeft className="size-4" /> {props.label}
        </Link>
      }
    >
      <BackLinkWithParams {...props} />
    </Suspense>
  )
}

function BackLinkWithParams({ href, label }: Props) {
  const from = useSearchParams().get("from")
  const inCollection = from !== null && COLLECTION_PATH.test(from)
  const t = useMessages("backLink", MESSAGES)
  return (
    <Link
      href={inCollection ? from : href}
      className={className}
    >
      <ChevronLeft className="size-4" /> {inCollection ? t("collection") : label}
    </Link>
  )
}
