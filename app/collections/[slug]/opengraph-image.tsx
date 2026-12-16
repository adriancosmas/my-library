import { ImageResponse } from "next/og"
import { getCollectionBySlug } from "@/lib/collections"
import { SITE_BRAND } from "@/lib/site"
import { getLibrariesByIds } from "@/lib/libraries"
import { iconCandidates, loadFirstIcon, titleFontSize } from "@/lib/ogImage"

export const alt = "Collection preview"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const revalidate = 3600

const MAX_LOGOS = 6

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const c = await getCollectionBySlug(slug)
  const name = c?.name ?? "Collection"
  const description = c?.description ?? ""
  const items = c?.items ?? []

  const shown = items.slice(0, MAX_LOGOS)
  const libs = await getLibrariesByIds(shown.filter((i) => i.kind === "tool").map((i) => i.id))
  const websiteById = new Map(libs.map((l) => [l.id, l.website_url]))
  const logos = (
    await Promise.all(shown.map((i) => loadFirstIcon(iconCandidates(i.logo_url, websiteById.get(i.id)))))
  ).filter((l): l is string => !!l)
  const more = items.length - logos.length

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
        <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa" }}>{SITE_BRAND} · Collection</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "block",
              fontSize: titleFontSize(name),
              fontWeight: 700,
              lineHeight: 1.1,
              lineClamp: 3,
              overflow: "hidden",
            }}
          >
            {name}
          </div>
          {description ? (
            <div style={{ display: "block", fontSize: 32, color: "#a1a1aa", lineHeight: 1.3, lineClamp: 2, overflow: "hidden" }}>
              {description}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {logos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} alt="" src={src} width={72} height={72} style={{ borderRadius: 14, objectFit: "contain", background: "#27272a" }} />
          ))}
          {more > 0 ? <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa" }}>{logos.length ? `+${more} more` : `${more} items`}</div> : null}
        </div>
      </div>
    ),
    size
  )
}
