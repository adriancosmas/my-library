import type { Metadata } from "next"
import { Bug, Lightbulb, PlusCircle } from "lucide-react"
import FeedbackForm from "@/app/components/FeedbackForm"
import { getServerT } from "@/lib/i18n-server"

export const metadata: Metadata = {
  title: "Send feedback",
  description: "Report a bug, share an idea, or suggest a tool for the directory.",
  alternates: { canonical: "/feedback" },
  robots: { index: false, follow: true },
}

const MESSAGES = {
  heading: "Help shape the directory",
  intro: "Every message is read. No account needed, and your email is only used if you want a reply.",
  bugTitle: "Report a bug",
  bugText: "Something broken, slow or confusing? Say what you did and what happened.",
  ideaTitle: "Share an idea",
  ideaText: "A feature or change that would make the directory more useful to you.",
  toolTitle: "Suggest a tool",
  toolText: "Send the name and link of a tool that belongs here, with a line on why.",
  formAria: "Feedback form",
} as const

const TOPICS = [
  { icon: Bug, title: "bugTitle", text: "bugText" },
  { icon: Lightbulb, title: "ideaTitle", text: "ideaText" },
  { icon: PlusCircle, title: "toolTitle", text: "toolText" },
] as const

export default async function FeedbackPage() {
  const t = await getServerT("feedback", MESSAGES)
  return (
    <div className="px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <section>
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("heading")}
          </h1>
          <p className="mt-3 max-w-md text-muted-foreground">
            {t("intro")}
          </p>

          <ul className="mt-8 space-y-5">
            {TOPICS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">{t(title)}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">{t(text)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="feedback-form-label" className="flex flex-col rounded-xl bg-card p-5 sm:p-7">
          <span id="feedback-form-label" hidden>{t("formAria")}</span>
          <FeedbackForm />
        </section>
      </div>
    </div>
  )
}
