"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
} from "lucide-react";
import { useCommandSearch } from "./CommandSearch";
import { useScrollLock } from "@/lib/scroll-lock";
import SettingsMenu from "./SettingsMenu";
import { getCategoryIcon } from "./categoryIcons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Palette2, Sparkle, Widget5, Compass, Bookmark, Shapes, Code2, type IconWeight } from "reicon-react";
import { useMessages, useTagLabel } from "@/lib/i18n";

const MESSAGES = {
  explore: "Explore",
  savedTools: "Saved Tools",
  savedToolsAria: "Saved tools",
  design: "Design",
  uiComponents: "UI Components",
  icons: "Icons",
  githubRepository: "Github Repository",
  categories: "Categories",
  os: "OS",
  toggleSidebar: "Toggle sidebar",
  showSidebar: "Show sidebar",
  closeSidebar: "Close sidebar",
  hideSidebar: "Hide sidebar",
  search: "Search",
  searchTools: "Search tools",
  searchPlaceholder: "Search...",
  sendFeedback: "Send feedback",
  mainNav: "Main",
} as const;

type MessageKey = keyof typeof MESSAGES;

const CATEGORIES: { value: string; label: string, icon?: (weight: IconWeight) => React.ReactNode }[] = [
  // { value: "all", label: "All" },
  { value: "ai", label: "AI", icon: (w: IconWeight) => <Sparkle size={20} weight={w} /> },
  { value: "design", label: "design", icon: (w: IconWeight) => <Palette2 size={20} weight={w} /> },
  { value: "ui-components", label: "uiComponents", icon: (w: IconWeight) => <Widget5 size={20} weight={w} /> },
  { value: "icons", label: "icons", icon: (w: IconWeight) => <Shapes size={20} weight={w} /> },
];

const NAV_ITEMS: { href: string; label: MessageKey; icon: (weight: IconWeight) => React.ReactNode }[] = [
  { href: "/", label: "explore", icon: (w: IconWeight) => <Compass size={20} weight={w} /> },
  { href: "/?saved=1", label: "savedTools", icon: (w: IconWeight) => <Bookmark size={20} weight={w} /> },
];

const itemBase =
  "flex h-10 w-full items-center gap-3 rounded-full px-4 text-left text-sm font-medium transition-all active:scale-[0.98]";
const itemIdle = "text-muted-foreground hover:bg-secondary hover:text-foreground";
const itemCurrent = "bg-primary text-primary-foreground";
const railBtn = "flex size-11 items-center justify-center rounded-full transition-all active:scale-90";

type SidebarProps = { tags?: string[]; osTags?: string[] };
type Params = Pick<URLSearchParams, "get" | "has" | "entries">;

const NO_PARAMS: Params = new URLSearchParams();

function SidebarWithParams(props: SidebarProps) {
  return <SidebarView {...props} searchParams={useSearchParams()} />;
}

/**
 * `useSearchParams` would drop the sidebar from the HTML of static (cached) pages. The
 * server renders it with no filters instead, and the client swaps in the URL-aware one.
 */
export default function Sidebar(props: SidebarProps) {
  return (
    <Suspense fallback={<SidebarView {...props} searchParams={NO_PARAMS} />}>
      <SidebarWithParams {...props} />
    </Suspense>
  );
}

