# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/) (`MAJOR.MINOR.PATCH`; the project is pre-1.0, so `MINOR` = new feature, `PATCH` = fix).

## [Unreleased]

### Fixed
- Upgrade Next.js 16.0.10 to 16.4.5 and refresh transitive dependencies (cross-spawn, brace-expansion, minimatch, picomatch, ws, zod, sharp and others) to clear all known `npm audit` advisories, including Next.js image-optimizer RCE and middleware bypass issues.

## [0.13.0] - 2026-12-16

### Added
- Collection pages have their own Open Graph image: name, description and the logos of the first items. Collection links also share the collection's own title and description instead of the site's.

## [0.12.2] - 2026-12-14

### Fixed
- Tool, repo and collection logos fall back to the name's first letter when the image is missing or fails to load, on the tool page, repo page, collection cards, highlights and the home hero.

## [0.12.1] - 2026-12-11

### Fixed
- Outbound clicks no longer refresh the whole site. The Supabase revalidate trigger on `libraries` fired on every `click_count` update, regenerating every cached page and exhausting Vercel ISR Writes and Fluid Active CPU. The trigger now ignores updates that only change `click_count`.

### Setup
- Re-run `supabase/add_revalidate_webhooks.sql` in the Supabase SQL editor (with the real site URL and secret filled in) to replace the old `libraries` trigger.

## [0.12.0] - 2026-12-06

### Added
- The sitemap lists `/collections`, every collection page and every GitHub repo page.
- Security headers on every response: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, a framing/base/form `Content-Security-Policy` and `Permissions-Policy`. The `X-Powered-By` header is gone.
- Per-visitor rate limits on the write API routes, counted in Supabase: 60 clicks a minute, 5 submissions and 5 feedback messages an hour. `/api/view` has no limit, so each page view costs one database call. Over the limit the route answers 429 with `Retry-After`.

### Setup
- Set a `REVALIDATE_SECRET` env var on Vercel (any long random string). Then fill in the site URL and that secret in `supabase/add_revalidate_webhooks.sql` and run it once in the Supabase SQL editor. Without it, new or edited tools take up to an hour to appear on cached pages.
- Run `supabase/add_rate_limits.sql` once in the Supabase SQL editor. Until then the API routes skip rate limiting and accept every request.

### Changed
- The search palette loads its tool list from a cached `/search-index.json` the first time it opens, instead of every page embedding all tools in its HTML (a tool page drops from about 200 KB to about 115 KB).
- The home page `/` is prerendered and served from the CDN cache too. Home URLs with a filter, search, sort or page parameter (`/?tag=ai`, `/?page=2`, `/?q=…`) are rendered per request as before; other parameters such as `utm_source` or `fbclid` keep the cached page. Adding or editing a tool, tag, collection, highlight, repo or website inspiration in Supabase refreshes every cached page right away, through a database trigger that calls the new `/api/revalidate` route.
- Tool, tag, repo, collection, feedback and submit pages are prerendered and served from the CDN cache (`s-maxage=3600`) instead of being rendered on every request. The server renders English; the browser then switches to the visitor's language (saved choice, else browser language) and translates the page in place, so a non-English visitor can briefly see English text. Picking a language no longer reloads the page.
- Collection names and descriptions are translated in the browser too, from the same `translations` column.
 (`/?page=N`) are their own canonical URL instead of pointing to `/`.
- `/api/click`, `/api/view`, `/api/submit` and `/api/feedback` reject requests without a same-site `Origin` header (403).

### Removed
- The `SearchAction` structured data, which Google no longer uses and which made it crawl a literal `/?q={search_term_string}` URL.

### Fixed
- Unknown URLs return HTTP 404 instead of a 200 page with `noindex` (a "soft 404" to Google). The loading skeleton now only covers the homepage.
- Tag pages with fewer than 3 tools get `noindex, follow` and are left out of the sitemap. These thin pages showed up in Google Search Console as "Crawled - currently not indexed". They still load for visitors.
- Old `/tools/<tool-slug>` links now redirect (308) to `/<tool-slug>` as 0.11.0 intended; they returned 404 because `next.config.ts` passed the config to `withRedact` wrapped in an extra object, which also dropped the `images` setting.

## [0.11.0] - 2026-12-05

### Changed
- Tool pages live at `/<tool-slug>` instead of `/tools/<tool-slug>`. Old `/tools/<tool-slug>` links redirect permanently (308) to the new URL, query string included. Canonical URLs, share links and the sitemap use the new path.

