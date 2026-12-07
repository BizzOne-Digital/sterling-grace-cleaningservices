/**
 * Seeds editable services, default page content, and site settings. Safe to re-run:
 * existing records are left untouched.
 * Usage: npm run seed
 */
import "dotenv/config";
import mongoose from "mongoose";
import { DEFAULT_CONTENT, DEFAULT_SERVICES, DEFAULT_TIME_SLOTS, SITE } from "../src/config/site";
import { Booking, ContactInquiry, GalleryImage, PageContent, Service, Session, SiteSettings, StoredUpload, Testimonial } from "../src/models";

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI");
  await mongoose.connect(process.env.MONGODB_URI);
  for (const m of [Service, Booking, Testimonial, GalleryImage, ContactInquiry, PageContent, SiteSettings, StoredUpload, Session]) await m.syncIndexes();

  let created = 0;
  for (const [i, s] of DEFAULT_SERVICES.entries()) {
    const r = await Service.updateOne({ slug: s.slug }, { $setOnInsert: { ...s, sortOrder: i, isActive: true } }, { upsert: true });
    created += r.upsertedCount;
  }
  console.log(`Services: ${created} created`);

  for (const page of Object.keys(DEFAULT_CONTENT)) {
    await PageContent.updateOne({ pageSlug: page }, { $setOnInsert: { pageSlug: page, sections: {} } }, { upsert: true });
  }
  await SiteSettings.updateOne(
    {},
    { $setOnInsert: { businessName: SITE.name, phone: SITE.phone, bookingSettings: { acceptingBookings: true, timeSlots: DEFAULT_TIME_SLOTS }, featureSettings: { showGallery: true, showTestimonials: true, showMobileCta: true } } },
    { upsert: true },
  );
  console.log("Page content and settings ready");
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