function SidebarView({ tags = [], osTags = [], searchParams }: SidebarProps & { searchParams: Params }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [animate, setAnimate] = useState(false);
  const t = useMessages("sidebar", MESSAGES);
  const tagLabel = useTagLabel();
  const knownValues = new Set(CATEGORIES.map((c) => c.value));
  const toItem = (t: string) => {
    const Icon = getCategoryIcon(t);
    return {
      value: t.toLowerCase().replace(/\s+/g, "-"),
      label: tagLabel(t),
      icon: (w: IconWeight) => <Icon size={20} weight={w} />,
    };
  };
  const categories: typeof CATEGORIES = [
    ...CATEGORIES.map((c) => ({ ...c, label: c.label in MESSAGES ? t(c.label as MessageKey) : c.label })),
    ...tags.map(toItem).filter((c) => !knownValues.has(c.value)),
  ];
  const osItems = osTags.map(toItem);
  const { openSearch } = useCommandSearch();
  useScrollLock(open, { fixed: true });

  // Restore the desktop collapsed state, then enable transitions so it does not animate on load.
  useEffect(() => {
    // localStorage only exists after hydration, so this one-time read has to happen in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { setCollapsed(localStorage.getItem("sidebar-collapsed") === "1"); } catch {}
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const toggleCollapsed = useCallback((next: boolean) => {
    setCollapsed(next);
    try { localStorage.setItem("sidebar-collapsed", next ? "1" : "0"); } catch {}
  }, []);

  // "/" opens the command palette from anywhere outside a text field. Cmd/Ctrl+K is handled by the palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      if (e.key !== "/" || typing || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      openSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSearch]);

  const isSavedView = searchParams.get("saved") === "1" || searchParams.has("list");
  const activeTag = searchParams.get("tag") || "";
  const isGithubView = searchParams.get("github") === "1";

  const handleGithubClick = () => {
    const params = new URLSearchParams();
    const q = searchParams.get("q");
    if (q) params.set("q", q);
    params.set("github", "1");
    router.push(`/?${params.toString()}`);
    setOpen(false);
  };

  const handleTagClick = (tag: string) => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    if (tag === "all") params.delete("tag");
    else params.set("tag", tag);
    params.delete("page");
    params.delete("saved");
    params.delete("github");
    params.delete("gpage");
    params.delete("sub");
    router.push(`/?${params.toString()}`);
    setOpen(false);
  };


  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background px-4 lg:hidden">
        <Link href="/" className="flex min-w-0 items-center gap-2 whitespace-nowrap text-xl font-bold tracking-tight text-foreground">
          <Image src="/img/logo.webp" alt="" width={28} height={28} className="shrink-0 rounded-md" />
          mY Directory.
        </Link>

        <button
          onClick={() => setOpen(!open)}
          className="flex size-11 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-accent"
          aria-label={t("toggleSidebar")}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-x-0 bottom-0 z-40 h-[85dvh] w-full overflow-hidden rounded-t-2xl border-t border-border bg-card shadow-2xl lg:rounded-none lg:border-t-0 lg:shadow-none lg:bg-frame transition-transform duration-300 lg:static lg:h-full lg:shrink-0 lg:translate-y-0 ${
          animate ? "lg:transition-[width,transform]" : "lg:transition-none"
        } ${collapsed ? "lg:w-16" : "lg:w-64"} ${open ? "translate-y-0" : "translate-y-full max-lg:invisible"}`}
      >
        <div
          aria-hidden={!collapsed}
          className={`absolute inset-y-0 left-0 hidden w-16 flex-col items-center gap-2 py-5 lg:flex lg:transition-[opacity,visibility] lg:duration-300 ${
            collapsed ? "visible opacity-100 delay-150" : "invisible opacity-0"
          }`}
        >
          <button
            onClick={() => toggleCollapsed(false)}
            className={`${railBtn} bg-secondary text-foreground hover:bg-accent`}
            aria-label={t("showSidebar")}
          >
            <PanelLeftOpen className="size-5" />
          </button>
          <button onClick={() => openSearch()} className={`${railBtn} ${itemIdle}`} aria-label={t("search")}>
            <Search className="size-5" />
          </button>
          <Link
            href="/?saved=1"
            aria-label={t("savedToolsAria")}
            aria-current={isSavedView ? "page" : undefined}
            className={`${railBtn} ${isSavedView ? itemCurrent : itemIdle}`}
          >
            <Bookmark size={20} weight={isSavedView ? "Filled" : "Outline"} />
          </Link>
          <div className="mt-auto flex flex-col items-center gap-2">
            <Link
              href="/feedback"
              aria-label={t("sendFeedback")}
              aria-current={pathname === "/feedback" ? "page" : undefined}
              className={`${railBtn} ${pathname === "/feedback" ? itemCurrent : itemIdle}`}
            >
              <MessageSquare className="size-5" />
            </Link>
            <SettingsMenu iconOnly />
          </div>
        </div>

        <div
          className={`flex h-full w-full flex-col duration-200 lg:w-64 lg:transition-[opacity,visibility] ${
            collapsed ? "lg:invisible lg:opacity-0" : "lg:visible lg:opacity-100 lg:delay-100"
          }`}
        >
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/" className="flex min-w-0 items-center gap-2 whitespace-nowrap text-xl font-bold tracking-tight text-foreground">
            <Image src="/img/logo.webp" alt="" width={28} height={28} className="shrink-0 rounded-md" />
            mY Directory.
          </Link>

          <button
            onClick={() => setOpen(false)}
            className="flex size-11 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-accent lg:hidden"
            aria-label={t("closeSidebar")}
          >
            <X className="size-5" />
          </button>

          <button
            onClick={() => toggleCollapsed(true)}
            className="hidden size-11 items-center justify-center rounded-full bg-secondary text-foreground transition-all hover:bg-accent active:scale-90 lg:flex"
            aria-label={t("hideSidebar")}
          >
            <PanelLeftClose className="size-5" />
          </button>
        </div>

        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openSearch();
            }}
            aria-keyshortcuts="/ Control+K Meta+K"
            aria-label={t("searchTools")}
            className="flex h-10 w-full items-center gap-2 rounded-full bg-secondary px-4 text-left text-sm text-muted-foreground transition-all hover:bg-accent focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none active:scale-[0.98]"
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">{t("searchPlaceholder")}</span>
            <kbd className="hidden shrink-0 rounded bg-background px-1.5 py-0.5 text-[10px] font-medium lg:block" aria-hidden="true">/</kbd>
          </button>
        </div>

        <nav className="space-y-1 px-3 py-2" aria-label={t("mainNav")}>
          {NAV_ITEMS.map((item) => {
            const isActive = item.href.includes("saved")
              ? isSavedView
              : pathname === "/" && !isSavedView && !activeTag && !isGithubView;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`${itemBase} ${isActive ? itemCurrent : itemIdle}`}
              >
                {item.icon(isActive ? "Filled" : "Outline")}
                {/* <Icon className="h-4 w-4" /> */}
                {t(item.label)}
              </Link>
            );
          })}
        </nav>

        <div className="thin-scrollbar flex-1 overflow-y-auto px-3 py-2">
          <Accordion type="multiple" defaultValue={["categories", "os"]}>
            <AccordionItem value="categories" className="border-b-0">
              <AccordionTrigger className="px-4">
                {t("categories")}
              </AccordionTrigger>

              <AccordionContent>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => handleTagClick(cat.value)}
                      aria-current={activeTag === cat.value ? "true" : undefined}
                      className={`${itemBase} ${activeTag === cat.value ? itemCurrent : itemIdle}`}
                    >
                      {cat.icon?.(activeTag === cat.value ? "Filled" : "Outline")}
                      <span className="truncate">{cat.label}</span>
                    </button>
                  ))}
                  <button
                    onClick={handleGithubClick}
                    aria-current={isGithubView ? "page" : undefined}
                    className={`${itemBase} ${isGithubView ? itemCurrent : itemIdle}`}
                  >
                    <Code2 size={20} weight={isGithubView ? "Filled" : "Outline"} /> {t("githubRepository")}
                  </button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {osItems.length > 0 && (
              <AccordionItem value="os" className="border-b-0">
                <AccordionTrigger className="px-4">{t("os")}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-1">
                    {osItems.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => handleTagClick(cat.value)}
                        aria-current={activeTag === cat.value ? "true" : undefined}
                        className={`${itemBase} ${activeTag === cat.value ? itemCurrent : itemIdle}`}
                      >
                        {cat.icon?.(activeTag === cat.value ? "Filled" : "Outline")}
                        <span className="truncate">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </div>

        <div className="space-y-1 border-t border-border px-3 py-3">
          <Link
            href="/feedback"
            onClick={() => setOpen(false)}
            aria-current={pathname === "/feedback" ? "page" : undefined}
            className={`${itemBase} ${pathname === "/feedback" ? itemCurrent : itemIdle}`}
          >
            <MessageSquare className="size-5" /> {t("sendFeedback")}
          </Link>
          <SettingsMenu fullWidth />
        </div>
        </div>
      </aside>
    </>
  );
}
