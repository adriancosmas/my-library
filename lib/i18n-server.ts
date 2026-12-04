import { cookies, headers } from "next/headers";
import { type Messages } from "./i18n";
import { isLocale, matchAcceptLanguage, LOCALE_COOKIE, type Locale } from "./locale";
import { messagesFor } from "./messages";

/**
 * The visitor's language: the `locale` cookie (set by the language switcher)
 * when valid, otherwise the best match for the browser's `Accept-Language`
 * header, otherwise English.
 */
export async function getRequestLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return matchAcceptLanguage((await headers()).get("accept-language"));
}

/**
 * Server-side twin of `useMessages` for components and route handlers that
 * run on the server (page text, aria-labels, API error messages). Reads the
 * request locale (see `getRequestLocale`); untranslated keys fall back to English.
 * Same resolution order as the client hook: translated message, then default.
 */
export async function getServerT<N extends Messages>(namespace: string, defaults: N) {
  const locale = await getRequestLocale();
  const provided = messagesFor(locale)[namespace];
  return (key: keyof N & string, values?: Record<string, string | number>) => {
    const template = provided?.[key] ?? defaults[key];
    if (!values) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) => {
      const value = values[name];
      if (value === undefined) return match;
      return typeof value === "number" ? new Intl.NumberFormat(locale).format(value) : value;
    });
  };
}
