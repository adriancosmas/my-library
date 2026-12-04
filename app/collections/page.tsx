import type { Metadata } from "next"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import CollectionCard from "@/app/components/CollectionCard"
import { getCollections } from "@/lib/collections"
import { getServerT } from "@/lib/i18n-server"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Collections",
  alternates: { canonical: "/collections" },
}

const MESSAGES = {
  backLink: "All tools",
  heading: "Collections",
} as const

export default async function CollectionsPage() {
  const t = await getServerT("collections", MESSAGES)
  const collections = await getCollections()
  return (
    <div className="px-4 py-8 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ChevronLeft className="size-4" /> {t("backLink")}
      </Link>
      <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("heading")}</h1>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
      </div>
    </div>
  )
}
