import type { Metadata } from "next"
import HomeView from "./HomeView"

// The plain directory, prerendered and served from the CDN cache so traffic spikes cost
// at most one render an hour. Filtered and paginated URLs go to `/browse` (see `proxy.ts`).
export const revalidate = 3600

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default function Home() {
  return <HomeView filters={{}} />
}
