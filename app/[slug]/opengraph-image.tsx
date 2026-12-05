import { ImageResponse } from "next/og"
import { getLibraryBySlug } from "@/lib/libraries"
import { isOsTag } from "@/lib/os"
import { SITE_BRAND, SITE_URL } from "@/lib/site"

export const alt = "Tool preview"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const revalidate = 3600

// Satori renders only these raster/vector formats; ICO and WebP would break the image.
const SUPPORTED_ICON_TYPES = ["image/png", "image/jpeg", "image/gif", "image/svg+xml"]

// Returns the icon as a data URL, or null so the card still renders without it.
async function loadIcon(src: string): Promise<string | null> {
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

function iconCandidates(logoUrl?: string, websiteUrl?: string): string[] {
  const out: string[] = []
  if (logoUrl) out.push(logoUrl.startsWith("http") ? logoUrl : `${SITE_URL}${logoUrl.startsWith("/") ? "" : "/"}${logoUrl}`)
  if (websiteUrl) {
    try {
      out.push(`https://www.google.com/s2/favicons?domain=${new URL(websiteUrl).hostname}&sz=128`)
    } catch {}
  }
  return out
}

// Long names get a smaller font so they fit in three lines.
function titleFontSize(name: string): number {
  if (name.length <= 24) return 88
  if (name.length <= 48) return 68
  return 56
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lib = await getLibraryBySlug(slug)
  const name = lib?.name ?? "Tool"
  const description = lib?.description ?? ""

  let icon: string | null = null
  for (const src of iconCandidates(lib?.logo_url, lib?.website_url)) {
    icon = await loadIcon(src)
    if (icon) break
  }

  const fontSize = titleFontSize(name)
  const iconSize = Math.round(fontSize * 1.1)

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#09090b",
          color: "#fff",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa" }}>{SITE_BRAND}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 28 }}>
            {icon ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt=""
                src={icon}
                width={iconSize}
                height={iconSize}
                style={{ borderRadius: 16, objectFit: "contain", flexShrink: 0, marginTop: 4 }}
              />
            ) : null}
            <div
              style={{
                display: "block",
                flex: 1,
                fontSize,
                fontWeight: 700,
                lineHeight: 1.1,
                lineClamp: 3,
                overflow: "hidden",
              }}
            >
              {name}
            </div>
          </div>
          {description ? (
            <div
              style={{
                display: "block",
                fontSize: 32,
                color: "#a1a1aa",
                lineHeight: 1.3,
                lineClamp: 2,
                overflow: "hidden",
              }}
            >
              {description}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {(lib?.tags ?? []).filter((t) => !isOsTag(t)).slice(0, 4).map((t) => (
            <div key={t} style={{ display: "flex", fontSize: 26, background: "#27272a", padding: "8px 20px", borderRadius: 999 }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  )
}