## [0.10.0] - 2026-12-04

### Added
- Links in a collection's description (with or without `https://`, e.g. `byearc.com`) are clickable, underlined in the accent color with an arrow icon, and open in a new tab.

## [0.9.1] - 2026-12-04

### Changed
- Hero author link "Cosmas" has no underline.

## [0.9.0] - 2026-12-04

### Added
- First visit picks the site language from the browser's `Accept-Language` header (region variants match their base language, e.g. `pt-BR` uses Portuguese). Unsupported languages fall back to English. A language chosen in Settings still wins.
- Collection names and descriptions show in the site language when the collection has a translation (Supabase `collections.translations`); otherwise the stored English text.

## [0.8.0] - 2026-12-04

### Added
- Language switcher (Settings > Language): Japanese, Simplified Chinese, Spanish, Portuguese and Vietnamese for the site's own text — navigation, headings, settings, forms, toasts, empty states, aria labels and API validation messages. The choice lives in the `locale` cookie, `<html lang>` follows it, and English stays the fallback. Supabase content (tool and repository names, descriptions, tags) is not translated.
- Collections section above the tool grid with a "Collections" heading: the first 3 collections as cards (title plus a row of up to 5 tool/repo favicons, then `+N`), and a "View all" button when there are more.
- `/collections` lists every collection; `/collections/[slug]` shows the collection name, its description (when set) and all its tools and repos. The collection page has the grid/list switch and a 3-column grid. Back from a tool or repo opened from a collection returns to that collection.
- Settings > Content has a "Collections" switch to hide the home page collections section.

### Changed
- Language switcher is a two-column grid of pills, each in its native name, with the current language filled and checked.

### Fixed
- Sidebar "OS" section heading is translated.
- Category names in the sidebar and the command palette (Tools, App, Collection, Music, Streaming, Notes, UI Components, Design, Icons, website and design inspiration) are translated through a `tags` message namespace keyed by tag slug; tags without a translation keep their database name. The palette still matches the English name.

## [0.7.1] - 2026-12-03

### Changed
- Mobile menu opens as a bottom sheet instead of a left drawer.
- Settings open as a bottom sheet on phones; the right drawer stays from the `sm` breakpoint.

### Fixed
- Tool and repository detail headers wrap on small screens: smaller logo and title, Mark/Save/Visit actions share a full-width row, and the header is sticky only from the `sm` breakpoint.
- Settings controls have 44px tap targets and a larger close button on mobile.
- Page no longer scrolls behind the open mobile menu.

## [0.7.0] - 2026-12-02

### Added
- Tool detail page shows an optional "Made by" block linking to the developer's Threads, GitHub and website (`author_threads_url`, `author_github_url`, `author_website_url`). Only `http(s)` URLs render; the block is hidden when none are set.

### Changed
- Tool page title and share preview read `Dots Engine — UI Components | mY Directory` instead of `Dots Engine — UI Components tool`. GitHub repo pages match: `Name — Category | mY Directory` instead of `Name — Category repository`.

### Fixed
- OS tags (Android, iOS, Windows, Linux, macOS) no longer show as category chips on tool cards, the tool page, its title or its share image, matching the dashboard's separate OS field. They still drive the OS menu, filtering and search. The tool page lists them in their own "Available on" row. GitHub repo pages do the same.
- Grid cards (tools and GitHub repos): the whole card opens its page, including the tag row and the space around the visit and bookmark buttons. It worked only in list view before.

## [0.6.0] - 2026-12-02

### Added
- Command palette search (Cmd/Ctrl+K) from `@beui/command-palette`: jump to any tool, category, or Explore/Saved Tools, with recent picks. Tool rows show the tool favicon.

### Changed
- Settings open in a side drawer (shadcn Sheet) instead of a popover.
- Theme moves from a sidebar toggle to a System / Light / Dark choice in the Settings menu. System follows the OS setting.
- Sidebar: Android, iOS, Windows, Linux and Mac tags move from Categories to their own OS menu.
- The sidebar search field is now a button that opens the command palette. Cmd/Ctrl+K and `/` open it too.

### Setup
- Added `@beui` registry to `components.json`; new deps `motion`, `@tanstack/react-virtual`.

## [0.5.0] - 2026-11-30

