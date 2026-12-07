import type { Metadata } from "next";
import { PageHero } from "@/components/shared/page-hero";
import { getPageContent, getSettings } from "@/services/content";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Privacy Information", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const [home, settings] = await Promise.all([getPageContent("home"), getSettings()]);
  return (
    <>
      <PageHero title="Privacy Information" image={home.heroImage} crumbs={[{ label: "Home", href: "/" }, { label: "Privacy" }]} />
      <section className="py-16">
        <div className="container-x max-w-3xl space-y-6 text-[17px] leading-relaxed text-ink/85 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-extrabold">
          <p>This page explains how {settings.businessName} handles information submitted through this website.</p>
          <h2>Information We Collect</h2>
          <p>When you submit an appointment request, contact message, or review, we collect the details you enter, such as your name, phone number, optional email address, property address, and message content.</p>
          <h2>How We Use It</h2>
          <p>We use this information only to respond to your inquiry, discuss and schedule cleaning services, and, where you have given consent, publish your review. We do not sell your information.</p>
          <h2>Storage and Access</h2>
          <p>Submissions are stored in a secured database and are accessible only to authorized staff through a protected administration area.</p>
          <h2>Your Choices</h2>
          <p>To ask about, correct, or remove information you have submitted, please call us at {settings.phone}.</p>
        </div>
      </section>
    </>
  );
}
