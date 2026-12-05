"use client"

import { useLocale } from "@/lib/i18n"
import type { CollectionTranslations } from "@/lib/collections"
import Linkify from "./Linkify"

// Client side so the page stays static: the description follows the visitor's language after load.
export default function CollectionDescription({
  text,
  translations,
}: {
  text: string
  translations: CollectionTranslations
}) {
  const { locale } = useLocale()
  return <Linkify text={(locale && translations?.[locale]?.description) || text} />
}
