import { cn } from "@/lib/utils";

type Variant = "green" | "white";

const COLORS: Record<Variant, { mark: string; text: string; rule: string }> = {
  green: { mark: "#073D26", text: "#073D26", rule: "#D4AF64" },
  white: { mark: "#FFFFFF", text: "#FFFFFF", rule: "#D4AF64" },
};

/** Client-approved monogram: the letters "SG" only, no extra graphics. */
export function Monogram({ variant = "green", className }: { variant?: Variant; className?: string }) {
  return (
    <span aria-hidden className={cn("font-serif leading-none font-semibold tracking-[-0.04em]", className)} style={{ color: COLORS[variant].mark }}>
      SG
    </span>
  );
}

function Name({ variant, center = false, small = false }: { variant: Variant; center?: boolean; small?: boolean }) {
  const c = COLORS[variant];
  return (
    <span className={cn("flex flex-col leading-none", center && "items-center")}>
      <span className={cn("font-serif font-semibold tracking-[0.05em] whitespace-nowrap", small ? "text-[20px]" : "text-[22px] sm:text-[27px]")} style={{ color: c.text }}>
        STERLING GRACE
      </span>
      <span className={cn("mt-1 flex items-center gap-1.5 font-heading font-semibold tracking-[0.22em] whitespace-nowrap", small ? "text-[9px]" : "text-[9.5px] sm:text-[11px]")} style={{ color: c.text }}>
        <span className="h-px w-3" style={{ background: c.rule }} aria-hidden />
        CLEANING SERVICES
        <span className="h-px w-3" style={{ background: c.rule }} aria-hidden />
      </span>
    </span>
  );
}

/**
 * default: SG beside the name. compact: SG only.
 * stacked: SG centered above the name (mobile header).
 */
export function Logo({ variant = "green", className, compact = false, stacked = false }: { variant?: Variant; className?: string; compact?: boolean; stacked?: boolean; priority?: boolean }) {
  const label = "Sterling Grace Cleaning Services";
  if (compact) {
    return (
      <span className={cn("inline-flex", className)} role="img" aria-label={label}>
        <Monogram variant={variant} className="text-[44px]" />
      </span>
    );
  }
  if (stacked) {
    return (
      <span className={cn("inline-flex flex-col items-center text-center", className)} role="img" aria-label={label}>
        <Monogram variant={variant} className="text-[46px]" />
        <span className="mt-1"><Name variant={variant} center small /></span>
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-3", className)} role="img" aria-label={label}>
      <Monogram variant={variant} className="text-[48px] sm:text-[56px]" />
      <span className="h-10 w-px sm:h-12" style={{ background: COLORS[variant].rule }} aria-hidden />
      <Name variant={variant} />
    </span>
  );
}
