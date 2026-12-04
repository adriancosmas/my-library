"use client"

import { LocaleProvider, type LocaleMessages } from "@/lib/i18n"
import { SavedToolsProvider } from "@/lib/useSavedTools"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

export default function Providers({
  locale,
  messages,
  children,
}: {
  locale: string
  messages: LocaleMessages
  children: React.ReactNode
}) {
  return (
    <LocaleProvider locale={locale} messages={messages}>
      <SavedToolsProvider>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
      </SavedToolsProvider>
    </LocaleProvider>
  )
}
