import { ImageResponse } from "next/og"
import { getLibraryBySlug } from "@/lib/libraries"
import { isOsTag } from "@/lib/os"
import { SITE_BRAND } from "@/lib/site"
import { iconCandidates, loadFirstIcon, titleFontSize } from "@/lib/ogImage"

export const alt = "Tool preview"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const revalidate = 3600

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lib = await getLibraryBySlug(slug)
  const name = lib?.name ?? "Tool"
  const description = lib?.description ?? ""

  const icon = await loadFirstIcon(iconCandidates(lib?.logo_url, lib?.website_url))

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
