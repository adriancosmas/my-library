import { ArrowUpRight } from "lucide-react"

// http(s) URLs, www. hosts, or bare domains on common TLDs (byearc.com/path);
// trailing punctuation is trimmed below.
const URL_RE =
  /(?:\bhttps?:\/\/|\bwww\.)[^\s<>"']+|(?<![@\w.-])(?:[a-z0-9-]+\.)+(?:com|net|org|io|dev|app|co|ai|me|so|gg|xyz|id|sh|tv|fm|to|design|studio|tech|site|page|link)\b(?:\/[^\s<>"']*)?/gi
const TRAILING = /[.,;:!?)\]}'"]+$/

/** Plain text with URLs rendered as clearly marked links that open in a new tab. */
export default function Linkify({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let last = 0

  for (const match of text.matchAll(URL_RE)) {
    const start = match.index ?? 0
    const url = match[0].replace(TRAILING, "")
    if (!url) continue
    if (start > last) parts.push(text.slice(last, start))
    const href = /^https?:\/\//i.test(url) ? url : `https://${url}`
    parts.push(
      <a
        key={start}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-baseline gap-0.5 rounded-sm font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors [overflow-wrap:anywhere] hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {url.replace(/^https?:\/\//i, "")}
        <ArrowUpRight aria-hidden className="size-3.5 shrink-0 self-center" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>,
    )
    last = start + url.length
  }
  if (last < text.length) parts.push(text.slice(last))

  return <>{parts}</>
}
