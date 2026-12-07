import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { getServices } from "@/services/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/services", "/testimonials", "/pricing", "/contact", "/booking", "/privacy"];
  const services = await getServices();
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...services.map((s) => ({ url: `${SITE.url}/services/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
