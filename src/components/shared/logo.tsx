import { cn } from "@/lib/utils";

type Variant = "green" | "white" | "gold";

const palette: Record<Variant, { mark: string; leaf: string; text: string; sub: string }> = {
  green: { mark: "#073D26", leaf: "#78B83F", text: "#073D26", sub: "#17241D" },
  white: { mark: "#FFFFFF", leaf: "#A9D67A", text: "#FFFFFF", sub: "#EAF3E8" },
  gold: { mark: "#D4AF64", leaf: "#D4AF64", text: "#D4AF64", sub: "#D4AF64" },
};

/** Intertwined SG monogram with a leaf passing through the letters. */
export function Monogram({ variant = "green", className }: { variant?: Variant; className?: string }) {
  const c = palette[variant];
  return (
    <svg viewBox="0 0 120 100" className={className} role="img" aria-label="SG monogram">
      <text x="6" y="74" fontFamily="var(--font-cormorant), Georgia, serif" fontSize="86" fontWeight="600" fill={c.mark}>S</text>
      <text x="42" y="92" fontFamily="var(--font-cormorant), Georgia, serif" fontSize="86" fontWeight="600" fill={c.mark}>G</text>
      <path d="M18 80 C 40 58, 70 50, 104 46 C 86 60, 60 74, 18 80 Z" fill={c.leaf} />
      <path d="M22 78 C 50 64, 76 54, 102 47" stroke={variant === "white" ? "#073D26" : "#FFFFFF"} strokeOpacity="0.55" strokeWidth="1.4" fill="none" />
    </svg>
  );
}

export function Logo({ variant = "green", className, compact = false, stacked = false }: { variant?: Variant; className?: string; compact?: boolean; stacked?: boolean }) {
  const c = palette[variant];
  if (stacked) {
    // Monogram centered above the name (client-requested mobile layout).
    return (
      <span className={cn("inline-flex flex-col items-center text-center", className)}>
        <Monogram variant={variant} className="h-11 w-auto" />
        <span className="mt-1 font-serif text-[20px] leading-none font-semibold tracking-[0.06em]" style={{ color: c.text }}>STERLING GRACE</span>
        <span className="mt-1 flex items-center gap-1.5 font-heading text-[9px] font-semibold tracking-[0.22em]" style={{ color: c.sub }}>
          <span className="h-px w-3 bg-current" aria-hidden />
          CLEANING SERVICES
          <span className="h-px w-3 bg-current" aria-hidden />
        </span>
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Monogram variant={variant} className="h-12 w-auto shrink-0 sm:h-14" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-[22px] font-semibold tracking-[0.04em] sm:text-[27px]" style={{ color: c.text }}>
            STERLING GRACE
          </span>
          <span className="mt-1 flex items-center gap-1.5 font-heading text-[9.5px] font-semibold tracking-[0.22em] sm:text-[11px]" style={{ color: c.sub }}>
            <span className="h-px w-3 bg-current" aria-hidden />
            CLEANING SERVICES
            <span className="h-px w-3 bg-current" aria-hidden />
          </span>
        </span>
      )}
    </span>
  );
}
