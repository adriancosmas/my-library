import type { MetadataRoute } from "next"
import { getAllLibraries, indexableTagParams } from "@/lib/libraries"
import { SITE_URL } from "@/lib/site"
import { getCollectionSlugs } from "@/lib/collections"
import { getGithubRepos } from "@/lib/githubRepos"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [libs, collections, { repos }] = await Promise.all([getAllLibraries(), getCollectionSlugs(), getGithubRepos()])
  return [
    { url: SITE_URL, lastModified: libs[0]?.created_at ? new Date(libs[0].created_at) : undefined, changeFrequency: "daily", priority: 1 },
    ...indexableTagParams(libs).map((tag) => ({
      url: `${SITE_URL}/tags/${tag}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...libs.map((l) => ({
      url: `${SITE_URL}/${l.slug}`,
      lastModified: l.created_at ? new Date(l.created_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...(collections.length ? [{ url: `${SITE_URL}/collections`, changeFrequency: "weekly" as const, priority: 0.6 }] : []),
    ...collections.map((slug) => ({
      url: `${SITE_URL}/collections/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...repos.map((r) => ({
      url: `${SITE_URL}/repos/${r.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ]
}
