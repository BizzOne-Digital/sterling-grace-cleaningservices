import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { json, parseBody, safe } from "@/lib/api";
import { TAGS, invalidate } from "@/lib/cache";
import { settingsSchema } from "@/lib/validation";
import { SiteSettings } from "@/models";
import { DEFAULT_SETTINGS } from "@/services/content";
import { cleanupReplaced } from "@/services/upload-store";

export const runtime = "nodejs";

export const GET = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  await connectDB();
  const doc = await SiteSettings.findOne().lean();
  return json({ settings: { ...DEFAULT_SETTINGS, ...(doc ?? {}) } });
});

export const PUT = safe(async (req: Request) => {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  const parsed = await parseBody(req, settingsSchema);
  if (!parsed.ok) return parsed.error;
  await connectDB();
  const before = await SiteSettings.findOne().lean();
  await SiteSettings.updateOne({}, { $set: parsed.data }, { upsert: true });
  invalidate(TAGS.settings);
  await cleanupReplaced(before, parsed.data);
  return json({ success: true });
});
