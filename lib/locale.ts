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

/**
 * Best supported locale for an `Accept-Language` header, by q-value then
 * order. Region tags match their base language (`pt-BR` → `pt`, `zh-TW` → `zh`).
 * No match, or no header: English.
 */
export function matchAcceptLanguage(header: string | undefined | null): Locale {
  if (!header) return DEFAULT_LOCALE;
  const ranked = header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const weight = q ? Number(q.slice(2)) : 1;
      return { base: tag.trim().toLowerCase().split("-")[0], weight: Number.isNaN(weight) ? 0 : weight, index };
    })
    .filter((entry) => entry.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  const match = ranked.find((entry) => isLocale(entry.base))?.base;
  return isLocale(match) ? match : DEFAULT_LOCALE;
}
