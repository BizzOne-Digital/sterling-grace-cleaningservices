import { describe, expect, it } from "vitest";
import { bookingSchema, contactSchema, serviceSchema, testimonialSchema, todayISO } from "@/lib/validation";

const validBooking = {
  fullName: "Jane Customer",
  phone: "(501) 555-0100",
  email: "",
  service: "Residential Cleaning",
  propertyType: "Residential",
  propertyAddress: "12 Example Street",
  city: "Little Rock",
  zipCode: "72201",
  preferredDate: todayISO(),
  preferredTime: "9:00 AM",
  frequency: "One-time",
  additionalDetails: "",
  consent: true,
};

describe("booking validation", () => {
  it("accepts a complete request", () => {
    expect(bookingSchema.safeParse(validBooking).success).toBe(true);
  });
  it("rejects past dates", () => {
    const r = bookingSchema.safeParse({ ...validBooking, preferredDate: "2000-01-01" });
    expect(r.success).toBe(false);
  });
  it("requires consent", () => {
    expect(bookingSchema.safeParse({ ...validBooking, consent: false }).success).toBe(false);
  });
  it("rejects invalid ZIP and phone", () => {
    expect(bookingSchema.safeParse({ ...validBooking, zipCode: "12" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...validBooking, phone: "abc" }).success).toBe(false);
  });
  it("rejects unknown enum values and object injection", () => {
    expect(bookingSchema.safeParse({ ...validBooking, propertyType: "Castle" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...validBooking, service: { $ne: "" } }).success).toBe(false);
  });
  it("strips angle brackets from free text", () => {
    const r = bookingSchema.parse({ ...validBooking, additionalDetails: "<script>x</script>" });
    expect(r.additionalDetails).not.toContain("<");
  });
});

describe("contact & testimonial validation", () => {
  it("contact requires a meaningful message", () => {
    expect(contactSchema.safeParse({ fullName: "Al Bo", phone: "5015550100", subject: "Hi", message: "short" }).success).toBe(false);
    expect(contactSchema.safeParse({ fullName: "Al Bo", phone: "5015550100", subject: "Quote", message: "I would like a quote please." }).success).toBe(true);
  });
  it("testimonial requires consent and a 1-5 rating", () => {
    const base = { customerName: "Sam Lee", rating: 5, review: "Great attention to detail.", consentToPublish: true };
    expect(testimonialSchema.safeParse(base).success).toBe(true);
    expect(testimonialSchema.safeParse({ ...base, rating: 6 }).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...base, consentToPublish: false }).success).toBe(false);
  });
});

describe("service validation", () => {
  it("enforces slug format and safe image URLs", () => {
    expect(serviceSchema.safeParse({ title: "Deep Clean", slug: "Deep Clean!" }).success).toBe(false);
    expect(serviceSchema.safeParse({ title: "Deep Clean", slug: "deep-clean", image: "javascript:alert(1)" }).success).toBe(false);
    expect(serviceSchema.safeParse({ title: "Deep Clean", slug: "deep-clean", image: "/api/uploads/pages/x.png" }).success).toBe(true);
  });
});
