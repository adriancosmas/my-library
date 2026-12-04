import type { LocaleMessages } from "./i18n";
import { type Locale } from "./locale";
import en from "./messages/en";
import ja from "./messages/ja";
import zh from "./messages/zh";
import es from "./messages/es";
import pt from "./messages/pt";
import vi from "./messages/vi";

/** Translation files per locale. English lives in components as defaults. */
const MESSAGES: Record<Locale, LocaleMessages> = { en, ja, zh, es, pt, vi };

export function messagesFor(locale: Locale): LocaleMessages {
  return MESSAGES[locale];
}
