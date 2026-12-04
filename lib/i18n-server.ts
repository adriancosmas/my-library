import { cookies } from "next/headers";
import { type Messages } from "./i18n";
import { parseLocale, LOCALE_COOKIE } from "./locale";
import { messagesFor } from "./messages";

/**
 * Server-side twin of `useMessages` for components and route handlers that
 * run on the server (page text, aria-labels, API error messages). Reads the
 * `locale` cookie; missing or unknown values fall back to English defaults.
 * Same resolution order as the client hook: translated message, then default.
 */
export async function getServerT<N extends Messages>(namespace: string, defaults: N) {
  const locale = parseLocale((await cookies()).get(LOCALE_COOKIE)?.value);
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
