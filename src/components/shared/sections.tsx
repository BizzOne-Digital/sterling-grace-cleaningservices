import Link from "next/link";
import { ArrowRight, CalendarCheck, CalendarDays, ClipboardList, PhoneCall, ScanSearch, Sparkles, SlidersHorizontal, UserCheck } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { SafeImage } from "@/components/shared/safe-image";
import { SectionHeading } from "@/components/shared/page-hero";
import { toTelHref } from "@/lib/phone";
import { SITE } from "@/config/site";

export function TrustBanner() {
  const items = [
    { icon: ScanSearch, t: ["Attention to", "Every Detail"] },
    { icon: UserCheck, t: ["Professional", "Cleaning Approach"] },
    { icon: SlidersHorizontal, t: ["Tailored Cleaning", "Solutions"] },
  ];
  return (
    <section className="relative bg-forest text-white" aria-label="Our values">
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute -top-[39px] left-0 h-10 w-full" aria-hidden>
        <path d="M0 60 C 400 0, 1000 0, 1440 40 L1440 60 Z" fill="#073D26" />
      </svg>
      <div className="container-x flex flex-col items-center gap-8 py-10 lg:flex-row lg:justify-between">
        <ul className="grid w-full gap-6 sm:grid-cols-3 lg:w-auto lg:gap-0">
          {items.map((it) => (
            <li key={it.t[0]} className="flex items-center justify-center gap-3.5 sm:justify-start lg:border-r lg:border-white/25 lg:px-10 lg:first:pl-0 lg:last:border-0">
              <it.icon className="h-10 w-10 shrink-0 text-white" strokeWidth={1.4} aria-hidden />
              <span className="font-heading text-[16px] leading-tight font-semibold">{it.t[0]}<br />{it.t[1]}</span>
            </li>
          ))}
        </ul>
        <p className="relative font-script text-[clamp(2.4rem,4vw,3.3rem)] leading-none text-white lg:whitespace-nowrap">
          Let Us Handle the Mess!
          <svg viewBox="0 0 200 12" className="absolute -bottom-2 left-1/4 h-3 w-1/2 text-leaf" aria-hidden><path d="M2 9 C 60 2, 140 2, 198 6" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
        </p>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    { n: "01", icon: ClipboardList, t: "Request a Service", d: "Choose your cleaning needs and submit an appointment request.", href: "/booking", cta: "Request now" },
    { n: "02", icon: PhoneCall, t: "Receive Confirmation", d: "We contact you to discuss your requirements, pricing, and availability.", href: toTelHref(SITE.phone), cta: `Call ${SITE.phone}` },
    { n: "03", icon: Sparkles, t: "Enjoy Your Clean Space", d: "Receive your scheduled cleaning service based on the agreed arrangements.", href: "/services", cta: "View services" },
  ];
  return (
    <section className="bg-ivory py-20 sm:py-24" aria-labelledby="how-title">
      <div className="container-x">
        <Reveal><div id="how-title"><SectionHeading eyebrow="How It Works" title="Booking a Clean Is Simple" /></div></Reveal>
        <Stagger className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8" gap={0.12}>
          <div className="absolute top-10 right-[16%] left-[16%] hidden border-t-2 border-dashed border-leaf/60 md:block" aria-hidden />
          {steps.map((s) => (
            <StaggerItem key={s.n} className="relative text-center">
              {/* Whole step is a link so the button-like circle actually responds to taps. */}
              <a href={s.href} className="group block rounded-[20px] p-3 transition hover:bg-sage/50">
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-forest text-white shadow-lift ring-8 ring-ivory transition duration-300 group-hover:-translate-y-1 group-hover:bg-emerald group-active:scale-95">
                  <s.icon className="h-8 w-8" strokeWidth={1.6} aria-hidden />
                  <span className="absolute -top-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-leaf font-heading text-xs font-extrabold text-deep">{s.n}</span>
                </div>
                <h3 className="mt-6 text-xl font-bold">{s.t}</h3>
                <p className="mx-auto mt-2 max-w-xs leading-relaxed text-muted">{s.d}</p>
                <span className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-heading font-bold text-emerald">
                  {s.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </a>
            </StaggerItem>
          ))}
        </Stagger>
        <div className="mt-12 text-center">
          <Link href="/booking" className="btn-primary"><CalendarCheck className="h-5 w-5" aria-hidden />Book Your Cleaning</Link>
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ heading, text, image, phone }: { heading: string; text: string; image: string; phone: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-deep pt-20 pb-28 text-white sm:pt-24 sm:pb-32">
      <SafeImage src={image} alt="" fill sizes="100vw" className="-z-10 object-cover object-[70%_center] opacity-30" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep via-forest/90 to-emerald/60" />
      <Reveal className="container-x max-w-3xl text-center">
        <h2 className="text-[clamp(2rem,4.4vw,3.25rem)] leading-tight font-extrabold text-white">{heading}</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">{text}</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/booking" className="btn-light"><CalendarDays className="h-5 w-5" aria-hidden />Book an Appointment</Link>
          <a href={toTelHref(phone)} className="btn-ghost-light"><PhoneCall className="h-5 w-5" aria-hidden />Call {phone}</a>
        </div>
      </Reveal>
    </section>
  );
}
