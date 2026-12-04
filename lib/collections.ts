import { getSupabaseClient } from "./supabaseClient";
import { getRequestLocale } from "./i18n-server";

export type CollectionItem = { id: string; kind: "tool" | "repo"; name: string; href: string; logo_url: string | null };
export type Collection = { id: string; name: string; slug: string; description: string | null; items: CollectionItem[] };

type Ref = { id: string; name: string; slug: string; logo_url: string | null };
type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  /** Locale → translated name/description. A missing locale or field keeps the stored English text. */
  translations: Record<string, { name?: string; description?: string } | undefined> | null;
  collection_items: { position: number; library: Ref | null; repo: Ref | null }[];
};

// Never throws: the section just hides.
// Name and description follow the visitor's language (see `getRequestLocale`).
export async function getCollections(): Promise<Collection[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const locale = await getRequestLocale();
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
      const translated = c.translations?.[locale];
      return {
        id: c.id,
        name: translated?.name || c.name,
        slug: c.slug,
        description: translated?.description || c.description,
        items: [...c.collection_items]
          .sort((a, b) => a.position - b.position)
          .flatMap((i): CollectionItem[] =>
            i.library
              ? [{ ...i.library, kind: "tool" as const, href: `/tools/${i.library.slug}` }]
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
