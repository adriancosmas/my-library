import { getSupabaseClient } from "./supabaseClient";

export type CollectionItem = { id: string; kind: "tool" | "repo"; name: string; href: string; logo_url: string | null };
/** Locale → translated name/description. A missing locale or field keeps the stored English text. */
export type CollectionTranslations = Record<string, { name?: string; description?: string } | undefined> | null;
export type Collection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  translations: CollectionTranslations;
  items: CollectionItem[];
};

type Ref = { id: string; name: string; slug: string; logo_url: string | null };
type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  translations: CollectionTranslations;
  collection_items: { position: number; library: Ref | null; repo: Ref | null }[];
};

// Never throws: the section just hides.
// Name and description stay English here; `translations` goes to the client, which
// picks the visitor's language (see `LocalizedText`) so pages stay cacheable.
export async function getCollections(): Promise<Collection[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from("collections")
    .select(
      "id, name, slug, description, translations, collection_items(position, library:libraries(id, name, slug, logo_url), repo:github_repos(id, name, slug, logo_url))"
    )
    .order("created_at", { ascending: true });
  if (error || !data) {
    console.warn("getCollections failed:", error?.message);
    return [];
  }
  return (data as unknown as Row[])
    .map((c) => {
      return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        translations: c.translations,
        items: [...c.collection_items]
          .sort((a, b) => a.position - b.position)
          .flatMap((i): CollectionItem[] =>
            i.library
              ? [{ ...i.library, kind: "tool" as const, href: `/${i.library.slug}` }]
              : i.repo
                ? [{ ...i.repo, kind: "repo" as const, href: `/repos/${i.repo.slug}` }]
                : []
          ),
      };
    })
    .filter((c) => c.items.length > 0);
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  return (await getCollections()).find((c) => c.slug === slug) ?? null;
}

// Slugs only, without reading the request locale, so static routes such as the sitemap stay static.
export async function getCollectionSlugs(): Promise<string[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client.from("collections").select("slug");
  if (error || !data) return [];
  return data.map((c: { slug: string }) => c.slug);
}
