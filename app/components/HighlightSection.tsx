import type { Highlight } from "@/lib/types";
import Image from "next/image";
import LogoImage from "./LogoImage";
import { withRef } from "@/lib/utils";
import { getServerT } from "@/lib/i18n-server";

const MESSAGES = {
  categoryFallback: "Tools",
} as const;

export default async function HighlightSection({ highlights }: { highlights: Highlight[] }) {
  if (highlights.length === 0) return null;

  const t = await getServerT("highlight", MESSAGES);

  // console.log(highlights);

  return (
    <section className="mb-16 space-y-10">
      {highlights.map((hl) => (
        <div key={hl.id}>
          <div className="mb-4">
            <h2 className="text-[22px] font-semibold leading-7 tracking-tight text-foreground">
              {hl.title}
            </h2>
            {hl.description ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {hl.description}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hl.items.map((item) => {
              if (!item.library) return null;
              const lib = item.library;
              const imgSrc = lib.og_image_url || lib.favicon_url || "/next.svg";
              const externalUrl = withRef(lib.website_url ?? undefined);

              return (
                <a
                  key={item.id}
                  href={externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col overflow-hidden rounded-md bg-card transition-colors hover:bg-secondary"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-secondary">
                    <Image
                      src={imgSrc}
                      alt={lib.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="flex items-center gap-3 p-4">
                    <div className="grid size-10 shrink-0 place-items-center rounded-sm bg-white">
                      <LogoImage
                        src={lib.logo_url}
                        name={lib.name}
                        width={28}
                        height={28}
                        fallbackClassName="text-base font-semibold text-black"
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">
                        {lib.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {lib.category || t("categoryFallback")}
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
