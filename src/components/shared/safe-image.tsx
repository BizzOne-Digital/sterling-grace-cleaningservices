"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

/** Accepts only app uploads, bundled /images assets, or approved remote hosts. */
function usable(src: unknown): src is string {
  if (typeof src !== "string" || !src) return false;
  return src.startsWith("/api/uploads/") || src.startsWith("/images/") || src.startsWith("https://images.unsplash.com/");
}

export function SafeImage({ src, alt, className, ...rest }: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed || !usable(src)) {
    return (
      <div className={cn("flex h-full w-full items-center justify-center bg-sage text-forest/50", rest.fill && "absolute inset-0", className)} role="img" aria-label={alt}>
        <ImageOff className="h-8 w-8" aria-hidden />
      </div>
    );
  }
  return <Image src={src} alt={alt} className={className} onError={() => setFailed(true)} {...rest} />;
}
