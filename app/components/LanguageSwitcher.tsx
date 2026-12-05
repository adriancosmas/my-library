"use client";

import { Check } from "lucide-react";
import { useLocale, useMessages } from "@/lib/i18n";
import { LOCALES, LANGUAGE_NAMES, type Locale } from "@/lib/locale";

const MESSAGES = {
  language: "Language",
} as const;

/**
 * Two-column grid of language pills, each in its own native name. The current
 * language is filled. Switching goes through `setLocale` from `Providers`, which
 * saves the `locale` cookie, updates <html lang> and translates the page in place.
 */
export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  const t = useMessages("languageSwitcher", MESSAGES);
  const current = locale ?? "en";

  const pick = (next: Locale) => {
    if (next === current) return;
    setLocale?.(next);
  };

  return (
    <div role="radiogroup" aria-label={t("language")} className={`grid grid-cols-2 gap-1.5 ${className}`}>
      {LOCALES.map((l) => {
        const active = l === current;
        return (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={active}
            lang={l}
            onClick={() => pick(l)}
            className={`flex h-11 min-w-0 items-center justify-between gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none sm:h-10 ${
              active
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <span className="truncate">{LANGUAGE_NAMES[l]}</span>
            {active && <Check className="size-4 shrink-0" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
