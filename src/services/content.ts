import "server-only";
import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import { DEFAULT_CONTENT, DEFAULT_SERVICES, DEFAULT_TIME_SLOTS, IMG, SITE, type ContentPage } from "@/config/site";
import { TAGS } from "@/lib/cache";
import { connectDB, isDbConfigured } from "@/lib/db";
import { GalleryImage, PageContent, Service, SiteSettings, Testimonial } from "@/models";
import type { GalleryItem, PublicSettings, PublicTestimonial, ServiceItem } from "@/types";

const REVALIDATE = 3600;

// unstable_cache entries persist across builds/deploys. Keying them on a hash of the
// bundled defaults means changing default content or images invalidates old entries.
const V = createHash("sha1").update(JSON.stringify([DEFAULT_SERVICES, DEFAULT_CONTENT, IMG, DEFAULT_TIME_SLOTS])).digest("hex").slice(0, 10); // time-based safety net; admin edits invalidate immediately

async function withDb<T>(fallback: T, fn: () => Promise<T>): Promise<T> {
  if (!isDbConfigured()) return fallback;
  try {
    await connectDB();
    return await fn();
  } catch (e) {
    console.error("[content] falling back to defaults:", e instanceof Error ? e.message : e);
    return fallback;
  }
}

const defaultServices: ServiceItem[] = DEFAULT_SERVICES.map((s, i) => ({
  ...s,
  id: s.slug,
  isActive: true,
  sortOrder: i,
  seoTitle: "",
  seoDescription: "",
}));

export const DEFAULT_SETTINGS: PublicSettings = {
  businessName: SITE.name,
  phone: SITE.phone,
  email: "",
  address: "",
  logo: "",
  footerLogo: "",
  favicon: "",
  businessHours: "",
  socialLinks: { facebook: "", instagram: "", tiktok: "", google: "" },
  bookingSettings: { acceptingBookings: true, timeSlots: DEFAULT_TIME_SLOTS },
  seoSettings: { title: SITE.seoTitle, description: SITE.description, shareImage: IMG.heroDesktop },
  featureSettings: { showGallery: true, showTestimonials: true, showMobileCta: true },
};

export const getSettings = unstable_cache(
  async (): Promise<PublicSettings> =>
    withDb(DEFAULT_SETTINGS, async () => {
      const doc = await SiteSettings.findOne().lean();
      if (!doc) return DEFAULT_SETTINGS;
      const d = doc as unknown as Partial<PublicSettings>;
      return {
        ...DEFAULT_SETTINGS,
        ...Object.fromEntries(Object.entries(d).filter(([k, v]) => v !== undefined && v !== null && !k.startsWith("_") && k !== "createdAt" && k !== "updatedAt")),
        socialLinks: { ...DEFAULT_SETTINGS.socialLinks, ...d.socialLinks },
        bookingSettings: {
          acceptingBookings: d.bookingSettings?.acceptingBookings ?? true,
          timeSlots: d.bookingSettings?.timeSlots?.length ? d.bookingSettings.timeSlots : DEFAULT_TIME_SLOTS,
        },
        seoSettings: { ...DEFAULT_SETTINGS.seoSettings, ...Object.fromEntries(Object.entries(d.seoSettings ?? {}).filter(([, v]) => v)) },
        featureSettings: { ...DEFAULT_SETTINGS.featureSettings, ...d.featureSettings },
      } as PublicSettings;
    }),
  ["site-settings", V],
  { tags: [TAGS.settings], revalidate: REVALIDATE },
);

function toService(d: Record<string, unknown>): ServiceItem {
  return {
    id: String(d._id),
    title: String(d.title),
    slug: String(d.slug),
    shortDescription: String(d.shortDescription ?? ""),
    description: String(d.description ?? ""),
    image: String(d.image ?? ""),
    icon: (d.icon as ServiceItem["icon"]) ?? "sparkles",
    features: (d.features as string[]) ?? [],
    isActive: Boolean(d.isActive),
    sortOrder: Number(d.sortOrder ?? 0),
    seoTitle: String(d.seoTitle ?? ""),
    seoDescription: String(d.seoDescription ?? ""),
  };
}

