import type { Metadata } from "next"
import SubmitForm from "@/app/components/SubmitForm"
import { getAllLibraries, topTags } from "@/lib/libraries"
import { getServerT } from "@/lib/i18n-server"

export const metadata: Metadata = {
  title: "Submit a tool",
  description: "Suggest a tool for the directory. Submissions are reviewed before they appear.",
  alternates: { canonical: "/submit" },
  robots: { index: false, follow: true },
}

const MESSAGES = {
  heading: "Submit a tool",
  intro: "Know a tool that belongs here? Send it in. Submissions are reviewed before they appear in the directory.",
} as const

export default async function SubmitPage() {
  const t = await getServerT("submit", MESSAGES)
  const categories = topTags(await getAllLibraries(), 30)

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{t("heading")}</h1>
        <p className="mt-2 text-muted-foreground">
          {t("intro")}
        </p>
        <div className="mt-8">
          <SubmitForm categories={categories} />
        </div>
      </div>
    </div>
  )
}
