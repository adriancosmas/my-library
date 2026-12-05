import Image from "next/image";
import Link from "next/link";
import type { Collection } from "@/lib/collections";
import { LocalizedText } from "@/lib/i18n";

const MAX_ICONS = 5;

export default function CollectionCard({ collection: c }: { collection: Collection }) {
  const shown = c.items.slice(0, MAX_ICONS);
  const extra = c.items.length - shown.length;
  return (
    <Link
      href={`/collections/${c.slug}`}
      className="flex flex-col gap-6 rounded-md bg-card p-5 transition-colors hover:bg-secondary"
    >
      <h3 className="text-xl font-semibold leading-tight tracking-tight text-foreground"><LocalizedText value={c.name} translations={c.translations} field="name" /></h3>
      <ul className="flex items-center gap-2">
        {shown.map((item) => (
          <li
            key={item.id}
            className="relative aspect-square min-w-0 flex-1 overflow-hidden rounded-md bg-white/10"
          >
            {item.logo_url ? (
              <Image src={item.logo_url} alt="" fill sizes="(min-width: 640px) 80px, 20vw" className="object-contain p-[18%]" unoptimized />
            ) : (
              <span className="grid size-full place-items-center text-xl font-semibold text-foreground">
                {item.name.charAt(0).toUpperCase()}
              </span>
            )}
          </li>
        ))}
        {extra > 0 ? <li className="shrink-0 text-lg font-medium tabular-nums text-muted-foreground">+{extra}</li> : null}
      </ul>
    </Link>
  );
}
