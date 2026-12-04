import { getSupabaseClient } from "./supabaseClient";

export type CollectionItem = { id: string; kind: "tool" | "repo"; name: string; href: string; logo_url: string | null };
export type Collection = { id: string; name: string; slug: string; description: string | null; items: CollectionItem[] };

type Ref = { id: string; name: string; slug: string; logo_url: string | null };
type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  collection_items: { position: number; library: Ref | null; repo: Ref | null }[];
};

// Never throws: the section just hides.
export async function getCollections(): Promise<Collection[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from("collections")
    .select(
      "id, name, slug, description, collection_items(position, library:libraries(id, name, slug, logo_url), repo:github_repos(id, name, slug, logo_url))"
    )
    .order("created_at", { ascending: true });
  if (error || !data) {
    console.warn("getCollections failed:", error?.message);
    return [];
  }
  return (data as unknown as Row[])
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      items: [...c.collection_items]
        .sort((a, b) => a.position - b.position)
        .flatMap((i): CollectionItem[] =>
          i.library
            ? [{ ...i.library, kind: "tool" as const, href: `/tools/${i.library.slug}` }]
            : i.repo
              ? [{ ...i.repo, kind: "repo" as const, href: `/repos/${i.repo.slug}` }]
              : []
        ),
    }))
    .filter((c) => c.items.length > 0);
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  return (await getCollections()).find((c) => c.slug === slug) ?? null;
}
