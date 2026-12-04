import Link from "next/link"
import { Compass } from "lucide-react"
import { ui } from "@/lib/ui"
import EmptyState from "@/app/components/EmptyState"
import { getServerT } from "@/lib/i18n-server"

export const metadata = { title: "Page not found", robots: { index: false, follow: true } }

const MESSAGES = {
  title: "You took a wrong turn",
  text: "This page is gone or never existed. The directory is one tap away.",
  backLink: "Back to the directory",
} as const

export default async function NotFound() {
  const t = await getServerT("notFound", MESSAGES)
  return (
    <div className="px-4 py-16 sm:px-6 lg:py-24">
      <EmptyState
        variant="lost"
        className="mx-auto max-w-5xl"
        icon={<Compass />}
        title={t("title")}
        text={t("text")}
      >
        <Link href="/" className={ui.emptyAction}>
          {t("backLink")}
        </Link>
      </EmptyState>
    </div>
  )
}
