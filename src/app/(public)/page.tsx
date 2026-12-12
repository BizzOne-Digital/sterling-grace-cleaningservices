import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, HeartHandshake, ScanSearch, Shirt, SlidersHorizontal } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { GalleryGrid } from "@/components/home/gallery-grid";
import { QuickServiceCards, ServiceImageCards } from "@/components/services/service-cards";
import { ServicePackages } from "@/components/services/service-packages";
import { FinalCta, HowItWorks, TrustBanner } from "@/components/shared/sections";
import { ServiceAreas } from "@/components/shared/service-areas";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { SectionHeading } from "@/components/shared/page-hero";
import { SafeImage } from "@/components/shared/safe-image";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { TestimonialCards } from "@/components/testimonials/testimonial-cards";
import { IMG } from "@/config/site";
import { getApprovedTestimonials, getGallery, getPageContent, getServices, getSettings } from "@/services/content";

export const revalidate = 3600;

const why = [
  { icon: ScanSearch, t: "Detail-Oriented Cleaning", d: "We pay close attention to the surfaces, corners, and finishes that make a space feel truly clean." },
  { icon: SlidersHorizontal, t: "Personalized Solutions", d: "Every request is planned around your property, priorities, and schedule." },
  { icon: Shirt, t: "Professional Presentation", d: "Our team arrives in branded uniforms, ready to work with care and respect for your space." },
  { icon: HeartHandshake, t: "Customer-Focused Service", d: "We listen first, communicate clearly, and confirm the details before every appointment." },
];

