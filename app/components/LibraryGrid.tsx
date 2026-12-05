"use client"

import Link from "next/link"
import { Bookmark, ChevronDown, Link2, Search, SearchX, X } from "lucide-react"
import { useState, useSyncExternalStore } from "react"
import { toast } from "sonner"
import LibraryCard from "./LibraryCard"
import GithubRepoCard from "./GithubRepoCard"
import WebsiteInspirationCard from "./WebsiteInspirationCard"
import EmptyState from "./EmptyState"
import { ViewSwitch } from "./PrefToggles"
import { useSavedTools } from "@/lib/useSavedTools"
import { repoGroup } from "@/lib/githubRepos"
import { ui } from "@/lib/ui"
import { encodeShareList, shareListMatcher } from "@/lib/shareCode"
import type { GithubRepo, Library, WebsiteInspiration } from "@/lib/types"
import { useMessages } from "@/lib/i18n"

type Kind = "all" | "tools" | "repos" | "websites"

const MESSAGES = {
  shareLinkCopied: "Share link copied",
  couldNotCopyLink: "Could not copy link",
  sharedList: "Shared list · {n} items",
  savedCount: "{n} saved",
  addedToSaved: "Added to your saved items",
  saveAll: "Save all",
  mySaved: "My saved",
  shareList: "Share list",
  searchSaved: "Search saved",
  clearSearch: "Clear search",
  all: "All",
  tools: "Tools",
  websites: "Websites",
  filterByCategory: "Filter by category",
  allCategories: "All categories",
  nothingMatches: "Nothing matches \"{query}\"",
  nothingHereYet: "Nothing here yet",
  tryFewerWords: "Try fewer words or another spelling.",
  noToolsFitFilters: "No tools fit these filters.",
  showAllTools: "Show all tools",
  githubRepositories: "GitHub Repositories",
  websiteInspiration: "Website Inspiration",
  shelfEmpty: "Your shelf is empty",
  shelfEmptyText: "Tap the bookmark on any tool or repo and it lands here.",
  findSomethingToSave: "Find something to save",
  noMatchInSaved: "No match in your saved",
  changeClearFilters: "Change or clear the filters to see everything you saved.",
  clearFilters: "Clear filters",
} as const;

const subscribe = () => () => {}

const repoTags = (r: GithubRepo) => (r.tags?.length ? r.tags : [repoGroup(r)])

