import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shared/page-hero";
import { ServiceImageCards } from "@/components/services/service-cards";
import { ServicePackages } from "@/components/services/service-packages";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { FinalCta, HowItWorks } from "@/components/shared/sections";
import { JsonLd } from "@/components/shared/json-ld";
import { Reveal } from "@/components/animations/reveal";
import { SITE } from "@/config/site";
import { getPageContent, getServices, getSettings } from "@/services/content";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Cleaning Services",
  description: "Residential, commercial, deep, move-in / move-out, post-construction, and custom cleaning from Sterling Grace Cleaning Services LLC.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [services, faq, home, settings] = await Promise.all([getServices(), getPageContent("faq"), getPageContent("home"), getSettings()]);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: services.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: { "@type": "Service", name: s.title, description: s.shortDescription, url: `${SITE.url}/services/${s.slug}`, provider: { "@type": "Organization", name: settings.businessName } },
          })),
        }}
      />
      <PageHero
        title="Cleaning Services Tailored to Your Space"
        eyebrow="Our Services"
        text="Explore our residential and commercial cleaning services, then request an appointment or a personalized quote."
        image={home.heroImage}
        crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
      />
      <section className="py-20 sm:py-24">
        <div className="container-x">
          <Reveal className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading center={false} eyebrow="What We Offer" title="Choose the Right Clean" text="Every service can be adjusted to your property and priorities. Not sure which one fits? Request a quote and we will help." />
            <Link href="/booking" className="btn-primary shrink-0"><FileText className="h-5 w-5" aria-hidden />Request a Quote</Link>
          </Reveal>
          <ServiceImageCards services={services} showBook />
        </div>
      </section>
      <div className="bg-sage/60"><ServicePackages /></div>
      <HowItWorks />
      <section className="bg-sage/60 py-20">
        <div className="container-x max-w-3xl">
          <Reveal className="mb-10"><SectionHeading eyebrow="FAQ" title="Questions About Our Services" /></Reveal>
          <FaqAccordion items={faq.items} />
        </div>
      </section>
      <FinalCta heading={home.ctaHeading} text={home.ctaText} image={home.ctaImage} phone={settings.phone} />
    </>
  );
}
