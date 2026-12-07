import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SafeImage } from "@/components/shared/safe-image";
import { Wave } from "@/components/shared/icons";

/** Inner-page hero with breadcrumb, photographic background and curved bottom edge. */
export function PageHero({ title, eyebrow, text, image, crumbs }: { title: string; eyebrow?: string; text?: string; image: string; crumbs: { label: string; href?: string }[] }) {
  return (
    <section className="relative isolate overflow-hidden bg-forest">
      <SafeImage src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover object-[70%_30%] opacity-45" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep via-forest/90 to-forest/40" />
      <div className="container-x pt-16 pb-28 sm:pt-20 sm:pb-32">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/75">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden />}
                {c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span aria-current="page" className="text-leaf">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="mb-3 font-heading text-sm font-semibold tracking-[0.16em] text-leaf uppercase">{eyebrow}</p>}
        <h1 className="max-w-3xl text-[clamp(2.2rem,5vw,3.75rem)] leading-[1.05] font-extrabold text-white">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{text}</p>}
      </div>
      <Wave className="absolute bottom-[-1px] left-0 h-14 w-full text-ivory sm:h-20" />
    </section>
  );
}

export function SectionHeading({ eyebrow, title, text, center = true, light = false }: { eyebrow?: string; title: string; text?: string; center?: boolean; light?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className={`mb-3 font-heading text-sm font-bold tracking-[0.16em] uppercase ${light ? "text-leaf" : "text-emerald"}`}>{eyebrow}</p>}
      <h2 className={`section-title ${light ? "text-white" : ""}`}>{title}</h2>
      {text && <p className={`mt-4 text-[17px] leading-relaxed ${light ? "text-white/80" : "text-muted"}`}>{text}</p>}
    </div>
  );
}
