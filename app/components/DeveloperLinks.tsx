"use client"

import { AtSign, Github, Globe } from "lucide-react"
import type { Library } from "@/lib/types"
import { useMessages } from "@/lib/i18n"

const isHttpUrl = (v?: string): v is string => !!v && /^https?:\/\//i.test(v.trim())

const MESSAGES = {
  websiteLabel: "Website",
  threadsAria: "Developer on Threads",
  githubAria: "Developer on GitHub",
  websiteAria: "Developer's website",
} as const

// Links to the person behind the tool, kept apart from the tool's own Website/GitHub buttons.
// Client component: its aria-labels follow the visitor's language without making the page dynamic.
export default function DeveloperLinks({ lib }: { lib: Library }) {
  const t = useMessages("developerLinks", MESSAGES)
  const links = [
    { url: lib.author_threads_url, label: "Threads", aria: t("threadsAria"), Icon: AtSign },
    { url: lib.author_github_url, label: "GitHub", aria: t("githubAria"), Icon: Github },
    { url: lib.author_website_url, label: t("websiteLabel"), aria: t("websiteAria"), Icon: Globe },
  ].filter((l) => isHttpUrl(l.url))

  if (links.length === 0) return null

  return (
    <section className="mt-8 border-t border-border pt-6" aria-labelledby="developer">
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map(({ url, label, aria, Icon }) => (
          <li key={url}>
            <a
              href={url!.trim()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={aria}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
