import { getSupabaseClient } from "./supabaseClient";
import type { WebsiteInspiration } from "./types";

type Row = Omit<WebsiteInspiration, "tags"> & {
  website_inspiration_tags: { website_tags: { name: string } | null }[] | null;
};

export const WEBSITE_PAGE_SIZE = 9;

// Own tag set (`website_tags`), separate from the shared `tags` table. Never throws: the section just hides.
export async function getWebsiteInspirations(): Promise<WebsiteInspiration[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from("website_inspirations")
    .select("*, website_inspiration_tags(website_tags(id, name))")
    .order("created_at", { ascending: false });
  if (error) {
    console.warn("getWebsiteInspirations failed:", error.message);
    return [];
  }
  return ((data ?? []) as unknown as Row[]).map(({ website_inspiration_tags, ...r }) => ({
    id: String(r.id),
    name: r.name,
    slug: r.slug,
    website_url: r.website_url,
    logo_url: r.logo_url ?? null,
    screenshot_url: r.screenshot_url ?? null,
    tags: (website_inspiration_tags ?? [])
      .map((t) => t.website_tags?.name)
      .filter((n): n is string => Boolean(n))
      .sort((a, b) => a.localeCompare(b)),
  }));
}
