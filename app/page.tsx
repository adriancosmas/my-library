import { Hero } from "./components/Hero";
import { Suspense } from "react";
import LibraryGrid from "./components/LibraryGrid";
import HighlightSection from "./components/HighlightSection";
import CollectionSection from "./components/CollectionSection";
import { getCollections } from "@/lib/collections";
import GithubRepoSection from "./components/GithubRepoSection";
import WebsiteInspirationSection from "./components/WebsiteInspirationSection";
import { getWebsiteInspirations } from "@/lib/websiteInspirations";
import { getGithubRepos, GITHUB_FRAMEWORK } from "@/lib/githubRepos";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { SAMPLE_LIBRARIES } from "@/lib/sampleData";
import { getHighlights } from "@/lib/highlights";
import { mapLibrary, tagToParam } from "@/lib/libraries";
import SortSelect from "./components/SortSelect";
import { ViewSwitch } from "./components/PrefToggles";
import type { Metadata } from "next";
import type { Library, LibraryFilters } from "@/lib/types";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination";

function applySort(q: any, sort?: string) {
  switch (sort) {
    case "oldest": return q.order("created_at", { ascending: true });
    case "name": return q.order("name", { ascending: true });
    case "popular": return q.order("click_count", { ascending: false }).order("created_at", { ascending: false });
    default: return q.order("created_at", { ascending: false });
  }
}