// `list`, `saved` and `q` come from the page's filters as props: `useSearchParams` would
// drop the grid from the HTML of the static home page.
export default function LibraryGrid({
  libraries,
  repos = [],
  websites = [],
  list,
  saved: savedParam,
  q,
}: {
  libraries: Library[];
  repos?: GithubRepo[];
  websites?: WebsiteInspiration[];
  list?: string;
  saved?: string;
  q?: string;
}) {
  const t = useMessages("libraryGrid", MESSAGES);
  const { saved, saveMany } = useSavedTools()
  const mounted = useSyncExternalStore(subscribe, () => true, () => false)
  const [text, setText] = useState("")
  const [kind, setKind] = useState<Kind>("all")
  const [category, setCategory] = useState("")
  const shareCode = list?.trim() || ""
  const inSharedList = shareListMatcher(shareCode)
  const showSaved = savedParam === "1" || Boolean(shareCode)
  const query = q?.trim()
  const isShared = Boolean(shareCode)

  const savedLibs = !showSaved
    ? libraries
    : isShared
      ? libraries.filter((lib) => inSharedList(lib.slug))
      : mounted
        ? libraries.filter((lib) => saved.includes(lib.id))
        : []
  const savedRepos = !showSaved
    ? []
    : isShared
      ? repos.filter((r) => inSharedList(r.slug))
      : mounted
        ? repos.filter((r) => saved.includes(r.id))
        : []
  const savedSites = !showSaved
    ? []
    : isShared
      ? websites.filter((w) => inSharedList(w.slug))
      : mounted
        ? websites.filter((w) => saved.includes(w.id))
        : []
  const savedTotal = savedLibs.length + savedRepos.length + savedSites.length

  const categories = [...new Set([...savedLibs.flatMap((l) => l.tags), ...savedRepos.flatMap(repoTags), ...savedSites.flatMap((w) => w.tags)])].sort((a, b) =>
    a.localeCompare(b),
  )

  const needle = text.trim().toLowerCase()
  const filtered = !showSaved
    ? libraries
    : kind === "repos" || kind === "websites"
      ? []
      : savedLibs.filter(
          (l) =>
            (!category || l.tags.includes(category)) &&
            (!needle || [l.name, l.description].some((v) => v?.toLowerCase().includes(needle))),
        )
  const filteredRepos =
    kind === "tools" || kind === "websites"
      ? []
      : savedRepos.filter(
          (r) =>
            (!category || repoTags(r).includes(category)) &&
            (!needle || [r.name, r.github_author, r.description].some((v) => v?.toLowerCase().includes(needle))),
        )
  const filteredSites =
    kind === "tools" || kind === "repos"
      ? []
      : savedSites.filter(
          (w) => (!category || w.tags.includes(category)) && (!needle || w.name.toLowerCase().includes(needle)),
        )
  const total = filtered.length + filteredRepos.length + filteredSites.length
  const hasFilter = Boolean(needle || category || kind !== "all")

  const share = async () => {
    const code = encodeShareList([...savedLibs, ...savedRepos, ...savedSites].map((l) => l.slug))
    const url = `${window.location.origin}/?list=${code}`
    try {
      await navigator.clipboard.writeText(url)
      toast.success(t("shareLinkCopied"))
    } catch {
      toast.error(t("couldNotCopyLink"))
    }
  }

  const grid = "view-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
  const fade = (i: number) => ({ animationDelay: `${Math.min(i, 8) * 30}ms` })
  const heading = "mt-8 text-[22px] font-semibold leading-7 tracking-tight text-foreground"

  return (
    <>
      {showSaved && mounted && savedTotal > 0 && (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {isShared ? t("sharedList", { n: savedTotal }) : t("savedCount", { n: savedTotal })}
            </p>
            {isShared ? (
              <div className="flex gap-2">
                <button
                  className={ui.button}
                  onClick={() => {
                    saveMany([...savedLibs, ...savedRepos, ...savedSites].map((l) => l.id))
                    toast.success(t("addedToSaved"))
                  }}
                >
                  <Bookmark className="size-4" /> {t("saveAll")}
                </button>
                <Link href="/?saved=1" className={ui.button}>{t("mySaved")}</Link>
              </div>
            ) : (
              <button className={ui.button} onClick={share}>
                <Link2 className="size-4" /> {t("shareList")}
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className={`${ui.field} min-w-52 flex-1 sm:max-w-xs`}>
              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t("searchSaved")}
                aria-label={t("searchSaved")}
                className={ui.fieldInput}
              />
              {text && (
                <button
                  onClick={() => setText("")}
                  aria-label={t("clearSearch")}
                  className="grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            {(["all", "tools", "repos", "websites"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                aria-pressed={kind === k}
                className={`${ui.chip} ${kind === k ? ui.chipOn : ui.chipOff}`}
              >
                {k === "all" ? t("all") : k === "tools" ? t("tools") : k === "repos" ? "GitHub" : t("websites")}
              </button>
            ))}

            {categories.length > 0 && (
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label={t("filterByCategory")}
                  className={ui.select}
                >
                  <option value="">{t("allCategories")}</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              </div>
            )}

            <div className="ml-auto"><ViewSwitch /></div>
          </div>
        </>
      )}

      {!showSaved && (
        <div className={`mt-6 ${grid}`}>
          {filtered.map((lib, i) => (
            <div key={lib.id} className="animate-fade-up" style={fade(i)}>
              <LibraryCard lib={lib} />
            </div>
          ))}
          {mounted && filtered.length === 0 && (
            <EmptyState
              variant="search"
              className="col-span-full"
              icon={<SearchX className="size-6" />}
              title={query ? t("nothingMatches", { query }) : t("nothingHereYet")}
              text={query ? t("tryFewerWords") : t("noToolsFitFilters")}
            >
              <Link href="/" className={ui.emptyAction}>
                {query ? t("clearSearch") : t("showAllTools")}
              </Link>
            </EmptyState>
          )}
        </div>
      )}

      {showSaved && (
        <>
          {filtered.length > 0 && (
            <section aria-labelledby="saved-tools">
              <h2 id="saved-tools" className={heading}>{t("tools")}</h2>
              <div className={`mt-4 ${grid}`}>
                {filtered.map((lib, i) => (
                  <div key={lib.id} className="animate-fade-up" style={fade(i)}>
                    <LibraryCard lib={lib} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {filteredRepos.length > 0 && (
            <section aria-labelledby="saved-repos">
              <h2 id="saved-repos" className={heading}>{t("githubRepositories")}</h2>
              <div className={`mt-4 ${grid}`}>
                {filteredRepos.map((repo, i) => (
                  <div key={repo.id} className="animate-fade-up" style={fade(i)}>
                    <GithubRepoCard repo={repo} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {filteredSites.length > 0 && (
            <section aria-labelledby="saved-websites">
              <h2 id="saved-websites" className={heading}>{t("websiteInspiration")}</h2>
              <div className={`mt-4 ${grid}`}>
                {filteredSites.map((item, i) => (
                  <div key={item.id} className="animate-fade-up" style={fade(i)}>
                    <WebsiteInspirationCard item={item} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {mounted && total === 0 && (
            <div className="mt-6">
              {savedTotal === 0 ? (
                <EmptyState
                  variant="shelf"
                  icon={<Bookmark className="size-6" />}
                  title={t("shelfEmpty")}
                  text={t("shelfEmptyText")}
                >
                  <Link href="/" className={ui.emptyAction}>
                    {t("findSomethingToSave")}
                  </Link>
                </EmptyState>
              ) : (
                <EmptyState
                  variant="filtered"
                  icon={<SearchX className="size-6" />}
                  title={t("noMatchInSaved")}
                  text={t("changeClearFilters")}
                >
                  {hasFilter && (
                    <button
                      onClick={() => { setText(""); setKind("all"); setCategory("") }}
                      className={ui.emptyAction}
                    >
                      {t("clearFilters")}
                    </button>
                  )}
                </EmptyState>
              )}
            </div>
          )}
        </>
      )}
    </>
  )
}