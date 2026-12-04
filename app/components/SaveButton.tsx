"use client"

import { useSyncExternalStore } from "react"
import { Bookmark } from "lucide-react"
import { toast } from "sonner"
import { useSavedTools } from "@/lib/useSavedTools"
import { useMessages } from "@/lib/i18n"

const subscribe = () => () => {}

const MESSAGES = {
  toolNoun: "tool",
  repositoryNoun: "repository",
  bookmarkRemoved: "Bookmark removed",
  toolBookmarked: "Tool bookmarked",
  repositoryBookmarked: "Repository bookmarked",
  saveAria: "Save {noun}",
  unsaveAria: "Unsave {noun}",
  save: "Save",
  saved: "Saved",
} as const;

export default function SaveButton({ id, noun }: { id: string; noun: "tool" | "repository" }) {
  const t = useMessages("saveButton", MESSAGES);
  const { isSaved, toggle } = useSavedTools()
  const mounted = useSyncExternalStore(subscribe, () => true, () => false)
  const saved = mounted && isSaved(id)
  const nounLabel = t(noun === "tool" ? "toolNoun" : "repositoryNoun")

  return (
    <button
      onClick={() => {
        toggle(id)
        if (saved) toast.error(t("bookmarkRemoved"))
        else toast.success(noun === "tool" ? t("toolBookmarked") : t("repositoryBookmarked"))
      }}
      aria-label={saved ? t("unsaveAria", { noun: nounLabel }) : t("saveAria", { noun: nounLabel })}
      aria-pressed={saved}
      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-medium text-foreground transition-all hover:bg-accent active:scale-95"
    >
      <Bookmark className={`size-4 ${saved ? "fill-current" : ""}`} /> {saved ? t("saved") : t("save")}
    </button>
  )
}