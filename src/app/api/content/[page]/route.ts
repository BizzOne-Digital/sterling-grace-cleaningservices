import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { fail, json, parseBody, safe } from "@/lib/api";
import { TAGS, invalidate } from "@/lib/cache";
import { DEFAULT_CONTENT, type ContentPage } from "@/config/site";
import { PageContent } from "@/models";
import { cleanupReplaced } from "@/services/upload-store";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ page: string }> };

const isPage = (p: string): p is ContentPage => Object.prototype.hasOwnProperty.call(DEFAULT_CONTENT, p);
const str = z.string().max(5000);
const imageStr = z.string().max(500).refine((v) => v === "" || v.startsWith("/") || v.startsWith("https://"), "Invalid image URL");

/** Build a strict schema from the defaults: only known keys, typed like the default. */
function schemaFor(page: ContentPage) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const [k, v] of Object.entries(DEFAULT_CONTENT[page])) {
    if (Array.isArray(v)) shape[k] = z.array(z.object({ q: z.string().trim().min(3).max(300), a: z.string().trim().min(3).max(2000) })).max(30);
    else shape[k] = /image/i.test(k) ? imageStr : str;
  }
  return z.object(shape).partial().strict();
}

export const GET = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { page } = await params;
  if (!isPage(page)) return fail("Not found", 404);
  await connectDB();
  const doc = await PageContent.findOne({ pageSlug: page }).lean();
  return json({ defaults: DEFAULT_CONTENT[page], sections: doc?.sections ?? {} });
});

export const PUT = safe(async (req: Request, { params }: Ctx) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const { page } = await params;
  if (!isPage(page)) return fail("Not found", 404);
  const parsed = await parseBody(req, schemaFor(page));
  if (!parsed.ok) return parsed.error;
  await connectDB();
  const before = await PageContent.findOne({ pageSlug: page }).lean();
  await PageContent.updateOne({ pageSlug: page }, { $set: { sections: parsed.data } }, { upsert: true });
  invalidate(TAGS.pageContent, TAGS.homepage);
  await cleanupReplaced(before?.sections, parsed.data);
  return json({ success: true });
});
