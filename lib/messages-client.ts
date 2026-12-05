import type { LocaleMessages } from "./i18n";
import type { Locale } from "./locale";

// One chunk per language, loaded only for the visitor's language. English needs none:
// it lives in components as defaults.
const LOADERS: Record<Exclude<Locale, "en">, () => Promise<{ default: LocaleMessages }>> = {
  ja: () => import("./messages/ja"),
  zh: () => import("./messages/zh"),
  es: () => import("./messages/es"),
  pt: () => import("./messages/pt"),
  vi: () => import("./messages/vi"),
};

export async function loadMessages(locale: Locale): Promise<LocaleMessages> {
  return locale === "en" ? {} : (await LOADERS[locale]()).default;
}
