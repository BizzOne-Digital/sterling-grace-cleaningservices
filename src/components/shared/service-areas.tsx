import Link from "next/link";
import { MapPin } from "lucide-react";
import { Reveal } from "@/components/animations/reveal";
import { SERVICE_AREA } from "@/config/site";

/** Where Sterling Grace operates. Text only, no map until a verified address exists. */
export function ServiceAreas({ tone = "light" }: { tone?: "light" | "sage" }) {
  return (
    <section className={tone === "sage" ? "bg-sage/60 py-16 sm:py-20" : "py-16 sm:py-20"} aria-labelledby="areas-title">
      <Reveal className="container-x">
        <div className="grid items-center gap-8 rounded-[24px] bg-forest p-8 text-white shadow-lift sm:p-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="mb-3 font-heading text-sm font-bold tracking-[0.16em] text-leaf uppercase">Service Areas</p>
            <h2 id="areas-title" className="text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight font-extrabold text-white">
              Proudly Serving the State of {SERVICE_AREA.state}
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-white/80">
              We bring care, quality, and attention to detail to homes and businesses in the communities we serve.
            </p>
          </div>
          <div>
            <ul className="grid grid-cols-2 gap-3">
              {SERVICE_AREA.cities.map((c) => (
                <li key={c} className="flex items-center gap-3 rounded-2xl bg-white/8 px-4 py-4 ring-1 ring-white/15">
                  <MapPin className="h-5 w-5 shrink-0 text-gold" aria-hidden />
                  <span className="font-heading font-bold">{c}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-white/70">
              Nearby and not sure we cover your area? <Link href="/contact" className="font-semibold text-white underline underline-offset-4">Contact us</Link>.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
