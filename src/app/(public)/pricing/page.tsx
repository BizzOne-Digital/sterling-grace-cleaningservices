import type { Metadata } from "next";
import Link from "next/link";
import { Building2, CalendarRange, Home, Maximize, Phone, ListChecks, Settings2, Sparkles, FileText } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shared/page-hero";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { toTelHref } from "@/lib/phone";
import { getPageContent, getSettings } from "@/services/content";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Pricing",
  description: "Request a personalized cleaning quote from Sterling Grace Cleaning Services LLC based on your property and cleaning needs.",
  alternates: { canonical: "/pricing" },
};

const factors = [
  { icon: Home, t: "Property type" },
  { icon: Maximize, t: "Property size" },
  { icon: ListChecks, t: "Cleaning requirements" },
  { icon: CalendarRange, t: "Service frequency" },
  { icon: Sparkles, t: "Special cleaning requests" },
];

const quotes = [
  { icon: Home, t: "Residential Cleaning", slug: "residential-cleaning", d: "Homes, apartments, and living spaces of every size." },
  { icon: Building2, t: "Commercial Cleaning", slug: "commercial-cleaning", d: "Offices, workplaces, and customer-facing spaces." },
  { icon: Settings2, t: "Custom Cleaning", slug: "custom-cleaning-solutions", d: "A plan built around your specific property and priorities." },
];

export default async function PricingPage() {
  const [c, faq, home, settings] = await Promise.all([getPageContent("pricing"), getPageContent("faq"), getPageContent("home"), getSettings()]);
  const tel = toTelHref(settings.phone);
  return (
    <>
      <PageHero title={c.heading} eyebrow="Pricing" text={c.intro} image={home.heroImage} crumbs={[{ label: "Home", href: "/" }, { label: "Pricing" }]} />

      <section className="py-20 sm:py-24">
        <div className="container-x">
          <Reveal className="mb-12"><SectionHeading eyebrow="Personalized Quotes" title="Request a Quote for Your Space" /></Reveal>
          <Stagger className="grid gap-6 md:grid-cols-3">
            {quotes.map((q, i) => (
              <StaggerItem key={q.t} className="h-full">
                <div className={`flex h-full flex-col rounded-[22px] border p-8 shadow-soft transition hover:-translate-y-1 hover:shadow-lift ${i === 1 ? "border-forest bg-forest text-white" : "border-line bg-white"}`}>
                  <q.icon className={`h-10 w-10 ${i === 1 ? "text-leaf" : "text-emerald"}`} strokeWidth={1.5} aria-hidden />
                  <h3 className={`mt-5 text-xl font-bold ${i === 1 ? "text-white" : ""}`}>{q.t}</h3>
                  <p className={`mt-2 ${i === 1 ? "text-white/80" : "text-muted"}`}>{q.d}</p>
                  <div className={`my-7 border-y py-5 ${i === 1 ? "border-white/20" : "border-line"}`}>
                    <p className={`font-heading text-2xl font-extrabold ${i === 1 ? "text-white" : "text-forest"}`}>Personalized Quote</p>
                    <p className={i === 1 ? "text-white/75" : "text-muted"}>Contact us for pricing.</p>
                  </div>
                  <div className="mt-auto space-y-3">
                    <Link href={`/booking?service=${q.slug}`} className={`${i === 1 ? "btn-light" : "btn-primary"} w-full`}><FileText className="h-5 w-5" aria-hidden />Request a Quote</Link>
                    <a href={tel} className={`${i === 1 ? "btn-ghost-light" : "btn-outline"} w-full`}><Phone className="h-5 w-5" aria-hidden />Call for Pricing</a>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="bg-sage/60 py-20">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading center={false} eyebrow="How Pricing Works" title="What Affects Your Quote" text="Every property is different, so we price each cleaning individually. These are the main factors we consider." />
          </Reveal>
          <Stagger className="grid gap-3 sm:grid-cols-2">
            {factors.map((f) => (
              <StaggerItem key={f.t}>
                <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-soft">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sage text-emerald"><f.icon className="h-6 w-6" strokeWidth={1.6} aria-hidden /></span>
                  <span className="font-heading font-bold text-forest">{f.t}</span>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="py-20">
        <div className="container-x max-w-3xl">
          <Reveal className="mb-10"><SectionHeading eyebrow="FAQ" title="Common Questions" /></Reveal>
          <FaqAccordion items={faq.items} />
        </div>
      </section>
    </>
  );
}
