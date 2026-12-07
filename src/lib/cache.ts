import { revalidatePath, revalidateTag } from "next/cache";

export const TAGS = {
  settings: "site-settings",
  homepage: "homepage",
  services: "services",
  testimonials: "testimonials",
  gallery: "gallery",
  pageContent: "page-content",
} as const;

export type Tag = (typeof TAGS)[keyof typeof TAGS];

/** Called after successful admin mutations. expire:0 makes the next visit fetch fresh data. */
export function invalidate(...tags: Tag[]) {
  for (const t of tags) revalidateTag(t, { expire: 0 });
  revalidatePath("/", "layout");
}
