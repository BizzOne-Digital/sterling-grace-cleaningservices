import type { Metadata } from "next";
import { CalendarX, ClipboardList, Phone, PhoneCall, Sparkles } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { SafeImage } from "@/components/shared/safe-image";
import { BookingForm } from "@/components/booking/booking-form";
import { toTelHref } from "@/lib/phone";
import { getPageContent, getServices, getSettings } from "@/services/content";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description: "Request a residential or commercial cleaning appointment with Sterling Grace Cleaning Services LLC.",
  alternates: { canonical: "/booking" },
};

export default async function BookingPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [{ service }, services, settings, home] = await Promise.all([searchParams, getServices(), getSettings(), getPageContent("home")]);
  const preselected = services.find((s) => s.slug === service)?.title;
  const tel = toTelHref(settings.phone);

  return (
    <>
      <PageHero title="Book Your Cleaning Appointment" eyebrow="Appointment Request" text="Tell us about your space and preferred schedule. We will contact you to confirm availability and pricing." image={home.heroImage} crumbs={[{ label: "Home", href: "/" }, { label: "Booking" }]} />
      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            {settings.bookingSettings.acceptingBookings ? (
              <BookingForm services={services.map((s) => ({ title: s.title, slug: s.slug }))} timeSlots={settings.bookingSettings.timeSlots} initialService={preselected} />
            ) : (
              <div className="card p-10 text-center">
                <CalendarX className="mx-auto h-12 w-12 text-emerald" aria-hidden />
                <h2 className="mt-4 text-2xl font-extrabold">Online Requests Are Paused</h2>
                <p className="mt-3 text-muted">We are not accepting online appointment requests right now. Please call us to discuss your cleaning needs.</p>
                <a href={tel} className="btn-primary mt-6"><Phone className="h-5 w-5" aria-hidden />Call {settings.phone}</a>
              </div>
            )}
          </div>
          <aside className="space-y-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] shadow-lift">
              <SafeImage src={home.heroImageMobile} alt="Sterling Grace cleaning professional wiping a countertop" fill sizes="(max-width: 1024px) 100vw, 35vw" className="object-cover object-top" />
            </div>
            <div className="card p-7">
              <h2 className="text-xl font-extrabold">What Happens Next</h2>
              <ol className="mt-5 space-y-5">
                {[
                  { icon: ClipboardList, t: "We review your request", d: "Your details are saved securely and reviewed by our team." },
                  { icon: PhoneCall, t: "We contact you", d: "We confirm the scope, pricing, and an available time." },
                  { icon: Sparkles, t: "Your space gets cleaned", d: "Your appointment goes ahead as agreed." },
                ].map((s, i) => (
                  <li key={s.t} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest font-heading text-sm font-bold text-white">{i + 1}</span>
                    <span><span className="block font-heading font-bold text-forest">{s.t}</span><span className="text-[15px] text-muted">{s.d}</span></span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-[22px] bg-forest p-7 text-white">
              <h2 className="text-xl font-extrabold text-white">Prefer to Talk?</h2>
              <p className="mt-2 text-white/80">Call us to discuss your cleaning needs or ask a question before booking.</p>
              <a href={tel} className="btn-light mt-5 w-full"><Phone className="h-5 w-5" aria-hidden />{settings.phone}</a>
              <p className="mt-4 text-sm text-white/70">Submitting a request does not confirm a booking. No payment is taken online.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
