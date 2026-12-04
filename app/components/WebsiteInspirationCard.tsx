"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Bookmark } from "lucide-react";
import { toast } from "sonner";
import type { WebsiteInspiration } from "@/lib/types";
import { useSavedTools } from "@/lib/useSavedTools";
import { withRef } from "@/lib/utils";
import { useMessages } from "@/lib/i18n";

const subscribe = () => () => {};

const MESSAGES = {
  open: "Open {name}",
  websiteBookmarked: "Website bookmarked",
  bookmarkRemoved: "Bookmark removed",
  saveWebsite: "Save website",
  unsaveWebsite: "Unsave website",
} as const;

export default function WebsiteInspirationCard({ item }: { item: WebsiteInspiration }) {
  const t = useMessages("websiteInspirationCard", MESSAGES);
  const [logoError, setLogoError] = useState(false);
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const { isSaved, toggle } = useSavedTools();
  const saved = mounted && isSaved(item.id);

  return (
    <div className="group relative">
      {/* Stretched link: the whole card opens the site; the action buttons sit above it. */}
      <a
        href={withRef(item.website_url)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("open", { name: item.name })}
        className="absolute inset-0"
      />
      <div className="relative aspect-video overflow-hidden rounded-sm bg-secondary">
        {item.screenshot_url && (
          <Image
            src={item.screenshot_url}
            alt=""
            fill
            unoptimized
            loading="lazy"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top"
          />
        )}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="grid size-9 shrink-0 place-items-center">
          {logoError || !item.logo_url ? (
            <span className="text-sm font-bold uppercase text-muted-foreground">{item.name.slice(0, 2)}</span>
          ) : (
            <Image
              src={item.logo_url}
              alt=""
              width={36}
              height={36}
              unoptimized
              onError={() => setLogoError(true)}
              className="size-full object-contain"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-medium text-foreground">{item.name}</p>
          {item.tags.length > 0 && (
            <p className="truncate text-xs text-muted-foreground">{item.tags.join(", ")}</p>
          )}
        </div>
        <div className="relative z-10 -mr-2 flex shrink-0 items-center opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
          <a
            href={withRef(item.website_url)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("open", { name: item.name })}
            className="flex size-11 items-center justify-center rounded-full text-muted-foreground transition-all hover:bg-secondary hover:text-foreground active:scale-90"
          >
            <ArrowUpRight className="size-5" />
          </a>
          <button
            onClick={() => {
              toggle(item.id);
              if (saved) toast.error(t("bookmarkRemoved"));
              else toast.success(t("websiteBookmarked"));
            }}
            className="flex size-11 shrink-0 items-center justify-center rounded-full transition-all hover:bg-secondary active:scale-90"
            aria-label={saved ? t("unsaveWebsite") : t("saveWebsite")}
            aria-pressed={saved}
          >
            <Bookmark
              className={`size-5 transition-transform duration-200 ${saved ? "scale-110 fill-current text-foreground" : "text-muted-foreground"}`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
