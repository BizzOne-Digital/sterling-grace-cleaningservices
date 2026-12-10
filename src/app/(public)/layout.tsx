import Link from "next/link";
import { CalendarDays, Phone } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { JsonLd } from "@/components/shared/json-ld";
import { SERVICE_AREA, SITE } from "@/config/site";
import { toTelHref } from "@/lib/phone";
import { getPageContent, getServices, getSettings } from "@/services/content";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, services, footer] = await Promise.all([getSettings(), getServices(), getPageContent("footer")]);
  const tel = toTelHref(settings.phone || SITE.phone);

  const org: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "HouseCleaningService",
    name: settings.businessName,
    url: SITE.url,
    telephone: settings.phone || SITE.phone,
    logo: `${SITE.url}/images/branding/sterling-grace-logo.png`,
    image: `${SITE.url}/images/hero/hero-team.webp`,
    areaServed: [
      { "@type": "State", name: SERVICE_AREA.state },
      ...SERVICE_AREA.cities.map((c) => ({ "@type": "City", name: `${c}, AR` })),
    ],
  };
  if (settings.email) org.email = settings.email;
  if (settings.address) org.address = settings.address;

  return (
    <>
      <JsonLd data={org} />
      <Header phone={settings.phone || SITE.phone} phoneHref={tel} />
      <main id="main" className="flex-1">{children}</main>
      <Footer settings={settings} services={services} description={footer.description} />
      {settings.featureSettings.showMobileCta && (
        <>
          <div className="h-[72px] sm:hidden" aria-hidden />
          <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-ivory/95 p-3 backdrop-blur sm:hidden">
            <a href={tel} className="btn-outline min-h-11 px-3 text-sm"><Phone className="h-4 w-4" aria-hidden />Call</a>
            <Link href="/booking" className="btn-primary min-h-11 px-3 text-sm"><CalendarDays className="h-4 w-4" aria-hidden />Book</Link>
          </div>
        </>
      )}
    </>
  );
}
