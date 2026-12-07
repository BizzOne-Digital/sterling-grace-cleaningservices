import { z } from "zod";
import { BOOKING_STATUSES, FREQUENCIES, PROPERTY_TYPES } from "@/config/site";

const clean = (max: number) => z.string().trim().max(max).transform((s) => s.replace(/[<>]/g, ""));
const phone = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(25)
  .regex(/^[0-9+()\-.\s]+$/, "Please enter a valid phone number")
  .refine((v) => v.replace(/\D/g, "").length >= 10, "Please enter a valid phone number");
const optionalEmail = z.union([z.literal(""), z.string().trim().email("Please enter a valid email").max(160)]).optional().default("");

export function todayISO(now = new Date()) {
  const d = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
}

export const bookingSchema = z.object({
  fullName: clean(100).pipe(z.string().min(2, "Please enter your full name")),
  phone,
  email: optionalEmail,
  service: z.string().trim().min(1, "Please choose a service").max(120),
  propertyType: z.enum(PROPERTY_TYPES, { message: "Please choose a property type" }),
  propertyAddress: clean(200).pipe(z.string().min(3, "Please enter the property address")),
  city: clean(80).pipe(z.string().min(2, "Please enter the city")),
  zipCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Please enter a valid ZIP code"),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date")
    .refine((d) => d >= todayISO(), "Please choose today or a future date"),
  preferredTime: z.string().trim().min(1, "Please choose a time").max(20),
  frequency: z.enum(FREQUENCIES, { message: "Please choose a frequency" }),
  additionalDetails: clean(2000).optional().default(""),
  consent: z.literal(true, { message: "Please agree so we can contact you about your request" }),
  website: z.string().max(0).optional(), // honeypot
});
export type BookingInput = z.input<typeof bookingSchema>;

export const contactSchema = z.object({
  fullName: clean(100).pipe(z.string().min(2, "Please enter your full name")),
  phone,
  email: optionalEmail,
  subject: clean(150).pipe(z.string().min(2, "Please enter a subject")),
  message: clean(3000).pipe(z.string().min(10, "Please write at least 10 characters")),
  website: z.string().max(0).optional(),
});
export type ContactInput = z.input<typeof contactSchema>;

export const testimonialSchema = z.object({
  customerName: clean(80).pipe(z.string().min(2, "Please enter your name")),
  service: clean(120).optional().default(""),
  rating: z.coerce.number().int().min(1, "Please choose a rating").max(5),
  review: clean(1500).pipe(z.string().min(10, "Please write at least 10 characters")),
  consentToPublish: z.literal(true, { message: "Consent is required to submit a review" }),
  website: z.string().max(0).optional(),
});
export type TestimonialInput = z.input<typeof testimonialSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(1).max(200),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(10, "Use at least 10 characters").max(200),
  })
  .refine((v) => v.currentPassword !== v.newPassword, { message: "New password must differ", path: ["newPassword"] });

export const bookingUpdateSchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  adminNotes: z.string().max(5000).optional(),
  confirmedDate: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  confirmedTime: z.string().max(20).optional(),
});

const imageUrl = z
  .string()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || v.startsWith("https://"), "Invalid image URL");

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes").max(120),
  shortDescription: z.string().trim().max(300).default(""),
  description: z.string().trim().max(5000).default(""),
  image: imageUrl.default(""),
  icon: z.enum(["home", "building", "sparkles", "box", "hardhat", "settings"]).default("sparkles"),
  features: z.array(z.string().trim().min(1).max(160)).max(30).default([]),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  seoTitle: z.string().trim().max(160).default(""),
  seoDescription: z.string().trim().max(320).default(""),
});

export const galleryItemSchema = z.object({
  title: z.string().trim().min(1).max(120),
  image: imageUrl.refine((v) => v !== "", "Image is required"),
  altText: z.string().trim().min(3).max(200),
  category: z.string().trim().max(60).default("General"),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const testimonialUpdateSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  review: z.string().trim().min(10).max(1500).optional(),
  customerName: z.string().trim().min(2).max(80).optional(),
});

export const inquiryUpdateSchema = z.object({ status: z.enum(["unread", "read", "resolved"]) });

const optionalUrl = z.union([z.literal(""), z.string().url().max(300)]).default("");
export const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).default(""),
  email: z.union([z.literal(""), z.string().email()]).default(""),
  address: z.string().trim().max(300).default(""),
  logo: imageUrl.default(""),
  footerLogo: imageUrl.default(""),
  favicon: imageUrl.default(""),
  businessHours: z.string().trim().max(500).default(""),
  socialLinks: z.object({ facebook: optionalUrl, instagram: optionalUrl, tiktok: optionalUrl, google: optionalUrl }),
  bookingSettings: z.object({
    acceptingBookings: z.boolean(),
    timeSlots: z.array(z.string().trim().min(1).max(20)).min(1).max(30),
  }),
  seoSettings: z.object({
    title: z.string().trim().max(160).default(""),
    description: z.string().trim().max(320).default(""),
    shareImage: imageUrl.default(""),
  }),
  featureSettings: z.object({ showGallery: z.boolean(), showTestimonials: z.boolean(), showMobileCta: z.boolean() }),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

/** Flatten zod errors into { field: message } for forms and API responses. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
