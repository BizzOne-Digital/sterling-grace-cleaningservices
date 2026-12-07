import { Box, Building2, HardHat, Home, Settings2, Sparkles, type LucideProps } from "lucide-react";
import type { ServiceIcon as IconName } from "@/config/site";

const map = { home: Home, building: Building2, sparkles: Sparkles, box: Box, hardhat: HardHat, settings: Settings2 };

export function ServiceIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = map[name] ?? Sparkles;
  return <Icon strokeWidth={1.6} aria-hidden {...props} />;
}

/** Curved green brush-stroke underline used beneath "Guaranteed". */
export function Swoosh({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 24" className={className} aria-hidden preserveAspectRatio="none">
      <path d="M4 18 C 90 6, 220 2, 356 8 C 250 9, 120 13, 6 22 Z" fill="currentColor" />
    </svg>
  );
}

export function Wave({ className, flip = false, fill = "currentColor" }: { className?: string; flip?: boolean; fill?: string }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={className} aria-hidden style={flip ? { transform: "scaleY(-1)" } : undefined}>
      <path d="M0 80 C 320 140, 620 10, 980 40 C 1180 56, 1320 30, 1440 0 L1440 120 L0 120 Z" fill={fill} />
    </svg>
  );
}
