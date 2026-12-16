import { SITE_URL } from "@/lib/site"

// Satori renders only these raster/vector formats; ICO and WebP would break the image.
const SUPPORTED_ICON_TYPES = ["image/png", "image/jpeg", "image/gif", "image/svg+xml"]

// Returns the icon as a data URL, or null so the card still renders without it.
export async function loadIcon(src: string): Promise<string | null> {
  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(4000) })
    if (!res.ok) return null
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim()
    if (!SUPPORTED_ICON_TYPES.includes(type)) return null
    const buf = Buffer.from(await res.arrayBuffer())
    return `data:${type};base64,${buf.toString("base64")}`
  } catch {
    return null
  }
}

export function absoluteLogoUrl(logoUrl: string): string {
  return logoUrl.startsWith("http") ? logoUrl : `${SITE_URL}${logoUrl.startsWith("/") ? "" : "/"}${logoUrl}`
}

// Long names get a smaller font so they fit in three lines.
export function titleFontSize(name: string): number {
  if (name.length <= 24) return 88
  if (name.length <= 48) return 68
  return 56
}

// The stored logo first, then the site's favicon (covers WebP/ICO logos Satori can't render).
export function iconCandidates(logoUrl?: string | null, websiteUrl?: string | null): string[] {
  const out: string[] = []
  if (logoUrl) out.push(absoluteLogoUrl(logoUrl))
  if (websiteUrl) {
    try {
      out.push(`https://www.google.com/s2/favicons?domain=${new URL(websiteUrl).hostname}&sz=128`)
    } catch {}
  }
  return out
}

export async function loadFirstIcon(candidates: string[]): Promise<string | null> {
  for (const src of candidates) {
    const icon = await loadIcon(src)
    if (icon) return icon
  }
  return null
}
