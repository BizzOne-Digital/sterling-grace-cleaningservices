import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/animations/reveal";
import { ServiceIcon } from "@/components/shared/icons";
import { SafeImage } from "@/components/shared/safe-image";
import type { ServiceItem } from "@/types";

/** Compact icon cards (homepage quick services row). */
export function QuickServiceCards({ services }: { services: ServiceItem[] }) {
  return (
    <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6" gap={0.06}>
      {services.map((s) => (
        <StaggerItem key={s.slug}>
          <Link
            href={`/services/${s.slug}`}
            className="group relative flex h-full min-h-[132px] flex-col items-center justify-center gap-3 overflow-hidden rounded-[20px] border border-white bg-ivory px-3 py-6 text-center shadow-soft transition duration-300 hover:-translate-y-1.5 hover:shadow-lift"
          >
            <ServiceIcon name={s.icon} className="h-9 w-9 text-forest transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:text-emerald" />
            <span className="font-heading text-[15px] leading-snug font-bold text-ink sm:text-base">{s.title}</span>
            <span className="absolute inset-x-6 bottom-0 h-[3px] origin-center scale-x-0 rounded-full bg-emerald transition-transform duration-300 group-hover:scale-x-100" aria-hidden />
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/** Image-led service cards (featured grid + services page). */
export function ServiceImageCards({ services, showBook = false }: { services: ServiceItem[]; showBook?: boolean }) {
  return (
    <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s) => (
        <StaggerItem key={s.slug} className="h-full">
          <article className="group card flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
            <div className="relative aspect-[16/10] overflow-hidden bg-sage">
              <SafeImage src={s.image} alt={`${s.title} service`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute bottom-0 left-6 flex h-14 w-14 translate-y-1/2 items-center justify-center rounded-2xl bg-forest text-white shadow-lift">
                <ServiceIcon name={s.icon} className="h-7 w-7" />
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6 pt-10">
              <h3 className="text-xl font-bold">{s.title}</h3>
              <p className="mt-2.5 leading-relaxed text-muted">{s.shortDescription}</p>
              {s.features.length > 0 && (
                <ul className="mt-4 space-y-2" aria-label={`${s.title} includes`}>
                  {s.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[15px] font-medium text-ink">
                      <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex-1" />
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href={`/services/${s.slug}`} className="inline-flex min-h-11 items-center gap-1.5 font-heading font-bold text-emerald" aria-label={`Learn more about ${s.title}`}>
                  Learn More <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
                {showBook && (
                  <Link href={`/booking?service=${s.slug}`} className="inline-flex min-h-11 items-center font-heading font-bold text-forest underline-offset-4 hover:underline">
                    Book This Service
                  </Link>
                )}
              </div>
            </div>
          </article>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
