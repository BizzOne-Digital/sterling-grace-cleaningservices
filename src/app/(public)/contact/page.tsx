import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shared/page-hero";
import { ContactForm } from "@/components/contact/contact-form";
import { ServiceAreas } from "@/components/shared/service-areas";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { Reveal } from "@/components/animations/reveal";
import { toTelHref } from "@/lib/phone";
import { getPageContent, getSettings } from "@/services/content";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Sterling Grace Cleaning Services LLC. Call (501) 467-1479 or send us a message about your cleaning needs.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [c, faq, settings] = await Promise.all([getPageContent("contact"), getPageContent("faq"), getSettings()]);
  const tel = toTelHref(settings.phone);
  return (
    <>
      <PageHero title={c.heading} eyebrow="Contact Us" text={c.intro} image={c.heroImage} crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal className="space-y-6">
            <div className="rounded-[22px] bg-forest p-8 text-white shadow-lift">
              <h2 className="text-2xl font-extrabold text-white">Call Us Directly</h2>
              <p className="mt-2 text-white/80">The fastest way to discuss your cleaning needs.</p>
              <a href={tel} className="btn-light mt-6 w-full text-lg"><Phone className="h-5 w-5" aria-hidden />{settings.phone}</a>
            </div>
            {(settings.email || settings.address || settings.businessHours) && (
              <ul className="card space-y-4 p-7">
                {settings.email && <li className="flex gap-3"><Mail className="h-5 w-5 shrink-0 text-emerald" aria-hidden /><a href={`mailto:${settings.email}`} className="break-all hover:text-emerald">{settings.email}</a></li>}
                {settings.address && <li className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-emerald" aria-hidden />{settings.address}</li>}
                {settings.businessHours && <li className="flex gap-3 whitespace-pre-line"><Clock className="h-5 w-5 shrink-0 text-emerald" aria-hidden />{settings.businessHours}</li>}
              </ul>
            )}
            <div className="card p-7">
              <h2 className="text-xl font-extrabold">Ready to Book?</h2>
              <p className="mt-2 text-muted">Skip the back-and-forth and send an appointment request online.</p>
              <Link href="/booking" className="btn-primary mt-5"><CalendarDays className="h-5 w-5" aria-hidden />Book Appointment</Link>
            </div>
          </Reveal>
          <Reveal delay={0.1}><ContactForm /></Reveal>
        </div>
      </section>
      <ServiceAreas />
      <section className="bg-sage/60 py-20">
        <div className="container-x max-w-3xl">
          <Reveal className="mb-10"><SectionHeading eyebrow="FAQ" title="Before You Reach Out" /></Reveal>
          <FaqAccordion items={faq.items} />
        </div>
      </section>
    </>
  );
}