export const getServices = unstable_cache(
  async (): Promise<ServiceItem[]> =>
    withDb(defaultServices, async () => {
      const count = await Service.estimatedDocumentCount();
      if (count === 0) return defaultServices;
      const docs = await Service.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean();
      return docs.map((d) => toService(d as unknown as Record<string, unknown>));
    }),
  ["services-active", V],
  { tags: [TAGS.services], revalidate: REVALIDATE },
);

export async function getServiceBySlug(slug: string) {
  const all = await getServices();
  return all.find((s) => s.slug === slug) ?? null;
}

export const getApprovedTestimonials = unstable_cache(
  async (): Promise<PublicTestimonial[]> =>
    withDb([] as PublicTestimonial[], async () => {
      const docs = await Testimonial.find({ status: "approved", isPublished: true, consentToPublish: true })
        .select("customerName service rating review isFeatured createdAt")
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(60)
        .lean();
      return docs.map((d) => ({
        id: String(d._id),
        customerName: d.customerName,
        service: d.service ?? "",
        rating: d.rating,
        review: d.review,
        isFeatured: Boolean(d.isFeatured),
      }));
    }),
  ["testimonials-approved", V],
  { tags: [TAGS.testimonials], revalidate: REVALIDATE },
);

const defaultGallery: GalleryItem[] = [
  { id: "g1", title: "Countertop cleaning", image: IMG.heroDesktop, altText: "Sterling Grace team cleaning a marble countertop and vacuuming a bright living room", category: "Living Areas" },
  { id: "g2", title: "Shower glass cleaning", image: IMG.glass, altText: "Cleaning professional in a green uniform cleaning shower glass", category: "Bathroom" },
  { id: "g3", title: "Kitchen and bathroom detailing", image: IMG.services.deep, altText: "Cleaning professionals detailing a kitchen countertop and shower", category: "Kitchen" },
  { id: "g4", title: "Office cleaning", image: IMG.services.commercial, altText: "Sterling Grace team cleaning a modern office", category: "Commercial" },
  { id: "g5", title: "Living room refresh", image: IMG.services.residential, altText: "Cleaning professional arranging cushions in a bright living room", category: "Living Areas" },
  { id: "g6", title: "Move-out cleaning", image: IMG.services.move, altText: "Team cleaning kitchen cabinets and floors in an empty home", category: "Move-In / Move-Out" },
  { id: "g7", title: "Post-construction cleanup", image: IMG.services.construction, altText: "Team vacuuming dust after a home renovation", category: "Post-Construction" },
  { id: "g8", title: "Vacuuming and floor care", image: IMG.services.custom, altText: "Cleaning professional vacuuming a living room rug", category: "Floors" },
];

export const getGallery = unstable_cache(
  async (): Promise<GalleryItem[]> =>
    withDb(defaultGallery, async () => {
      const docs = await GalleryImage.find({ isActive: true }).select("title image altText category").sort({ sortOrder: 1, createdAt: -1 }).limit(60).lean();
      if (docs.length === 0) return defaultGallery;
      return docs.map((d) => ({ id: String(d._id), title: d.title, image: d.image, altText: d.altText, category: d.category ?? "" }));
    }),
  ["gallery-active", V],
  { tags: [TAGS.gallery], revalidate: REVALIDATE },
);

type Content<P extends ContentPage> = (typeof DEFAULT_CONTENT)[P];

const getPageContentRaw = unstable_cache(
  async (page: string): Promise<Record<string, unknown>> =>
    withDb({}, async () => {
      const doc = await PageContent.findOne({ pageSlug: page }).select("sections").lean();
      return (doc?.sections as Record<string, unknown>) ?? {};
    }),
  ["page-content", V],
  { tags: [TAGS.pageContent, TAGS.homepage], revalidate: REVALIDATE },
);

/** Defaults merged with admin overrides; empty overrides fall back to defaults. */
export async function getPageContent<P extends ContentPage>(page: P): Promise<Content<P>> {
  const raw = await getPageContentRaw(page);
  const merged = { ...DEFAULT_CONTENT[page] } as Record<string, unknown>;
  for (const [k, v] of Object.entries(raw)) {
    if (k in merged && v !== "" && v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0)) merged[k] = v;
  }
  return merged as Content<P>;
}
