import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CheckCircle2, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { SafeImage } from "@/components/shared/safe-image";
import { ServiceIcon } from "@/components/shared/icons";
import { JsonLd } from "@/components/shared/json-ld";
import { Reveal } from "@/components/animations/reveal";
import { HowItWorks } from "@/components/shared/sections";
import { SITE } from "@/config/site";
import { toTelHref } from "@/lib/phone";
import { getServiceBySlug, getServices, getSettings } from "@/services/content";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await getServiceBySlug((await params).slug);
  if (!s) return { title: "Service Not Found" };
  return {
    title: s.seoTitle || s.title,
    description: s.seoDescription || s.shortDescription,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { images: s.image ? [{ url: s.image }] : undefined },
  };
}

export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [service, all, settings] = await Promise.all([getServiceBySlug(slug), getServices(), getSettings()]);
  if (!service) notFound();
  const others = all.filter((s) => s.slug !== slug);

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: service.title, description: service.description, url: `${SITE.url}/services/${service.slug}`, provider: { "@type": "Organization", name: settings.businessName, telephone: settings.phone } }} />
      <PageHero title={service.title} eyebrow="Cleaning Service" text={service.shortDescription} image={service.image} crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: service.title }]} />
      <section className="py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[24px] shadow-lift">
              <SafeImage src={service.image} alt={`${service.title} service`} fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
            </div>
            <h2 className="mt-10 section-title">About This Service</h2>
            <p className="mt-4 text-[17px] leading-relaxed whitespace-pre-line text-muted">{service.description}</p>
            {service.features.length > 0 && (
              <>
                <h3 className="mt-10 text-2xl font-bold">Cleaning Scope</h3>
                <p className="mt-2 text-muted">Typical areas we can include. Final scope is confirmed with you before your appointment.</p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {service.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 rounded-xl bg-sage/70 px-4 py-3 font-medium"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden />{f}</li>
                  ))}
                </ul>
              </>
            )}
          </Reveal>
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[22px] bg-forest p-8 text-white shadow-lift">
              <ServiceIcon name={service.icon} className="h-10 w-10 text-leaf" />
              <h2 className="mt-4 text-2xl font-extrabold text-white">Request This Service</h2>
              <p className="mt-2 text-white/80">Pricing is personalized to your property and needs. Send a request and we will contact you to confirm details.</p>
              <Link href={`/booking?service=${service.slug}`} className="btn-light mt-6 w-full"><CalendarDays className="h-5 w-5" aria-hidden />Book This Service</Link>
              <a href={toTelHref(settings.phone)} className="btn-ghost-light mt-3 w-full"><Phone className="h-5 w-5" aria-hidden />Call {settings.phone}</a>
            </div>
            {others.length > 0 && (
              <nav aria-label="Other services" className="card p-6">
                <h2 className="mb-3 text-lg font-bold">Other Services</h2>
                <ul className="space-y-1">
                  {others.map((o) => (
                    <li key={o.slug}>
                      <Link href={`/services/${o.slug}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 font-medium hover:bg-sage">
                        <ServiceIcon name={o.icon} className="h-5 w-5 text-emerald" />{o.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>
        </div>
      </section>
      <HowItWorks />
    </>
  );
}
