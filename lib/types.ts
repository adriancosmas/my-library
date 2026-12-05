export type Library = {
  id: string;
  name: string;
  slug: string;
  description: string;
  framework: string; // e.g., React, Vue, Svelte
  website_url?: string;
  github_url?: string;
  author_threads_url?: string;
  author_github_url?: string;
  author_website_url?: string;
  stars?: number;
  logo_url?: string;
  og_image_url?: string;
  favicon_url?: string;
  tags: string[];
  created_at?: string;
  click_count?: number;
};

/** A `libraries` / `library_with_tags` row as Supabase returns it; nullable columns come back as null. */
export type LibraryRow = {
  id: string | number;
  name: string;
  slug: string;
  description?: string | null;
  framework: string;
  website_url?: string | null;
  github_url?: string | null;
  author_threads_url?: string | null;
  author_github_url?: string | null;
  author_website_url?: string | null;
  logo_url?: string | null;
  og_image_url?: string | null;
  created_at?: string | null;
  click_count?: number | null;
  /** Present on `library_with_tags`. */
  tags?: (string | null)[] | null;
  /** Present when selected as `library_tags(tags(name))`. */
  library_tags?: { tags: { name: string } | null }[] | null;
};

export type LibraryFilters = {
  q?: string;
  framework?: string;
  tag?: string;
  page?: string;
  saved?: string;
  github?: string;
  gpage?: string;
  wpage?: string;
  sub?: string;
  sort?: string;
  list?: string;
};

export type HighlightItem = {
  id: string;
  highlight_id: string;
  library_id: string;
  library: {
    id: string;
    name: string;
    description: string;
    category: string;
    slug: string;
    framework: string | null;
    logo_url: string | null;
    og_image_url: string | null;
    favicon_url?: string | null;
    website_url: string | null;
  } | null;
};

export type Highlight = {
  id: string;
  title: string;
  description: string;
  created_at: string;
  items: HighlightItem[];
};

export type GithubRepo = {
  id: string;
  slug: string;
  name: string;
  github_author: string | null;
  github_url: string | null;
  github_stars: number | null;
  subcategory: string | null;
  tags?: string[];
  description: string | null;
  logo_url: string | null;
  og_image_url: string | null;
  created_at: string;
};

export type WebsiteInspiration = {
  id: string;
  name: string;
  slug: string;
  website_url: string;
  logo_url: string | null;
  screenshot_url: string | null;
  tags: string[];
};
