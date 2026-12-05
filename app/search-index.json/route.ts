import { NextResponse } from "next/server"
import { getAllLibraries } from "@/lib/libraries"
import type { SearchableTool } from "@/app/components/CommandSearch"

// Static, CDN-cached index for the command palette, fetched only when the palette opens,
// so pages no longer embed every tool in their HTML.
export const revalidate = 3600

export async function GET() {
  const libraries = await getAllLibraries()
  const tools: SearchableTool[] = libraries.map(({ name, slug, description, tags, logo_url }) => ({
    name,
    slug,
    description,
    tags,
    logo_url,
  }))
  return NextResponse.json(tools)
}
