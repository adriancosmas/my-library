import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import LibraryCard from "@/app/components/LibraryCard"
import CollectionDescription from "@/app/components/CollectionDescription"
import { LocalizedText } from "@/lib/i18n"
import { ViewSwitch } from "@/app/components/PrefToggles"
import GithubRepoCard from "@/app/components/GithubRepoCard"
import { getCollectionBySlug, getCollectionSlugs } from "@/lib/collections"
import { getLibrariesByIds } from "@/lib/libraries"
import { getGithubRepos } from "@/lib/githubRepos"
import { getServerT } from "@/lib/i18n-server"
import { SITE_BRAND } from "@/lib/site"

export const revalidate = 3600

type Props = { params: Promise<{ slug: string }> }

const MESSAGES = {
  backLink: "Home",
} as const

export async function generateStaticParams() {
  return (await getCollectionSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const c = await getCollectionBySlug(slug)
  if (!c) return { title: "Collection not found", robots: { index: false } }
  const title = `${c.name} collection`
  const description = c.description || `${c.name}, a collection of tools on ${SITE_BRAND}.`
  // The root layout's title template only reaches <title>, so share titles add the brand here.
  const shareTitle = `${title} | ${SITE_BRAND}`
  return {
    title,
    description,
    alternates: { canonical: `/collections/${slug}` },
    openGraph: { type: "website", title: shareTitle, description, url: `/collections/${slug}` },
    twitter: { card: "summary_large_image", title: shareTitle, description },
  }
}

export default async function CollectionPage({ params }: Props) {
  const t = await getServerT("collection", MESSAGES)
  const { slug } = await params
  const c = await getCollectionBySlug(slug)
  if (!c) notFound()

  const [libs, github] = await Promise.all([getLibrariesByIds(c.items.filter((i) => i.kind === "tool").map((i) => i.id)), getGithubRepos()])
  const libById = new Map(libs.map((l) => [l.id, l]))
  const repoById = new Map((github?.repos ?? []).map((r) => [r.id, r]))

  return (
    <div className="px-4 py-8 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ChevronLeft className="size-4" /> {t("backLink")}
      </Link>
      <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl"><LocalizedText value={c.name} translations={c.translations} field="name" /></h1>
      {c.description ? (
        <p className="mt-2 max-w-[65ch] text-muted-foreground">
          <CollectionDescription text={c.description} translations={c.translations} />
        </p>
      ) : null}
      <div className="mt-8 flex justify-end">
        <ViewSwitch />
      </div>
      <div className="mt-4 view-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {c.items.map((item) => {
          if (item.kind === "tool") {
            const lib = libById.get(item.id)
            return lib ? <LibraryCard key={item.id} lib={lib} from={`/collections/${slug}`} /> : null
          }
          const repo = repoById.get(item.id)
          return repo ? <GithubRepoCard key={item.id} repo={repo} from={`/collections/${slug}`} /> : null
        })}
      </div>
    </div>
  )
}
