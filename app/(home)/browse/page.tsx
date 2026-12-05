import type { Metadata } from "next"
import HomeView from "../HomeView"
import type { LibraryFilters } from "@/lib/types"

// Visitors never see this path: `proxy.ts` rewrites `/?tag=…`, `/?page=2` and other
// filtered home URLs here, so only those render per request while `/` stays cached.

type Props = { searchParams: Promise<LibraryFilters> }

// Only the plain pages are indexable; filtered, saved and shared views are not.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = await searchParams
  const filtered = Boolean(f.q || f.tag || f.saved || f.github || f.sort || f.list || f.framework)
  // Paginated pages list different tools, so each one is its own canonical instead of a duplicate of "/".
  const page = Number(f.page)
  const canonical = Number.isInteger(page) && page > 1 ? `/?page=${page}` : "/"
  return {
    alternates: { canonical },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function Browse({ searchParams }: Props) {
  return <HomeView filters={await searchParams} />
}
