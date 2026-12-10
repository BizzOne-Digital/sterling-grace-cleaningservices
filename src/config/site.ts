// Central, verified business information and editable defaults.
// Only client-confirmed facts belong here. Everything else is editable from /admin.

export const SITE = {
  name: "Sterling Grace Cleaning Services LLC",
  shortName: "Sterling Grace",
  owner: "Santos Medina",
  phone: "(501) 467-1479",
  phoneHref: "tel:+15014671479",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  description:
    "Discover professional residential and commercial cleaning solutions with Sterling Grace Cleaning Services LLC. Contact us to request a personalized quote or cleaning appointment.",
  seoTitle: "Sterling Grace Cleaning Services LLC | Residential & Commercial Cleaning",
};

/** Client-confirmed service areas. */
export const SERVICE_AREA = { state: "Arkansas", cities: ["Little Rock", "Benton", "Bryant", "Hot Springs"] } as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
] as const;

export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const BOOKING_STATUSES = ["Pending", "Confirmed", "Rescheduled", "Completed", "Cancelled"] as const;
export const PROPERTY_TYPES = ["Residential", "Commercial", "Other"] as const;
export const FREQUENCIES = ["One-time", "Weekly", "Bi-weekly", "Monthly", "Other"] as const;
export const DEFAULT_TIME_SLOTS = [
  "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM",
];

export const IMG = {
  heroDesktop: "/images/hero/hero-team.webp",
  heroMobile: "/images/hero/hero-mobile.webp",
  glass: "/images/about/glass-cleaning.webp",
  plant: "/images/branding/plant-towels.webp",
  services: {
    residential: "/images/services/residential-cleaning.webp",
    commercial: "/images/services/commercial-cleaning.webp",
    deep: "/images/services/deep-cleaning.webp",
    move: "/images/services/move-in-move-out.webp",
    construction: "/images/services/post-construction.webp",
    custom: "/images/services/custom-cleaning.webp",
  },
  // Remaining stock photography (gallery extras only). Replace from /admin when ready.
  stock: {
    residential: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=75",
    commercial: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=75",
    deep: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=75",
    move: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75",
    construction: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=75",
    custom: "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=1200&q=75",
    kitchen: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=75",
    bathroom: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=75",
    living: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=75",
  },
};

export type ServiceIcon = "home" | "building" | "sparkles" | "box" | "hardhat" | "settings";

export const DEFAULT_SERVICES = [
  {
    slug: "residential-cleaning",
    title: "Residential Cleaning",
    icon: "home" as ServiceIcon,
    image: IMG.services.residential,
    shortDescription:
      "Keep your home fresh, comfortable, and inviting with cleaning services tailored to your household.",
    description:
      "Our residential cleaning service is designed around the way you live. We focus on the rooms and surfaces that matter most to your household so you can enjoy a cleaner, more comfortable home.",
    features: ["Kitchens and countertops", "Bathrooms and fixtures", "Dusting and surface wiping", "Floors and vacuuming", "Bedrooms and living areas"],
  },
  {
    slug: "commercial-cleaning",
    title: "Commercial Cleaning",
    icon: "building" as ServiceIcon,
    image: IMG.services.commercial,
    shortDescription: "Create a clean and welcoming environment for employees, customers, and visitors.",
    description:
      "A clean workplace makes a strong impression. We work with businesses to plan cleaning that fits their space, schedule, and day-to-day operations.",
    features: ["Offices and workspaces", "Reception and common areas", "Restrooms and break rooms", "Scheduling around business hours"],
  },
  {
    slug: "deep-cleaning",
    title: "Deep Cleaning",
    icon: "sparkles" as ServiceIcon,
    image: IMG.services.deep,
    shortDescription: "Give your space extra attention with a more detailed cleaning approach.",
    description:
      "Deep cleaning goes beyond routine upkeep. It is ideal for seasonal refreshes, first-time cleanings, or any space that needs extra attention to detail.",
    features: ["Detailed kitchen and bathroom cleaning", "Baseboards and hard-to-reach areas", "Fixtures and fittings", "Extra attention to buildup"],
  },
  {
    slug: "move-in-move-out-cleaning",
    title: "Move-In / Move-Out Cleaning",
    icon: "box" as ServiceIcon,
    image: IMG.services.move,
    shortDescription: "Prepare your property for a fresh start with cleaning designed around your moving needs.",
    description:
      "Moving is demanding enough. We help prepare homes and units for new occupants or for handover, with cleaning planned around your moving date.",
    features: ["Empty-property cleaning", "Cabinets and closets", "Kitchen and bathroom detailing", "Flexible scheduling around your move"],
  },
  {
    slug: "post-construction-cleaning",
    title: "Post-Construction Cleaning",
    icon: "hardhat" as ServiceIcon,
    image: IMG.services.construction,
    shortDescription: "Help prepare newly renovated spaces by addressing dust and surface cleaning requirements.",
    description:
      "After renovation work, dust settles everywhere. We help bring newly finished spaces to a clean, presentable state.",
    features: ["Dust removal from surfaces", "Window sills and frames", "Fixtures and cabinetry", "Floor cleaning"],
  },
  {
    slug: "custom-cleaning-solutions",
    title: "Custom Cleaning Solutions",
    icon: "settings" as ServiceIcon,
    image: IMG.services.custom,
    shortDescription: "Request a personalized cleaning plan based on your property's specific needs.",
    description:
      "Every property is different. Tell us what you need, and we will discuss a cleaning plan built around your space, priorities, and schedule.",
    features: ["Plans built around your priorities", "One-time or recurring options", "Residential or commercial spaces", "Special requests welcome"],
  },
];

