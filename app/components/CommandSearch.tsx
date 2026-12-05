"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bookmark, Compass, Hash, Wrench } from "lucide-react";
import { CommandPalette, type CommandItem } from "@/components/motion/command-palette";
import { useMessages, useTagLabel } from "@/lib/i18n";

const MESSAGES = {
  explore: "Explore",
  savedTools: "Saved Tools",
  navigate: "Navigate",
  categories: "Categories",
  tools: "Tools",
  placeholder: "Search tools, categories…",
} as const;

export type SearchableTool = {
  name: string;
  slug: string;
  description: string;
  tags: string[];
  logo_url?: string;
};

const SearchContext = createContext({ openSearch: () => {} });

/** Lets any client component open the palette. */
export const useCommandSearch = () => useContext(SearchContext);

function ToolLogo({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <Wrench aria-hidden="true" className="size-4" />;
  return (
    <Image
      src={src}
      alt=""
      width={16}
      height={16}
      unoptimized
      onError={() => setFailed(true)}
      className="size-4 rounded-[3px] object-contain"
    />
  );
}

export default function CommandSearch({
  tags,
  children,
}: {
  tags: string[];
  children: ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const t = useMessages("commandSearch", MESSAGES);
  const tagLabel = useTagLabel();
  const [tools, setTools] = useState<SearchableTool[]>([]);
  const requested = useRef(false);
  const openSearch = useCallback(() => setOpen(true), []);

  // Load the tool index the first time the palette opens instead of shipping it with every page.
  useEffect(() => {
    if (!open || requested.current) return;
    requested.current = true;
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: SearchableTool[]) => setTools(data))
      .catch(() => {
        requested.current = false;
      });
  }, [open]);
  const context = useMemo(() => ({ openSearch }), [openSearch]);

  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: "nav:explore",
        label: t("explore"),
        group: t("navigate"),
        icon: Compass,
        onSelect: () => router.push("/"),
      },
      {
        id: "nav:saved",
        label: t("savedTools"),
        group: t("navigate"),
        icon: Bookmark,
        keywords: ["bookmarks", "favorites"],
        onSelect: () => router.push("/?saved=1"),
      },
      ...tags.map((tag) => ({
        id: `tag:${tag}`,
        label: tagLabel(tag),
        group: t("categories"),
        keywords: [tag],
        icon: Hash,
        onSelect: () => router.push(`/?tag=${tag.toLowerCase().replace(/\s+/g, "-")}`),
      })),
      ...tools.map((tool) => ({
        id: `tool:${tool.slug}`,
        label: tool.name,
        group: t("tools"),
        leading: <ToolLogo src={tool.logo_url} />,
        keywords: [...tool.tags, tool.description],
        onSelect: () => router.push(`/${tool.slug}`),
      })),
    ],
    [tools, tags, router, t, tagLabel],
  );

  return (
    <SearchContext.Provider value={context}>
      {children}
      <CommandPalette
        items={items}
        open={open}
        onOpenChange={setOpen}
        recent
        placeholder={t("placeholder")}
      />
    </SearchContext.Provider>
  );
}
