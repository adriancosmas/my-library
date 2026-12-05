"use client"

import { useCallback, useEffect, useState } from "react"
import { LocaleProvider, type LocaleMessages } from "@/lib/i18n"
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, matchAcceptLanguage, type Locale } from "@/lib/locale"
import { loadMessages } from "@/lib/messages-client"
import { SavedToolsProvider } from "@/lib/useSavedTools"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

// Same order as the server used to apply: saved cookie, then browser languages, then English.
function detectLocale(): Locale {
  const saved = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`))?.[1]
  if (isLocale(saved)) return saved
  return matchAcceptLanguage(navigator.languages?.join(",") || navigator.language)
}

function persistLocale(next: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
  document.documentElement.setAttribute("lang", next)
}

/**
 * Pages are rendered in English on the server so the CDN can cache them. After
 * hydration this picks the visitor's language, loads its messages and re-renders
 * translated text in place.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ locale: Locale; messages: LocaleMessages }>({
    locale: DEFAULT_LOCALE,
    messages: {},
  })

  const apply = useCallback((next: Locale) => {
    loadMessages(next)
      .then((messages) => {
        document.documentElement.setAttribute("lang", next)
        setState({ locale: next, messages })
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const initial = detectLocale()
    if (initial !== DEFAULT_LOCALE) apply(initial)
  }, [apply])

  const setLocale = useCallback(
    (next: string) => {
      if (!isLocale(next)) return
      persistLocale(next)
      apply(next)
    },
    [apply],
  )

  return (
    <LocaleProvider locale={state.locale} messages={state.messages} setLocale={setLocale}>
      <SavedToolsProvider>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
      </SavedToolsProvider>
    </LocaleProvider>
  )
}
