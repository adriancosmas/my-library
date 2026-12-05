import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import BackLink from "@/app/components/BackLink"
import LibraryCard from "@/app/components/LibraryCard"
import VisitLink from "@/app/components/VisitLink"
import SaveButton from "@/app/components/SaveButton"
import MarkVisited from "@/app/components/MarkVisited"
import ToolScreenshot from "@/app/components/ToolScreenshot"
import DeveloperLinks from "@/app/components/DeveloperLinks"
import { getAllLibraries, getLibraryBySlug, getRelated, tagToParam } from "@/lib/libraries"
import { SITE_URL, SITE_BRAND } from "@/lib/site"
import { withRef } from "@/lib/utils"
import { isOsTag } from "@/lib/os"
import { getServerT } from "@/lib/i18n-server"

export const revalidate = 3600

type Props = { params: Promise<{ slug: string }> }

const MESSAGES = {
  backLink: "All tools",
  visitWebsite: "Visit website",
  tagsAria: "Tags",
  availableOn: "Available on",
  similarTools: "Similar tools",
} as const

export async function generateStaticParams() {
  const all = await getAllLibraries()
  return all.map((l) => ({ slug: l.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const lib = await getLibraryBySlug(slug)
  if (!lib) return { title: "Tool not found", robots: { index: false } }
  const description = lib.description || `${lib.name} on ${SITE_BRAND}.`
  const category = lib.tags.find((t) => !isOsTag(t))
  const title = `${lib.name}${category ? ` — ${category}` : ""}`
  // The root layout's title template only reaches <title>, so share titles add the brand here.
  const shareTitle = `${title} | ${SITE_BRAND}`
  return {
    title,
    description,
    alternates: { canonical: `/${lib.slug}` },
    openGraph: { type: "article", title: shareTitle, description, url: `/${lib.slug}` },
    twitter: { card: "summary_large_image", title: shareTitle, description },
  }
}

export default async function ToolPage({ params }: Props) {
  const t = await getServerT("tool", MESSAGES)
  const { slug } = await params
  const lib = await getLibraryBySlug(slug)
  if (!lib) notFound()

  const related = getRelated(lib, await getAllLibraries())
  const url = `${SITE_URL}/${lib.slug}`
  const categories = lib.tags.filter((t) => !isOsTag(t))
  const platforms = lib.tags.filter(isOsTag).toSorted()

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: lib.name,
      description: lib.description,
      url,
      applicationCategory: "DeveloperApplication",
      keywords: lib.tags.join(", "),
      ...(lib.logo_url?.startsWith("http") ? { image: lib.logo_url } : {}),
      ...(lib.created_at ? { datePublished: lib.created_at } : {}),
      sameAs: [lib.website_url, lib.github_url].filter(Boolean),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Tools", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: lib.name, item: url },
      ],
    },
  ]

  return (
    <article className="px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Suspense fallback={null}><BackLink href="/" label={t("backLink")} /></Suspense>

      <header className="-mx-4 mt-4 flex flex-wrap items-center gap-x-3 gap-y-3 bg-background/80 px-4 py-3 backdrop-blur sm:sticky sm:top-14 sm:z-20 sm:-mx-6 sm:gap-x-4 sm:px-6 lg:top-0">
        <div className="grid size-12 shrink-0 sm:size-16 place-items-center rounded-md bg-white/10">
          {lib.logo_url ? (
            <Image src={lib.logo_url} alt="" width={44} height={44} unoptimized />
          ) : (
            <span className="text-2xl font-semibold text-foreground">{lib.name.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <h1 className="min-w-0 flex-1 basis-[calc(100%-4rem)] sm:basis-0 break-words text-balance text-2xl font-bold sm:text-3xl tracking-tight text-foreground">{lib.name}</h1>
        <div className="flex w-full items-center gap-2 sm:contents">
        <MarkVisited id={lib.id} />
        <SaveButton id={lib.id} noun="tool" />
        {lib.website_url && (
          <VisitLink
            id={lib.id}
            href={withRef(lib.website_url)}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 sm:flex-none text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-95"
          >
            {t("visitWebsite")} <ArrowUpRight className="size-4" />
          </VisitLink>
        )}
        </div>
      </header>

      {categories.length > 0 && (
        <>
        <span id="tool-tags-label" hidden>{t("tagsAria")}</span>
        <ul className="mt-2 flex flex-wrap gap-2" aria-labelledby="tool-tags-label">
          {categories.map((t) => (
            <li key={t}>
              <Link
                href={`/tags/${tagToParam(t)}`}
                className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent"
              >
                {t}
              </Link>
            </li>
          ))}
        </ul>
        </>
      )}

      {platforms.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span id="platforms" className="text-xs text-muted-foreground">
            {t("availableOn")}
          </span>
          <ul className="flex flex-wrap gap-2" aria-labelledby="platforms">
            {platforms.map((t) => (
              <li key={t}>
                <Link
                  href={`/tags/${tagToParam(t)}`}
                  className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-6 max-w-[65ch] text-base leading-7 text-muted-foreground">{lib.description}</p>

      <ToolScreenshot src={lib.og_image_url} name={lib.name} />

      {lib.github_url && (
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={lib.github_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-secondary px-6 text-sm font-medium text-foreground transition-all hover:bg-accent active:scale-95"
          >
            GitHub
          </a>
        </div>
      )}

      <DeveloperLinks lib={lib} />

      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="related">
          <h2 id="related" className="text-[22px] font-semibold leading-7 tracking-tight text-foreground">
            {t("similarTools")}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <LibraryCard key={r.id} lib={r} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
