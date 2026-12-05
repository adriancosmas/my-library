import { unstable_cache } from "next/cache"
import { getSupabaseClient } from "./supabaseClient"
import { GITHUB_FRAMEWORK } from "./githubRepos"
import { SAMPLE_LIBRARIES } from "./sampleData"
import type { Library, LibraryRow } from "./types"

// Rows come from either `library_with_tags` (tags array) or `libraries` (no tags).
export function mapLibrary(row: LibraryRow, tags?: string[]): Library {
  const rowTags: unknown = tags ?? row.tags
  return {
    id: String(row.id),
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    framework: row.framework,
    website_url: row.website_url ?? undefined,
    github_url: row.github_url ?? undefined,
    author_threads_url: row.author_threads_url ?? undefined,
    author_github_url: row.author_github_url ?? undefined,
    author_website_url: row.author_website_url ?? undefined,
    logo_url: row.logo_url ?? undefined,
    og_image_url: row.og_image_url ?? undefined,
    tags: Array.isArray(rowTags) ? rowTags.filter((t): t is string => typeof t === "string" && t.length > 0) : [],
    created_at: row.created_at ?? undefined,
    click_count: typeof row.click_count === "number" ? row.click_count : undefined,
  }
}

// Tag names from a row selected with `library_tags(tags(name))`.
const tagNames = (row: LibraryRow): string[] =>
  (row.library_tags ?? []).flatMap((r) => (r?.tags?.name ? [r.tags.name] : []))

export const tagToParam = (tag: string) => tag.toLowerCase().replace(/\s+/g, "-")

// Tag pages with fewer tools are too thin to index; they stay reachable but get noindex and no sitemap entry.
export const MIN_INDEXABLE_TAG_TOOLS = 3

export function indexableTagParams(all: Library[]): string[] {
  const counts = new Map<string, number>()
  for (const l of all) for (const p of new Set(l.tags.map(tagToParam))) counts.set(p, (counts.get(p) ?? 0) + 1)
  return [...counts].filter(([, n]) => n >= MIN_INDEXABLE_TAG_TOOLS).map(([p]) => p)
}

// Whole directory, cached: feeds sitemap, static params, tag chips and related tools.
/** Cache tag of `getAllLibraries`; `/api/revalidate` expires it when content changes. */
export const LIBRARIES_CACHE_TAG = "libraries"

export const getAllLibraries = unstable_cache(
  async (): Promise<Library[]> => {
    const client = getSupabaseClient()
    if (!client) return SAMPLE_LIBRARIES
    const { data, error } = await client
      .from("library_with_tags")
      .select("*")
      .neq("framework", GITHUB_FRAMEWORK)
      .order("created_at", { ascending: false })
    if (error || !data) {
      console.warn("getAllLibraries failed:", error?.message)
      return []
    }
    return data.map((r) => mapLibrary(r))
  },
  ["all-libraries"],
  // The hour is a fallback: `/api/revalidate` refreshes it as soon as Supabase reports a change.
  { revalidate: 3600, tags: [LIBRARIES_CACHE_TAG] }
)

export async function getLibraryBySlug(slug: string): Promise<Library | null> {
  const client = getSupabaseClient()
  if (!client) return SAMPLE_LIBRARIES.find((l) => l.slug === slug) ?? null
  // Read the base table: `library_with_tags` is frozen and lacks newer columns such as og_image_url.
  const { data, error } = await client
    .from("libraries")
    .select("*, library_tags(tags(name))")
    .eq("slug", slug)
    .neq("framework", GITHUB_FRAMEWORK)
    .maybeSingle()
  if (error) {
    console.warn("getLibraryBySlug failed:", error.message)
    return null
  }
  if (!data) return null
  return mapLibrary(data as LibraryRow, tagNames(data as LibraryRow))
}

// Uncached, so rows just added to a collection show up at once (unlike `getAllLibraries`).
export async function getLibrariesByIds(ids: string[]): Promise<Library[]> {
  const client = getSupabaseClient()
  if (!client) return SAMPLE_LIBRARIES.filter((l) => ids.includes(l.id))
  if (ids.length === 0) return []
  const { data, error } = await client
    .from("libraries")
    .select("*, library_tags(tags(name))")
    .in("id", ids)
  if (error || !data) {
    console.warn("getLibrariesByIds failed:", error?.message)
    return []
  }
  return (data as LibraryRow[]).map((r) => mapLibrary(r, tagNames(r)))
}

export function getRelated(lib: Library, all: Library[], limit = 3): Library[] {
  const mine = new Set(lib.tags.map((t) => t.toLowerCase()))
  return all
    .filter((l) => l.id !== lib.id)
    .map((l) => ({ l, score: l.tags.filter((t) => mine.has(t.toLowerCase())).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.l)
}

export function topTags(all: Library[], limit = 12): string[] {
  const counts = new Map<string, number>()
  for (const l of all) for (const t of l.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([t]) => t)
}
