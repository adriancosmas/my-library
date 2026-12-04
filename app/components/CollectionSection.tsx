import Link from "next/link";
import type { Collection } from "@/lib/collections";
import { getServerT } from "@/lib/i18n-server";
import CollectionCard from "./CollectionCard";

export const HOME_COLLECTIONS = 3;

const MESSAGES = {
  heading: "Collections",
  viewAll: "View all",
} as const;

export default async function CollectionSection({ collections }: { collections: Collection[] }) {
  if (collections.length === 0) return null;

  const t = await getServerT("collectionSection", MESSAGES);

  return (
    <section data-content="collections" className="mt-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[22px] font-semibold leading-7 tracking-tight text-foreground">{t("heading")}</h2>
        {collections.length > HOME_COLLECTIONS ? (
          <Link
            href="/collections"
            className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-card"
          >
            {t("viewAll")}
          </Link>
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.slice(0, HOME_COLLECTIONS).map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
      </div>
    </section>
  );
}
