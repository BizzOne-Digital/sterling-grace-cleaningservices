import type { Metadata } from "next";
import { Building2, CheckCircle2, Compass, Eye, Home, ScanSearch, Shirt, SlidersHorizontal, HeartHandshake } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shared/page-hero";
import { SafeImage } from "@/components/shared/safe-image";
import { FinalCta, TrustBanner } from "@/components/shared/sections";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { getPageContent, getSettings } from "@/services/content";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Sterling Grace Cleaning Services LLC, our mission, and our approach to residential and commercial cleaning.",
  alternates: { canonical: "/about" },
};

const values = [
  { icon: ScanSearch, t: "Attention to Detail", d: "We focus on the finishing touches that make a space feel cared for." },
  { icon: Shirt, t: "Professional Presentation", d: "Branded uniforms and a respectful, organized approach in every space." },
  { icon: SlidersHorizontal, t: "Tailored Solutions", d: "Cleaning plans shaped around each customer's property and priorities." },
  { icon: HeartHandshake, t: "Clear Communication", d: "We confirm details, availability, and pricing before every appointment." },
];

export default async function AboutPage() {
  const [c, home, settings] = await Promise.all([getPageContent("about"), getPageContent("home"), getSettings()]);
  return (
    <>
      <PageHero title={c.heading} eyebrow="Our Story" image={c.heroImage} crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]} />

      <section className="py-20 sm:py-24">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="mb-3 font-heading text-sm font-bold tracking-[0.16em] text-emerald uppercase">Who We Are</p>
            <h2 className="section-title">Thoughtful Cleaning for Homes and Businesses</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-muted">{c.intro}</p>
            <ul className="mt-7 space-y-3">
              {["Residential and commercial cleaning", "Personalized cleaning requests", "Convenient appointment inquiries"].map((f) => (
                <li key={f} className="flex items-center gap-2.5 font-medium"><CheckCircle2 className="h-5 w-5 text-emerald" aria-hidden />{f}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <div className="absolute -right-4 -bottom-4 h-full w-full rounded-[28px] bg-sage" aria-hidden />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] shadow-lift">
              <SafeImage src={c.image} alt="Sterling Grace cleaning professional cleaning shower glass" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-top" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-sage/60 py-20">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[{ icon: Compass, t: "Our Mission", d: c.mission }, { icon: Eye, t: "Our Vision", d: c.vision }].map((m, i) => (
            <Reveal key={m.t} delay={i * 0.1} className="card p-8 sm:p-10">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-white"><m.icon className="h-7 w-7" strokeWidth={1.6} aria-hidden /></span>
              <h2 className="mt-5 text-2xl font-extrabold">{m.t}</h2>
              <p className="mt-3 text-[17px] leading-relaxed text-muted">{m.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-x">
          <Reveal className="mb-12"><SectionHeading eyebrow="Our Values" title="What Guides Our Work" /></Reveal>
          <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <StaggerItem key={v.t}>
                <div className="h-full rounded-[20px] border border-line bg-white p-6 text-center transition hover:-translate-y-1 hover:shadow-soft">
                  <v.icon className="mx-auto h-10 w-10 text-emerald" strokeWidth={1.5} aria-hidden />
                  <h3 className="mt-4 text-lg font-bold">{v.t}</h3>
                  <p className="mt-2 text-[15px] text-muted">{v.d}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[
            { icon: Home, t: "Residential Cleaning", d: "From routine upkeep to deep cleaning and move-in or move-out preparation, we help keep homes fresh, comfortable, and welcoming." },
            { icon: Building2, t: "Commercial Cleaning", d: "We help businesses maintain clean, professional spaces for employees, customers, and visitors, with scheduling discussed around operations." },
          ].map((s, i) => (
            <Reveal key={s.t} delay={i * 0.1} className="flex gap-5 rounded-[20px] bg-forest p-8 text-white">
              <s.icon className="h-10 w-10 shrink-0 text-leaf" strokeWidth={1.5} aria-hidden />
              <div>
                <h3 className="text-xl font-bold text-white">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-white/80">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <TrustBanner />
      <FinalCta heading={home.ctaHeading} text={home.ctaText} image={home.ctaImage} phone={settings.phone} />
    </>
  );
}
