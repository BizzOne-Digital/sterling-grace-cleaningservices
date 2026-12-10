import Image from "next/image";
import { cn } from "@/lib/utils";

type Variant = "green" | "white";

// Client-supplied logo artwork (cleaned and exported from the original PNG).
const SRC = {
  green: { full: "/images/branding/sterling-grace-logo.png", mark: "/images/branding/sterling-grace-mark.png" },
  white: { full: "/images/branding/sterling-grace-logo-white.png", mark: "/images/branding/sterling-grace-mark-white.png" },
};
const FULL = { w: 1000, h: 322 };
const MARK = { w: 431, h: 445 };

export function Monogram({ variant = "green", className }: { variant?: Variant; className?: string }) {
  return <Image src={SRC[variant].mark} alt="SG monogram" width={MARK.w} height={MARK.h} className={cn("h-12 w-auto", className)} />;
}

/**
 * default: full horizontal logo. compact: SG monogram only.
 * stacked: monogram centered above the name (client-requested mobile header layout).
 */
export function Logo({ variant = "green", className, compact = false, stacked = false, priority = false }: { variant?: Variant; className?: string; compact?: boolean; stacked?: boolean; priority?: boolean }) {
  const alt = "Sterling Grace Cleaning Services";
  if (compact) {
    return <Image src={SRC[variant].mark} alt={alt} width={MARK.w} height={MARK.h} priority={priority} className={cn("h-12 w-auto", className)} />;
  }
  if (stacked) {
    const color = variant === "white" ? "#FFFFFF" : "#073D26";
    return (
      <span className={cn("inline-flex flex-col items-center text-center", className)}>
        <Image src={SRC[variant].mark} alt="" width={MARK.w} height={MARK.h} priority={priority} className="h-12 w-auto" />
        <span className="mt-1 font-serif text-[20px] leading-none font-semibold tracking-[0.06em]" style={{ color }}>STERLING GRACE</span>
        <span className="mt-1 flex items-center gap-1.5 font-heading text-[9px] font-semibold tracking-[0.22em]" style={{ color }}>
          <span className="h-px w-3 bg-[#D4AF64]" aria-hidden />
          CLEANING SERVICES
          <span className="h-px w-3 bg-[#D4AF64]" aria-hidden />
        </span>
        <span className="sr-only">{alt}</span>
      </span>
    );
  }
  return <Image src={SRC[variant].full} alt={alt} width={FULL.w} height={FULL.h} priority={priority} className={cn("h-14 w-auto sm:h-[68px] lg:h-[74px]", className)} />;
}