export default async function HomePage() {
  const [c, services, gallery, testimonials, faq, settings] = await Promise.all([
    getPageContent("home"),
    getServices(),
    getGallery(),
    getApprovedTestimonials(),
    getPageContent("faq"),
    getSettings(),
  ]);
  const { featureSettings } = settings;

  return (
    <>
      <Hero
        eyebrow={c.heroEyebrow}
        line1={c.heroHeadingLine1}
        line2={c.heroHeadingLine2}
        description={c.heroDescription}
        image={c.heroImage}
        imageMobile={c.heroImageMobile}
        primaryCta={c.primaryCta}
        secondaryCta={c.secondaryCta}
      />

      {/* Quick services */}
      <section className="relative bg-sage pt-8 pb-24 sm:pt-10" aria-labelledby="services-title">
        <Image src={IMG.plant} alt="" width={220} height={351} className="pointer-events-none absolute bottom-10 left-0 hidden h-auto w-[150px] opacity-95 2xl:block" aria-hidden />
        <div className="container-x">
          <Reveal className="mb-10 text-center">
            <h2 id="services-title" className="flex items-center justify-center gap-4 text-[clamp(2rem,3.6vw,2.6rem)] font-extrabold">
              <span className="hidden h-px w-24 bg-emerald/60 sm:block" aria-hidden />
              {c.servicesHeading}
              <span className="hidden h-px w-24 bg-emerald/60 sm:block" aria-hidden />
            </h2>
            <p className="mt-2 text-muted">{c.servicesSubheading}</p>
          </Reveal>
          <QuickServiceCards services={services} />
        </div>
      </section>

      <TrustBanner />

      {/* About preview */}
      <section className="py-20 sm:py-28" aria-labelledby="about-title">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="absolute -bottom-5 -left-5 h-[85%] w-[85%] rounded-[28px] bg-sage" aria-hidden />
            <div className="absolute -top-5 -right-3 h-28 w-28 rounded-full border-[10px] border-leaf/25" aria-hidden />
            <div className="relative aspect-[5/4] overflow-hidden rounded-[24px] shadow-lift">
              <SafeImage src={c.aboutImage} alt="Sterling Grace cleaning professionals working in a bright modern home" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-[30%_center]" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mb-3 font-heading text-sm font-bold tracking-[0.16em] text-emerald uppercase">About Sterling Grace</p>
            <h2 id="about-title" className="section-title">{c.aboutHeading}</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-muted">{c.aboutText}</p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {["Residential and commercial solutions", "Attention to cleaning details", "Personalized service requests", "Convenient appointment inquiries"].map((f) => (
                <li key={f} className="flex items-start gap-2.5 font-medium text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/about" className="btn-primary group mt-9">
              Discover Our Story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Featured services */}
      <section className="bg-sage/60 py-20 sm:py-24" aria-labelledby="featured-title">
        <div className="container-x">
          <Reveal className="mb-12"><div id="featured-title"><SectionHeading eyebrow="What We Offer" title="Cleaning Services for Every Space" text="Choose the service that fits your property, or ask us to build a custom plan around your needs." /></div></Reveal>
          <ServiceImageCards services={services} />
        </div>
      </section>

      <ServicePackages />

      {/* Why choose */}
      <section className="py-20 sm:py-28" aria-labelledby="why-title">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Reveal>
              <p className="mb-3 font-heading text-sm font-bold tracking-[0.16em] text-emerald uppercase">Why Choose Sterling Grace?</p>
              <h2 id="why-title" className="section-title max-w-xl">{c.whyHeading}</h2>
            </Reveal>
            <Stagger className="mt-10 grid gap-5 sm:grid-cols-2">
              {why.map((w) => (
                <StaggerItem key={w.t}>
                  <div className="group h-full rounded-[20px] border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-leaf/50 hover:shadow-soft">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage text-emerald transition group-hover:bg-forest group-hover:text-white">
                      <w.icon className="h-6 w-6" strokeWidth={1.6} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-lg font-bold">{w.t}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{w.d}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <Reveal delay={0.1} className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] shadow-lift">
              <SafeImage src={c.whyImage} alt="Bright, freshly cleaned living room" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 left-6 right-6 rounded-2xl bg-forest p-5 text-white shadow-lift sm:left-auto sm:w-72">
              <p className="font-script text-3xl leading-none">Service with Grace</p>
              <p className="mt-2 text-sm text-white/80">Thoughtful cleaning for homes and businesses.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <HowItWorks />

      <ServiceAreas />

      {featureSettings.showGallery && gallery.length > 0 && (
        <section className="bg-white py-20 sm:py-24" aria-labelledby="work-title">
          <div className="container-x">
            <Reveal className="mb-12"><div id="work-title"><SectionHeading eyebrow="Our Work" title="Cleaning in Action" text="A look at the care and detail we bring to every space." /></div></Reveal>
            <GalleryGrid items={gallery} />
          </div>
        </section>
      )}

      {featureSettings.showTestimonials && (
        <section className="py-20 sm:py-24" aria-labelledby="reviews-title">
          <div className="container-x">
            <Reveal className="mb-12"><div id="reviews-title"><SectionHeading eyebrow="Testimonials" title="What Our Customers Say" /></div></Reveal>
            {testimonials.length > 0 ? (
              <>
                <TestimonialCards items={testimonials.slice(0, 3)} />
                <div className="mt-10 text-center"><Link href="/testimonials" className="btn-outline">Read All Reviews</Link></div>
              </>
            ) : (
              <Reveal className="mx-auto max-w-xl rounded-[20px] border border-line bg-white p-8 text-center shadow-soft">
                <p className="text-lg text-ink">Have you worked with Sterling Grace? We would love to hear about your experience.</p>
                <Link href="/testimonials#share" className="btn-primary mt-6">Share Your Feedback</Link>
              </Reveal>
            )}
          </div>
        </section>
      )}

      <section className="bg-sage/60 py-20 sm:py-24" aria-labelledby="faq-title">
        <div className="container-x max-w-3xl">
          <Reveal className="mb-10"><div id="faq-title"><SectionHeading eyebrow="FAQ" title="Frequently Asked Questions" /></div></Reveal>
          <FaqAccordion items={faq.items} />
        </div>
      </section>

      <FinalCta heading={c.ctaHeading} text={c.ctaText} image={c.ctaImage} phone={settings.phone} />
    </>
  );
}
