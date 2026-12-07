import mongoose, { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { BOOKING_STATUSES, FREQUENCIES, PROPERTY_TYPES, UPLOAD_FOLDERS } from "@/config/site";

function define<T extends Schema>(name: string, schema: T) {
  return (models[name] as Model<InferSchemaType<T>>) || model(name, schema);
}

const AdminSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, default: "admin" },
  },
  { timestamps: true },
);
export const Admin = define("Admin", AdminSchema);

const SessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    adminId: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const Session = define("Session", SessionSchema);

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    shortDescription: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    icon: { type: String, default: "sparkles" },
    features: { type: [String], default: [] },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true },
);
ServiceSchema.index({ isActive: 1, sortOrder: 1 });
export const Service = define("Service", ServiceSchema);

const BookingSchema = new Schema(
  {
    referenceNumber: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    service: { type: String, required: true, index: true },
    propertyType: { type: String, enum: PROPERTY_TYPES, required: true },
    propertyAddress: { type: String, required: true },
    city: { type: String, required: true },
    zipCode: { type: String, required: true },
    preferredDate: { type: Date, required: true, index: true },
    preferredTime: { type: String, required: true },
    frequency: { type: String, enum: FREQUENCIES, required: true },
    additionalDetails: { type: String, default: "" },
    status: { type: String, enum: BOOKING_STATUSES, default: "Pending", index: true },
    adminNotes: { type: String, default: "" },
    confirmedDate: { type: Date },
    confirmedTime: { type: String },
  },
  { timestamps: true },
);
BookingSchema.index({ createdAt: -1 });
export const Booking = define("Booking", BookingSchema);

const TestimonialSchema = new Schema(
  {
    customerName: { type: String, required: true },
    service: { type: String, default: "" },
    rating: { type: Number, min: 1, max: 5, required: true },
    review: { type: String, required: true },
    consentToPublish: { type: Boolean, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);
export const Testimonial = define("Testimonial", TestimonialSchema);

const GalleryImageSchema = new Schema(
  {
    title: { type: String, required: true },
    image: { type: String, required: true },
    altText: { type: String, required: true },
    category: { type: String, default: "General" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
GalleryImageSchema.index({ isActive: 1, sortOrder: 1 });
export const GalleryImage = define("GalleryImage", GalleryImageSchema);

const ContactInquirySchema = new Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["unread", "read", "resolved"], default: "unread", index: true },
  },
  { timestamps: true },
);
export const ContactInquiry = define("ContactInquiry", ContactInquirySchema);

const PageContentSchema = new Schema(
  {
    pageSlug: { type: String, required: true, unique: true },
    sections: { type: Schema.Types.Mixed, default: {} },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true, minimize: false },
);
export const PageContent = define("PageContent", PageContentSchema);

const SiteSettingsSchema = new Schema(
  {
    businessName: String,
    phone: String,
    email: String,
    address: String,
    logo: String,
    footerLogo: String,
    favicon: String,
    businessHours: String,
    socialLinks: { facebook: String, instagram: String, tiktok: String, google: String },
    bookingSettings: { acceptingBookings: { type: Boolean, default: true }, timeSlots: [String] },
    seoSettings: { title: String, description: String, shareImage: String },
    featureSettings: { showGallery: { type: Boolean, default: true }, showTestimonials: { type: Boolean, default: true }, showMobileCta: { type: Boolean, default: true } },
  },
  { timestamps: true },
);
export const SiteSettings = define("SiteSettings", SiteSettingsSchema);

const StoredUploadSchema = new Schema(
  {
    folder: { type: String, enum: UPLOAD_FOLDERS, required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
  },
  { timestamps: true },
);
StoredUploadSchema.index({ folder: 1, filename: 1 }, { unique: true });
export const StoredUpload = define("StoredUpload", StoredUploadSchema);

export { mongoose };
