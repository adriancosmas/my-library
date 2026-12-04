import type { WebsiteInspiration } from "@/lib/types";
import { WEBSITE_PAGE_SIZE } from "@/lib/websiteInspirations";
import { getServerT } from "@/lib/i18n-server";
import WebsiteInspirationCard from "./WebsiteInspirationCard";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";

type Props = {
  items: WebsiteInspiration[];
  page: number;
  // Current URL params of the page; wpage is overridden per link.
  params: URLSearchParams;
};

const MESSAGES = {
  heading: "Website Inspiration",
} as const;

export default async function WebsiteInspirationSection({ items, page, params }: Props) {
  if (items.length === 0) return null;

  const t = await getServerT("websiteInspiration", MESSAGES);

  const href = (wpage: number) => {
    const p = new URLSearchParams(params);
    // Paging one section resets the others, so only this one stays in view.
    p.delete("page");
    p.delete("gpage");
    p.delete("wpage");
    if (wpage > 1) p.set("wpage", String(wpage));
    const qs = p.toString();
    return `${qs ? `/?${qs}` : "/"}#website-inspiration`;
  };

  const totalPages = Math.max(1, Math.ceil(items.length / WEBSITE_PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  const visible = items.slice((current - 1) * WEBSITE_PAGE_SIZE, current * WEBSITE_PAGE_SIZE);

  return (
    <section id="website-inspiration" className="mt-16 scroll-mt-20" aria-labelledby="website-inspiration-heading">
      <div className="mb-4">
        <h2
          id="website-inspiration-heading"
          className="text-[22px] font-semibold leading-7 tracking-tight text-foreground"
        >
          {t("heading")}
        </h2>
      </div>
      <div className="view-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <WebsiteInspirationCard key={item.id} item={item} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-10">
          <Pagination className="text-sm">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href={current > 1 ? href(current - 1) : undefined}
                  className={current <= 1 ? "pointer-events-none opacity-50" : undefined}
                />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <PaginationItem key={n}>
                  <PaginationLink href={href(n)} isActive={n === current} className="tabular-nums">
                    {n}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href={current < totalPages ? href(current + 1) : undefined}
                  className={current >= totalPages ? "pointer-events-none opacity-50" : undefined}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </section>
  );
}
