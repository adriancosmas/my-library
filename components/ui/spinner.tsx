"use client"

import { Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useMessages } from "@/lib/i18n"

const MESSAGES = {
  loading: "Loading",
} as const;

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const t = useMessages("spinner", MESSAGES);
  return (
    <Loader2Icon
      role="status"
      aria-label={t("loading")}
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }