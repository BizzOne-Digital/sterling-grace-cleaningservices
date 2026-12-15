import Link from "next/link";
import { ArrowRight, CheckCircle2, Gem, House, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";

/** Residential cleaning packages, based on the client's printed service sheet. */
export const SERVICE_PACKAGES = [
  {
    title: "Regular Cleaning",
    tagline: "Routine Maintenance",
    text: "Ongoing upkeep that keeps your home consistently clean, fresh, and comfortable.",
    items: ["Kitchens & bathrooms", "Bedrooms & living areas", "Dusting, vacuuming & mopping", "Surface sanitizing", "Trash removal & more"],
    service: "residential-cleaning",
  },
  {
    title: "Deep Cleaning",
    tagline: "Detailed Top-to-Bottom Cleaning",
    text: "A thorough, detailed clean for homes that need more than routine upkeep.",
    items: ["Extra attention to detail", "Deep sanitizing", "Removes built-up dirt & grime", "Perfect for special cleaning needs"],
    service: "deep-cleaning",
  },
  {
    title: "Move-In / Move-Out Cleaning",
    tagline: "Complete Home Cleaning",
    text: "Get a property ready for its next chapter, whether you are moving in or handing over the keys.",
    items: ["Prepare for a new beginning", "Thorough cleaning throughout", "Clean & fresh space", "Ideal for moves & new tenants"],
    service: "move-in-move-out-cleaning",
  },
  {
    title: "Specialized Cleaning",
    tagline: "Customized Solutions",
    text: "Cleaning planned around the type of property and the occasion.",
    items: ["Apartment & condo cleaning", "House cleaning", "Airbnb & vacation rentals", "Post-event cleaning"],
    service: "custom-cleaning-solutions",
  },
  {
    title: "Add-On Services",
    tagline: "Additional Services",
    text: "Extras you can add to any cleaning for a more complete finish.",
    items: ["Inside fridge & oven", "Window & blind cleaning", "Baseboards & detail cleaning", "Laundry, bed making & more"],
    service: "",
  },
];

const VALUES = [
  { icon: ShieldCheck, label: "Reliable Service" },
  { icon: Gem, label: "Attention to Detail" },
  { icon: House, label: "Respect for Your Home" },
  { icon: Sparkles, label: "Thorough Disinfection" },
];

export function ServicePackages() {
  return (
    <section className="py-20 sm:py-24" aria-labelledby="packages-title">
      <div className="container-x">
        <Reveal className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-3 font-heading text-sm font-bold tracking-[0.16em] text-emerald uppercase">Residential Cleaning</p>
          <h2 id="packages-title" className="section-title">What&apos;s Included in Each Service</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-muted">
            At Sterling Grace Cleaning Services, we are committed to providing reliable, detailed, and professional cleaning. Our goal is to create clean,
            comfortable, fresh, and welcoming environments for every home.
          </p>
        </Reveal>

        <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" gap={0.06}>
          {SERVICE_PACKAGES.map((p, i) => (
            <StaggerItem key={p.title} className="h-full">
              <article className="card flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="flex items-center gap-3 bg-forest px-6 py-4 text-white">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 font-heading text-sm font-bold">{i + 1}</span>
                  <h3 className="font-heading text-lg leading-tight font-bold uppercase tracking-wide">{p.title}</h3>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="font-heading font-bold text-emerald italic">{p.tagline}</p>
                  <p className="mt-2 leading-relaxed text-muted">{p.text}</p>
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {p.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 font-medium text-ink">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={p.service ? `/booking?service=${p.service}` : "/booking"}
                    className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-heading font-bold text-forest"
                  >
                    {p.service ? "Book This Service" : "Add to Your Booking"} <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </article>
            </StaggerItem>
          ))}

          <StaggerItem className="h-full">
            <div className="flex h-full flex-col justify-between gap-6 rounded-[24px] bg-forest p-7 text-white shadow-lift">
              <ul className="grid grid-cols-2 gap-5">
                {VALUES.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex flex-col items-start gap-2">
                    <Icon className="h-8 w-8 text-leaf" aria-hidden />
                    <span className="font-heading font-bold leading-snug">{label}</span>
                  </li>
                ))}
              </ul>
              <div>
                <p className="font-serif text-2xl italic">A Cleaner Home. A Healthier You.</p>
                <Link href="/booking" className="btn-light mt-5 w-full">
                  Request a Quote <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}
