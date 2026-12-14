import LogoImage from "./LogoImage";
import Link from "next/link";
import { getAllLibraries } from "@/lib/libraries";
import { getServerT } from "@/lib/i18n-server";

const TILES = 12;

const MESSAGES = {
  heading: "Just tons of resources to help your daily life and productivity",
  curatedBy: "Curated by",
} as const;

// Rotates daily through tools that have a logo, so the wall is real and changes without editing anything.
function pickTiles<T>(items: T[], n: number): T[] {
  if (items.length <= n) return items;
  const start = (Math.floor(Date.now() / 86_400_000) * n) % items.length;
  return Array.from({ length: n }, (_, i) => items[(start + i) % items.length]);
}

export async function Hero() {
  const t = await getServerT("hero", MESSAGES);
  const all = await getAllLibraries();
  const tiles = pickTiles(all.filter((l) => l.logo_url), TILES);

  return (
    <section className="mb-14 grid grid-cols-1 items-center gap-10 pt-4 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-14">
      <div className="min-w-0">
        <h1 className="hero-rise max-w-[24ch] break-words text-balance text-3xl sm:text-5xl font-semibold leading-[1.05] tracking-tight text-foreground">
          {t("heading")}
        </h1>
        <p className="hero-rise mt-6 text-sm text-muted-foreground sm:text-base" style={{ animationDelay: "100ms" }}>
          {t("curatedBy")}{" "}
          <a
            href="https://tancosmas.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground"
          >
            Cosmas
          </a>
        </p>
      </div>

      {tiles.length > 0 && (
        <ul className="grid grid-cols-4 gap-3">
          {tiles.map((lib, i) => (
            <li
              key={lib.id}
              className={`hero-rise ${i % 2 === 1 ? "translate-y-4" : ""}`}
              style={{ animationDelay: `${150 + i * 40}ms` }}
            >
              <Link
                href={`/${lib.slug}`}
                title={lib.name}
                className="group grid aspect-square place-items-center rounded-lg bg-white/10 outline-none transition-transform duration-200 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-primary"
              >
                <LogoImage src={lib.logo_url} alt={lib.name} name={lib.name} width={36} height={36} className="size-9 object-contain" fallbackClassName="text-lg font-semibold text-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
