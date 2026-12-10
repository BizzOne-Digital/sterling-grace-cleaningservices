import Link from "next/link";
import { CalendarDays, Clock, Mail, MapPin, Phone } from "lucide-react";
import { NAV_LINKS, SERVICE_AREA } from "@/config/site";
import { Logo } from "@/components/shared/logo";
import { Wave } from "@/components/shared/icons";
import { toTelHref } from "@/lib/phone";
import type { PublicSettings, ServiceItem } from "@/types";

export function Footer({ settings, services, description }: { settings: PublicSettings; services: ServiceItem[]; description: string }) {
  const social = Object.entries(settings.socialLinks).filter(([, v]) => v);
  return (
    <footer className="relative mt-auto bg-deep text-white/85">
      <Wave className="absolute -top-[59px] left-0 h-[60px] w-full text-deep" />
      <div className="container-x grid gap-12 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr]">
        <div>
          <Logo variant="white" className="h-16 sm:h-[72px]" />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/75">{description}</p>
          <p className="mt-4 flex gap-2 text-[15px] text-white/85">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-leaf" aria-hidden />
            <span>Serving {SERVICE_AREA.state}: {SERVICE_AREA.cities.join(", ")}</span>
          </p>
          {social.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-3 text-sm">
              {social.map(([k, v]) => (
                <li key={k}>
                  <a href={v} target="_blank" rel="noopener noreferrer" className="capitalize underline-offset-4 hover:text-leaf hover:underline">{k}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-4 font-heading text-base font-bold text-white">Quick Links</h2>
          <ul className="space-y-2.5 text-[15px]">
            {NAV_LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-leaf">{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-4 font-heading text-base font-bold text-white">Cleaning Services</h2>
          <ul className="space-y-2.5 text-[15px]">
            {services.map((s) => (
              <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-leaf">{s.title}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-heading text-base font-bold text-white">Get in Touch</h2>
          <ul className="space-y-3 text-[15px]">
            {settings.phone && (
              <li><a href={toTelHref(settings.phone)} className="inline-flex items-center gap-2.5 hover:text-leaf"><Phone className="h-4 w-4 text-leaf" aria-hidden />{settings.phone}</a></li>
            )}
            {settings.email && (
              <li><a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2.5 break-all hover:text-leaf"><Mail className="h-4 w-4 shrink-0 text-leaf" aria-hidden />{settings.email}</a></li>
            )}
            {settings.address && <li className="flex gap-2.5"><MapPin className="mt-1 h-4 w-4 shrink-0 text-leaf" aria-hidden />{settings.address}</li>}
            {settings.businessHours && <li className="flex gap-2.5 whitespace-pre-line"><Clock className="mt-1 h-4 w-4 shrink-0 text-leaf" aria-hidden />{settings.businessHours}</li>}
          </ul>
          <Link href="/booking" className="btn-light mt-6"><CalendarDays className="h-[18px] w-[18px]" aria-hidden />Book Appointment</Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-sm text-white/60 sm:flex-row">
          <p>Copyright &copy; {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
