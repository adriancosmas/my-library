// Supported UI languages. Switching changes static website text only:
// tool/repo names, descriptions and tags come from Supabase and stay as-is.
// The choice lives in the `locale` cookie so the server layout can set
// <html lang> and pass the matching messages to LocaleProvider.
export const LOCALES = ["en", "ja", "zh", "es", "pt", "vi"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_COOKIE = "locale";

/** Native name shown in the switcher. English first, then the rest. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  ja: "日本語",
  zh: "中文",
  es: "Español",
  pt: "Português",
  vi: "Tiếng Việt",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function parseLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
