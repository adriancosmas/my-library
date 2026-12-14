"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/** Logo that falls back to the first letter of `name` when the image is missing or fails to load. */
export default function LogoImage({
  name,
  src,
  fallbackClassName,
  alt = "",
  ...props
}: Omit<ImageProps, "src" | "alt" | "onError"> & {
  name: string;
  src?: string | null;
  alt?: string;
  fallbackClassName?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) {
    return (
      <span aria-hidden="true" className={fallbackClassName ?? "text-base font-semibold text-foreground"}>
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }
  return <Image {...props} src={src} alt={alt} unoptimized onError={() => setFailedSrc(src)} />;
}
