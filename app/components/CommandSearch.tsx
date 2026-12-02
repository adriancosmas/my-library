"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bookmark, Compass, Hash, Wrench } from "lucide-react";
import { CommandPalette, type CommandItem } from "@/components/motion/command-palette";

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
  tools,
  tags,
  children,
}: {
  tools: SearchableTool[];
  tags: string[];
  children: ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const openSearch = useCallback(() => setOpen(true), []);
  const context = useMemo(() => ({ openSearch }), [openSearch]);

  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: "nav:explore",
        label: "Explore",
        group: "Navigate",
        icon: Compass,
        onSelect: () => router.push("/"),
      },
      {
        id: "nav:saved",
        label: "Saved Tools",
        group: "Navigate",
        icon: Bookmark,
        keywords: ["bookmarks", "favorites"],
        onSelect: () => router.push("/?saved=1"),
      },
      ...tags.map((tag) => ({
        id: `tag:${tag}`,
        label: tag,
        group: "Categories",
        icon: Hash,
        onSelect: () => router.push(`/?tag=${tag.toLowerCase().replace(/\s+/g, "-")}`),
      })),
      ...tools.map((tool) => ({
        id: `tool:${tool.slug}`,
        label: tool.name,
        group: "Tools",
        leading: <ToolLogo src={tool.logo_url} />,
        keywords: [...tool.tags, tool.description],
        onSelect: () => router.push(`/tools/${tool.slug}`),
      })),
    ],
    [tools, tags, router],
  );

  return (
    <SearchContext.Provider value={context}>
      {children}
      <CommandPalette
        items={items}
        open={open}
        onOpenChange={setOpen}
        recent
        placeholder="Search tools, categories…"
      />
    </SearchContext.Provider>
  );
}
