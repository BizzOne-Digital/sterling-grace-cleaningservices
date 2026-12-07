import type { ServiceIcon } from "@/config/site";

export type ServiceItem = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  icon: ServiceIcon;
  features: string[];
  isActive: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
};

export type PublicTestimonial = {
  id: string;
  customerName: string;
  service: string;
  rating: number;
  review: string;
  isFeatured: boolean;
};

export type GalleryItem = { id: string; title: string; image: string; altText: string; category: string };

export type PublicSettings = {
  businessName: string;
  phone: string;
  email: string;
  address: string;
  logo: string;
  footerLogo: string;
  favicon: string;
  businessHours: string;
  socialLinks: { facebook: string; instagram: string; tiktok: string; google: string };
  bookingSettings: { acceptingBookings: boolean; timeSlots: string[] };
  seoSettings: { title: string; description: string; shareImage: string };
  featureSettings: { showGallery: boolean; showTestimonials: boolean; showMobileCta: boolean };
};
