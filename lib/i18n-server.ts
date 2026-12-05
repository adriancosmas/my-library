import { createElement, type ReactElement } from "react";
import { cookies, headers } from "next/headers";
import { Msg, type Messages } from "./i18n";
import { isLocale, matchAcceptLanguage, LOCALE_COOKIE, type Locale } from "./locale";
import { messagesFor } from "./messages";

/**
 * The visitor's language: the `locale` cookie (set by the language switcher)
 * when valid, otherwise the best match for the browser's `Accept-Language`
 * header, otherwise English. Reading it makes a route dynamic, so only route
 * handlers use it; pages render English and translate on the client.
 */
export async function getRequestLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return matchAcceptLanguage((await headers()).get("accept-language"));
}

/**
 * Translator for server components. Each call returns a `<Msg>` element: the
 * server renders the English default, so the page stays static and cacheable,
 * and the client swaps in the visitor's language. Use it for visible text; an
 * attribute that needs translating belongs in a client component.
 */
export async function getServerT<N extends Messages>(namespace: string, defaults: N) {
  return function translate(key: keyof N & string, values?: Record<string, string | number>): ReactElement {
    return createElement(Msg, { ns: namespace, k: key, fallback: defaults[key], values });
  };
}

/**
 * Plain-string translator in the request's language, for route handlers
 * (API error messages). Untranslated keys fall back to English.
 */
export async function getRequestT<N extends Messages>(namespace: string, defaults: N) {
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