export const DEFAULT_FAQS = [
  {
    q: "What types of cleaning services do you offer?",
    a: "We offer residential cleaning, commercial cleaning, deep cleaning, move-in / move-out cleaning, post-construction cleaning, and custom cleaning solutions. Visit our Services page for details.",
  },
  {
    q: "Do you provide residential and commercial cleaning?",
    a: "Yes. We work with both homeowners and businesses and tailor each service to the property and its needs.",
  },
  {
    q: "What areas do you serve?",
    a: "We proudly serve the state of Arkansas, including Little Rock, Benton, Bryant, and Hot Springs. Contact us if you are nearby and not sure whether we cover your area.",
  },
  {
    q: "How can I request an appointment?",
    a: "Use our online booking form or call us. Once we receive your request, we will contact you to confirm availability and pricing.",
  },
  {
    q: "How much does a cleaning service cost?",
    a: "Pricing depends on property type, size, cleaning requirements, and frequency. Contact us for a personalized quote.",
  },
  {
    q: "Can I request a customized cleaning service?",
    a: "Absolutely. Share your requirements in the booking form or give us a call, and we will discuss a plan that fits your space.",
  },
  {
    q: "How can I contact Sterling Grace Cleaning Services?",
    a: "Call us at (501) 467-1479 or send a message through our Contact page.",
  },
];

/** Editable page content defaults. Admin overrides are merged on top of these. */
export const DEFAULT_CONTENT = {
  home: {
    heroEyebrow: "Professional Cleaning Services",
    heroHeadingLine1: "Professional Services",
    heroHeadingLine2: "Guaranteed",
    heroDescription:
      "Sterling Grace Cleaning Services delivers professional cleaning for homes and businesses. Experience a cleaner, fresher, and more welcoming space with care tailored to your needs.",
    heroImage: IMG.heroDesktop,
    heroImageMobile: IMG.heroMobile,
    primaryCta: "Book Your Service",
    secondaryCta: "Learn More",
    servicesHeading: "Our Services",
    servicesSubheading: "Comprehensive Cleaning Solutions for Your Space",
    aboutHeading: "A Cleaner Space. A Better Everyday Life.",
    aboutText:
      "At Sterling Grace Cleaning Services LLC, we understand the importance of a clean and welcoming environment. Our goal is to provide thoughtful, detail-oriented cleaning solutions for residential and commercial spaces, helping our customers enjoy comfortable homes and professional workplaces.",
    aboutImage: IMG.services.residential,
    whyHeading: "Cleaning with Care. Service with Grace.",
    whyImage: IMG.services.custom,
    ctaHeading: "A Fresh Start Begins with a Clean Space.",
    ctaText: "Tell us what your space needs, and let us help you find the right cleaning solution.",
    ctaImage: IMG.heroDesktop,
  },
  about: {
    heading: "About Sterling Grace",
    intro:
      "Sterling Grace Cleaning Services LLC provides residential and commercial cleaning with a focus on care, professional presentation, and attention to detail. We listen to what each customer needs and plan our cleaning around their space.",
    mission:
      "Our mission is to help create cleaner, more comfortable spaces through thoughtful cleaning solutions, professional presentation, and attention to detail.",
    vision:
      "To become a trusted choice for customers seeking dependable residential and commercial cleaning solutions.",
    heroImage: IMG.services.commercial,
    image: IMG.glass,
  },
  faq: { items: DEFAULT_FAQS },
  pricing: {
    heading: "Cleaning Solutions Tailored to Your Needs",
    intro:
      "Every property is different. Contact Sterling Grace Cleaning Services to request a personalized quote based on your cleaning requirements.",
  },
  contact: {
    heading: "Get in Touch",
    intro: "Have a question or want to discuss a cleaning plan? Call us or send a message and we will get back to you.",
    heroImage: IMG.glass,
  },
  footer: {
    description:
      "Thoughtful, detail-oriented residential and commercial cleaning. Let us help you enjoy a cleaner, more welcoming space.",
  },
};

export type ContentPage = keyof typeof DEFAULT_CONTENT;