### Added
- Tool share image shows the tool's icon before the name (logo, else the site favicon).

### Fixed
- Tool share image: long names shrink and wrap to at most 3 lines; descriptions clamp to 2 lines with an ellipsis instead of overflowing.

## [0.4.0] - 2026-11-29

### Added
- Website Inspiration section is paginated (9 per page, `wpage` param).

### Changed
- Going past page 1 of Tools, GitHub repositories or Website Inspiration shows only that section on the home page; the other sections and highlights hide. Paging one section resets the others to page 1.
- Curator link and site author metadata point to `https://tancosmas.com` (was `https://cosmas.is-a.dev`).

## [0.3.0] - 2026-11-29

### Added
- Settings > Content: show or hide Tools, GitHub and Websites on the home page.
- Website Inspiration section below GitHub repositories: screenshot cards from the `website_inspirations` table with their own `website_tags`, linking out to each site.

### Changed
- Outbound links carry `ref=mydir.tancosmas` (was `best-tools` and `cosudirectory`).
- Saved page and share links include bookmarked websites, with a Website Inspiration section and a Websites filter.
- Picking a tag in the sidebar narrows the whole page: GitHub repositories show only those with the tag, and the Website Inspiration section hides.

## [0.2.1] - 2026-11-27

### Fixed
- List view on phones is a compact row (name and description left, actions right, tags hidden) so it differs from the grid.
- Settings menu fits the screen width and opens from the left edge in the mobile drawer.

## [0.2.0] - 2026-11-26

### Added
- GitHub repositories: read from the `github_repos` table, with a repos page, detail pages at `/repos/[slug]`, full tags with the main tag highlighted, star count in primary yellow, and save and open-on-GitHub buttons.
- Saved page: separate Tools and GitHub repositories sections, search and filtering, cleaner share URLs.
- Tool detail page: save button.
- Submit page, feedback page, footer, tag pages, favicon and logo, 404 page and distinct empty states.
- Arc-style layout with spacing around the main content, and a redesigned hero with a logo wall.
- Privacy-friendly page view tracking.
- Settings menu in the sidebar: reduce motion, colour-blind friendly mode, serif font, disable rounded corners, and grid or list view (default grid).
- Visited state on cards.
- Toasts with motion that match the theme; tooltips on tool cards.

### Changed
- Dark theme uses gray shades instead of neutral.
- Tooltips match the theme and no longer block clicks on the card.
- Feedback form: no input shadow, more space between groups.

### Fixed
- List view: the whole card opens the detail page; actions sit top right and tags bottom right.

## [0.1.0] - 2026-11-25

### Added
- Tool detail pages at `/tools/[slug]`: logo, description, category chips, Open Graph screenshot with a "No preview available" fallback, "Similar tools", and a sticky title row with a "Visit website" button.
- SEO: per-tool title, description, canonical URL, Open Graph and Twitter tags, generated OG image, JSON-LD (`SoftwareApplication`, `BreadcrumbList`), `sitemap.xml` and `robots.txt`. Filtered, sorted, saved and shared views are `noindex`.
- Sort dropdown on the homepage: newest, oldest, A–Z, popular.
- Share saved list: copy a link to a read-only list with "Save all".
- Outbound click counter (`/api/click`) that feeds the "Popular" sort. Requires `supabase/add_click_count.sql`.
- Keyboard shortcut: `/` or Cmd/Ctrl+K focuses search.
- Collapsible desktop sidebar with animation, a remembered state, and a narrow strip with expand, search, saved and theme buttons.
- Category icons in the sidebar, matched to the category name from the `reicon-react` library.
- Empty state for saved tools, loading skeleton, and motion on cards.

### Changed
- Sidebar categories are built from the directory's top tags instead of a fixed list.
- Cards open their tool page; the external link is an arrow button next to the bookmark. Category chips are centre-aligned with both buttons.
- The saved page no longer shows the page header.
- Logo container background lowered to `bg-white/10`; the fallback letter follows the theme colour.
- Sidebar scrollbar restyled; sort dropdown uses a custom chevron.
- Search ring and borders use the primary amber; the search box has a clear button.

### Fixed
- Tool detail pages read the `libraries` table because the `library_with_tags` view lacks `og_image_url`.

### Setup
- Run `supabase/add_click_count.sql` in the Supabase SQL editor.
- Set `NEXT_PUBLIC_SITE_URL` to the production origin.
