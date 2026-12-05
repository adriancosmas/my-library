import { NextResponse, type NextRequest } from "next/server"

// Query parameters that change what the home page shows. Anything else (utm_*, fbclid,
// ref…) keeps the cached static `/`, so a shared link going viral is still served from the CDN.
const HOME_FILTERS = ["q", "framework", "tag", "page", "saved", "github", "gpage", "wpage", "sub", "sort", "list"]

export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl
  // `/browse` is internal; a direct visit goes to the public URL with the same filters.
  if (pathname === "/browse") {
    const url = req.nextUrl.clone()
    url.pathname = "/"
    return NextResponse.redirect(url, 308)
  }
  if (!HOME_FILTERS.some((k) => searchParams.has(k))) return NextResponse.next()
  const url = req.nextUrl.clone()
  url.pathname = "/browse"
  return NextResponse.rewrite(url)
}

export const config = { matcher: ["/", "/browse"] }
