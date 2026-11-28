import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function withRef(url: string | undefined, ref = "mydir.tancosmas") {
  if (!url) return "#"
  return `${url}${url.includes("?") ? "&" : "?"}ref=${ref}`
}
