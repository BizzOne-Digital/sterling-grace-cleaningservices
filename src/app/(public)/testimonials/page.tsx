import type { Metadata } from "next";
import { MessageSquareHeart } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shared/page-hero";
import { TestimonialCards, Stars } from "@/components/testimonials/testimonial-cards";
import { FeedbackForm } from "@/components/testimonials/feedback-form";
import { FinalCta } from "@/components/shared/sections";
import { Reveal } from "@/components/animations/reveal";
import { getApprovedTestimonials, getPageContent, getServices, getSettings } from "@/services/content";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Testimonials",
  description: "Read customer feedback and share your experience with Sterling Grace Cleaning Services LLC.",
  alternates: { canonical: "/testimonials" },
};

export default async function TestimonialsPage() {
  const [items, services, home, settings] = await Promise.all([getApprovedTestimonials(), getServices(), getPageContent("home"), getSettings()]);
  const avg = items.length ? items.reduce((a, t) => a + t.rating, 0) / items.length : 0;

  return (
    <>
      <PageHero title="Customer Testimonials" eyebrow="Reviews" text="Feedback from customers who have worked with Sterling Grace Cleaning Services." image={home.heroImage} crumbs={[{ label: "Home", href: "/" }, { label: "Testimonials" }]} />
      <section className="py-16 sm:py-20">
        <div className="container-x">
          {items.length > 0 ? (
            <>
              <Reveal className="mb-12 flex flex-col items-center gap-2 text-center">
                <p className="font-heading text-5xl font-extrabold text-forest">{avg.toFixed(1)}</p>
                <Stars rating={Math.round(avg)} />
                <p className="text-muted">Based on {items.length} approved review{items.length > 1 ? "s" : ""}</p>
              </Reveal>
              <TestimonialCards items={items} />
            </>
          ) : (
            <Reveal className="mx-auto max-w-xl text-center">
              <MessageSquareHeart className="mx-auto h-14 w-14 text-emerald" strokeWidth={1.4} aria-hidden />
              <h2 className="mt-4 section-title">Be the First to Share Your Experience</h2>
              <p className="mt-3 text-muted">We are collecting feedback from our customers. If we have cleaned for you, we would appreciate hearing from you.</p>
            </Reveal>
          )}
        </div>
      </section>
      <section id="share" className="scroll-mt-28 bg-sage/60 py-20">
        <div className="container-x max-w-3xl">
          <Reveal className="mb-10"><SectionHeading eyebrow="Share Your Feedback" title="Tell Us About Your Clean" text="Reviews are moderated and published only with your consent." /></Reveal>
          <FeedbackForm services={services.map((s) => s.title)} />
        </div>
      </section>
      <FinalCta heading={home.ctaHeading} text={home.ctaText} image={home.ctaImage} phone={settings.phone} />
    </>
  );
}