// Only the bare directory and its plain pages are indexable; filtered, saved and shared views are not.
export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<LibraryFilters>;
}): Promise<Metadata> {
  const f = (await searchParams) || {};
  const filtered = Boolean(f.q || f.tag || f.saved || f.github || f.sort || f.list || f.framework);
  return {
    alternates: { canonical: "/" },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Home({
  searchParams,
}: {
  // Next.js 16: searchParams is a Promise
  searchParams?: Promise<LibraryFilters>;
}) {
  const params = await searchParams;
  const filters = params || {};
  const savedView = filters.saved === "1" || Boolean(filters.list);
  const client = getSupabaseClient();
  const PAGE_SIZE = 15;
  let pageNum = 1;
  if (filters.page) {
    const parsed = Number(filters.page);
    if (Number.isFinite(parsed) && parsed > 0) pageNum = Math.floor(parsed);
  }
  const offset = (pageNum - 1) * PAGE_SIZE;

  // Independent of the library query: start now so all fetches overlap.
  const highlightsPromise = getHighlights();
  const collectionsPromise = getCollections();
  const showBrowse = !savedView && filters.github !== "1";
  const githubPromise = getGithubRepos();
  const inspirationPromise = getWebsiteInspirations();

  let libraries: Library[] = [];
  let totalCount: number | null = null;
  let supabaseLoaded = false;

  if (client) {
    // Build Supabase query with optional filters
    // Prefer the view that includes `tags` array
    // Count query on view
    let countQuery = client
      .from("library_with_tags")
      .select("*", { count: "exact", head: true })
      .neq("framework", GITHUB_FRAMEWORK);
    if (filters.q) countQuery = countQuery.ilike("name", `%${filters.q}%`);
    if (filters.framework) countQuery = countQuery.eq("framework", filters.framework);

    // Data query with pagination on view (latest first)
    let query = client
      .from("library_with_tags")
      .select("*")
      .neq("framework", GITHUB_FRAMEWORK);
    if (filters.q) query = query.ilike("name", `%${filters.q}%`);
    if (filters.framework) query = query.eq("framework", filters.framework);
    query = applySort(query, filters.sort);
    if (!savedView && !filters.tag) query = query.range(offset, offset + PAGE_SIZE - 1);

    const [{ count: viewCount }, { data, error }] = await Promise.all([countQuery, query]);
    if (typeof viewCount === "number") totalCount = viewCount;
    if (error) {
      // Fallback gracefully if the view isn't available yet
      console.warn(
        "Supabase view missing, falling back to libraries:",
        error.message
      );
      // Build optional tag-based library id filter in fallback
      let tagLibIds: string[] | null = null;
      if (filters.tag) {
        const tag = filters.tag.toLowerCase();
        const { data: tagRow, error: tagFindError } = await client
          .from("tags")
          .select("id")
          .ilike("name", tag)
          .single();
        if (tagFindError) {
          console.warn("Fallback: tag lookup failed", tagFindError.message);
          tagLibIds = [];
        } else if (tagRow?.id) {
          const { data: ltRows, error: ltIdsError } = await client
            .from("library_tags")
            .select("library_id")
            .eq("tag_id", tagRow.id);
          if (ltIdsError) {
            console.warn("Fallback: library_ids by tag failed", ltIdsError.message);
            tagLibIds = [];
          } else {
            tagLibIds = Array.isArray(ltRows) ? ltRows.map((r: any) => String(r.library_id)) : [];
          }
        } else {
          tagLibIds = [];
        }
      }

      // Count on base table (apply q/framework and tag via id filter)
      let libCountQuery = client
        .from("libraries")
        .select("*", { count: "exact", head: true })
        .neq("framework", GITHUB_FRAMEWORK);
      if (filters.q) libCountQuery = libCountQuery.ilike("name", `%${filters.q}%`);
      if (filters.framework) libCountQuery = libCountQuery.eq("framework", filters.framework);
      if (tagLibIds) libCountQuery = libCountQuery.in("id", tagLibIds);
      const { count: libCount } = await libCountQuery;
      if (typeof libCount === "number") totalCount = libCount;

      let libQuery = client
        .from("libraries")
        .select("*")
        .neq("framework", GITHUB_FRAMEWORK)
        ;
      if (filters.q) libQuery = libQuery.ilike("name", `%${filters.q}%`);
      if (filters.framework) libQuery = libQuery.eq("framework", filters.framework);
      if (tagLibIds) libQuery = libQuery.in("id", tagLibIds);
      libQuery = applySort(libQuery, filters.sort);
      if (!savedView) libQuery = libQuery.range(offset, offset + PAGE_SIZE - 1);
      const { data: libRows, error: libError } = await libQuery;
      if (libError) {
        console.error("Supabase fallback error", libError.message);
      } else if (libRows) {
        supabaseLoaded = true;
        const rows = libRows as any[];
        const libIds = rows.map((r) => r.id).filter(Boolean);

        // Fetch tags via relationship from library_tags -> tags
        let tagsByLib: Record<string, string[]> = {};
        if (libIds.length > 0) {
          const { data: ltRows, error: ltError } = await client
            .from("library_tags")
            .select("library_id, tags(name)")
            .in("library_id", libIds);
          if (ltError) {
            console.warn("Supabase tags fallback error", ltError.message);
          } else if (ltRows) {
            for (const row of ltRows as any[]) {
              const lid = String(row.library_id);
              const tagName = row?.tags?.name as string | undefined;
              if (tagName) {
                if (!tagsByLib[lid]) tagsByLib[lid] = [];
                if (!tagsByLib[lid].includes(tagName)) tagsByLib[lid].push(tagName);
              }
            }
          }
        }

        libraries = rows.map((row) => mapLibrary(row, tagsByLib[String(row.id)] || []));
      }
    } else if (data) {
      supabaseLoaded = true;
      libraries = (data as any[]).map((row) => mapLibrary(row));
    }
  }

  // Client-side tag filter (case-insensitive)
  if (filters.tag && libraries.length > 0) {
    const tag = filters.tag.toLowerCase().replace(/-/g, " ");
    const all = libraries.filter((lib) =>
      lib.tags.some((t) => t.toLowerCase() === tag)
    );
    totalCount = all.length;
    libraries = savedView ? all : all.slice(offset, offset + PAGE_SIZE);
  }

  // Fallback to sample data when no Supabase env present
  if (!client || (!supabaseLoaded && libraries.length === 0)) {
    const filtered = SAMPLE_LIBRARIES.filter((lib) => {
      const matchesQ = filters.q
        ? lib.name.toLowerCase().includes(filters.q.toLowerCase())
        : true;
      const matchesFw = filters.framework && filters.framework !== "All"
        ? lib.framework === filters.framework
        : true;
      const matchesTag = filters.tag ? lib.tags.some((t) => t.toLowerCase() === filters.tag!.toLowerCase().replace(/-/g, " ")) : true;
      return matchesQ && matchesFw && matchesTag;
    });
    totalCount = filtered.length;
    libraries = savedView ? filtered : filtered.slice(offset, offset + PAGE_SIZE);
  }

  const highlights = await highlightsPromise;
  const collections = await collectionsPromise;
  const githubView = filters.github === "1";
  const github = await githubPromise;
  if (github && filters.q) {
    const needle = filters.q.toLowerCase();
    github.repos = github.repos.filter((r) =>
      [r.name, r.github_author, r.description].some((v) => v?.toLowerCase().includes(needle))
    );
  }
  const inspiration = await inspirationPromise;
  // A tag filter narrows every section: repos keep only those carrying the tag.
  if (github && filters.tag) {
    const wanted = tagToParam(filters.tag);
    github.repos = github.repos.filter((r) => (r.tags ?? []).some((t) => tagToParam(t) === wanted));
  }
  const sectionParams = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (typeof v === "string" && v) sectionParams.set(k, v);
  const pageParam = (v?: string) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
  };
  const githubPage = pageParam(filters.gpage);
  const websitePage = pageParam(filters.wpage);
  // Past page 1 of a section, the home page shows only that section.
  const focus: "tools" | "github" | "websites" | null =
    savedView || githubView ? null
    : pageNum > 1 ? "tools"
    : githubPage > 1 ? "github"
    : websitePage > 1 ? "websites"
    : null;

  const totalPages = totalCount ? Math.max(1, Math.ceil(totalCount / PAGE_SIZE)) : null;
  const baseParams = new URLSearchParams();
  if (filters.q) baseParams.set("q", filters.q);
  if (filters.framework && filters.framework !== "All") baseParams.set("framework", filters.framework);
  if (filters.tag) baseParams.set("tag", filters.tag.toLowerCase());
  if (filters.sort) baseParams.set("sort", filters.sort);
  const makeHref = (p: number) => {
    const params = new URLSearchParams(baseParams);
    params.set("page", String(Math.max(1, p)));
    return `/?${params.toString()}`;
  };
  const safeTotal = totalPages ?? (libraries.length === PAGE_SIZE ? pageNum + 1 : pageNum);
  const hasPrev = pageNum > 1;
  const hasNext = pageNum < safeTotal;
  const getPages = (current: number, total: number) => {
    const pages: Array<number | "ellipsis"> = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (current > 3) {
      pages.push("ellipsis");
    } else {
      pages.push(2);
    }
    if (current - 1 > 1 && current - 1 < total) pages.push(current - 1);
    if (current > 1 && current < total) pages.push(current);
    if (current + 1 > 1 && current + 1 < total) pages.push(current + 1);
    if (current < total - 2) {
      pages.push("ellipsis");
    } else {
      pages.push(total - 1);
    }
    pages.push(total);
    // Deduplicate consecutive numbers
    return pages.filter((v, i, arr) => (i === 0 ? true : v !== arr[i - 1]));
  };

  return (
    <div className="min-h-screen">
        <div className="px-4 py-8 sm:px-6">
        {!savedView && (
        <Hero />
        )}

        {!savedView && !githubView && !focus && <CollectionSection collections={collections} />}

        {!savedView && !githubView && !focus && <HighlightSection highlights={highlights} />}

        {(!focus || focus === "tools") && (
        <div data-content={savedView ? undefined : "tools"}>
        {showBrowse && (
          <div className="mt-6 flex items-center justify-end gap-3">
            <SortSelect value={filters.sort} />
            <ViewSwitch />
          </div>
        )}

        {!githubView && <Suspense fallback={null}><LibraryGrid libraries={libraries} repos={github?.repos ?? []} websites={inspiration} /></Suspense>}

        {!savedView && !githubView ? (
        <div className="mt-10">
          <Pagination className="text-sm">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href={hasPrev ? makeHref(pageNum - 1) : undefined}
                  className={!hasPrev ? "pointer-events-none opacity-50" : undefined}
                />
              </PaginationItem>

              {getPages(pageNum, safeTotal).map((item, idx) => (
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink href={makeHref(item)} isActive={item === pageNum} className="tabular-nums">
                      {item}
                    </PaginationLink>
                  </PaginationItem>
                )
              ))}
              
              <PaginationItem>
                <PaginationNext
                  href={hasNext ? makeHref(pageNum + 1) : undefined}
                  className={!hasNext ? "pointer-events-none opacity-50" : undefined}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
        ) : null}
        </div>
        )}

        {github && !savedView && (!focus || focus === "github") && !(filters.tag && github.repos.length === 0) && (
          <div data-content={githubView ? undefined : "github"}>
          <GithubRepoSection
            repos={github.repos}
            error={github.error}
            page={githubPage}
            sub={filters.sub}
            params={sectionParams}
          />
          </div>
        )}

        {!savedView && !githubView && !filters.tag && (!focus || focus === "websites") && (
          <div data-content="websites">
            <WebsiteInspirationSection items={inspiration} page={websitePage} params={sectionParams} />
          </div>
        )}
      </div>
    </div>
  );
}
