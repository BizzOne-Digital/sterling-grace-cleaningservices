import "server-only";
import { connectDB } from "@/lib/db";
import { parseUploadUrl } from "@/lib/uploads";
import { GalleryImage, PageContent, Service, SiteSettings, StoredUpload } from "@/models";

/** True if any content document still points at this upload URL. */
export async function isUploadReferenced(url: string) {
  await connectDB();
  const [svc, gal, settings, pages] = await Promise.all([
    Service.exists({ image: url }),
    GalleryImage.exists({ image: url }),
    SiteSettings.exists({ $or: [{ logo: url }, { footerLogo: url }, { favicon: url }, { "seoSettings.shareImage": url }] }),
    PageContent.find().select("sections").lean(),
  ]);
  if (svc || gal || settings) return true;
  return pages.some((p) => JSON.stringify(p.sections ?? {}).includes(url));
}

/** Delete a StoredUpload when nothing references it any more. Never throws. */
export async function deleteUploadIfUnreferenced(url: string | undefined | null) {
  const parsed = parseUploadUrl(url);
  if (!parsed) return false; // bundled assets, stock URLs, legacy paths: nothing to delete
  try {
    if (await isUploadReferenced(url!)) return false;
    const res = await StoredUpload.deleteOne(parsed);
    return res.deletedCount === 1;
  } catch (e) {
    console.error("[uploads] cleanup failed", e instanceof Error ? e.message : e);
    return false;
  }
}

/** Collect every upload URL found in a value (used when replacing whole documents). */
export function collectUploadUrls(value: unknown): string[] {
  const out = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "string") { if (parseUploadUrl(v)) out.add(v); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(value);
  return [...out];
}

/** After an update, remove uploads that were in `before` but not in `after`. */
export async function cleanupReplaced(before: unknown, after: unknown) {
  const keep = new Set(collectUploadUrls(after));
  const removed = collectUploadUrls(before).filter((u) => !keep.has(u));
  await Promise.all(removed.map(deleteUploadIfUnreferenced));
}
