import type { WebsiteInspiration } from "@/lib/types";
import WebsiteInspirationCard from "./WebsiteInspirationCard";

export default function WebsiteInspirationSection({ items }: { items: WebsiteInspiration[] }) {
  if (items.length === 0) return null;
  return (
    <section id="website-inspiration" className="mt-16 scroll-mt-20" aria-labelledby="website-inspiration-heading">
      <div className="mb-4">
        <h2
          id="website-inspiration-heading"
          className="text-[22px] font-semibold leading-7 tracking-tight text-foreground"
        >
          Website Inspiration
        </h2>
      </div>
      <div className="view-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <WebsiteInspirationCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
