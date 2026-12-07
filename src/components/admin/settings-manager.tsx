"use client";

import { useEffect, useState } from "react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Field, PageTitle, Spinner, Toggle, api, useToast } from "@/components/admin/ui";
import type { SettingsInput } from "@/lib/validation";

export function SettingsManager() {
  const toast = useToast();
  const [s, setS] = useState<SettingsInput | null>(null);
  const [slots, setSlots] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ settings: SettingsInput }>("/api/settings").then((r) => {
      const v = r.settings;
      const clean: SettingsInput = {
        businessName: v.businessName ?? "", phone: v.phone ?? "", email: v.email ?? "", address: v.address ?? "",
        logo: v.logo ?? "", footerLogo: v.footerLogo ?? "", favicon: v.favicon ?? "", businessHours: v.businessHours ?? "",
        socialLinks: { facebook: v.socialLinks?.facebook ?? "", instagram: v.socialLinks?.instagram ?? "", tiktok: v.socialLinks?.tiktok ?? "", google: v.socialLinks?.google ?? "" },
        bookingSettings: { acceptingBookings: v.bookingSettings?.acceptingBookings ?? true, timeSlots: v.bookingSettings?.timeSlots ?? [] },
        seoSettings: { title: v.seoSettings?.title ?? "", description: v.seoSettings?.description ?? "", shareImage: v.seoSettings?.shareImage ?? "" },
        featureSettings: { showGallery: v.featureSettings?.showGallery ?? true, showTestimonials: v.featureSettings?.showTestimonials ?? true, showMobileCta: v.featureSettings?.showMobileCta ?? true },
      };
      setS(clean);
      setSlots(clean.bookingSettings.timeSlots.join("\n"));
    }).catch((e) => toast("error", e.message));
  }, [toast]);

  if (!s) return <Spinner />;
  const set = (patch: Partial<SettingsInput>) => setS({ ...s, ...patch });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!s) return;
    setBusy(true);
    try {
      await api("/api/settings", { method: "PUT", json: { ...s, bookingSettings: { ...s.bookingSettings, timeSlots: slots.split("\n").map((t) => t.trim()).filter(Boolean) } } });
      toast("success", "Settings saved and published");
    } catch (err) { toast("error", (err as Error).message); }
    setBusy(false);
  }

  const section = "grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 sm:p-7";
  return (
    <form onSubmit={save} className="space-y-6">
      <PageTitle title="Website Settings" text="Leave optional fields empty to hide them from the website." action={<button type="submit" className="btn-primary" disabled={busy}>{busy ? "Saving..." : "Save Settings"}</button>} />
      <section className={section}>
        <h2 className="text-lg font-extrabold sm:col-span-2">Business Details</h2>
        <Field label="Business name"><input required className="field" value={s.businessName} onChange={(e) => set({ businessName: e.target.value })} /></Field>
        <Field label="Phone number"><input className="field" value={s.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
        <Field label="Email address (optional)"><input type="email" className="field" value={s.email} onChange={(e) => set({ email: e.target.value })} /></Field>
        <Field label="Business address (optional)"><input className="field" value={s.address} onChange={(e) => set({ address: e.target.value })} /></Field>
        <Field label="Business hours (optional)" className="sm:col-span-2"><textarea rows={3} className="field" value={s.businessHours} onChange={(e) => set({ businessHours: e.target.value })} /></Field>
      </section>
      <section className={section}>
        <h2 className="text-lg font-extrabold sm:col-span-2">Social Media (optional)</h2>
        {(["facebook", "instagram", "tiktok", "google"] as const).map((k) => (
          <Field key={k} label={k[0].toUpperCase() + k.slice(1)}><input type="url" placeholder="https://" className="field" value={s.socialLinks[k]} onChange={(e) => set({ socialLinks: { ...s.socialLinks, [k]: e.target.value } })} /></Field>
        ))}
      </section>
      <section className={section}>
        <h2 className="text-lg font-extrabold sm:col-span-2">Booking</h2>
        <Toggle checked={s.bookingSettings.acceptingBookings} onChange={(v) => set({ bookingSettings: { ...s.bookingSettings, acceptingBookings: v } })} label="Accept online appointment requests" />
        <Field label="Available time slots (one per line)" className="sm:col-span-2"><textarea rows={6} className="field" value={slots} onChange={(e) => setSlots(e.target.value)} /></Field>
      </section>
      <section className={section}>
        <h2 className="text-lg font-extrabold sm:col-span-2">Branding & SEO</h2>
        <ImageUploader label="Header logo (optional override)" folder="misc" value={s.logo} onChange={(v) => set({ logo: v })} />
        <ImageUploader label="Footer logo (optional override)" folder="misc" value={s.footerLogo} onChange={(v) => set({ footerLogo: v })} />
        <ImageUploader label="Favicon (optional override)" folder="misc" value={s.favicon} onChange={(v) => set({ favicon: v })} />
        <ImageUploader label="Default social share image" folder="misc" value={s.seoSettings.shareImage} onChange={(v) => set({ seoSettings: { ...s.seoSettings, shareImage: v } })} />
        <Field label="SEO title"><input className="field" maxLength={160} value={s.seoSettings.title} onChange={(e) => set({ seoSettings: { ...s.seoSettings, title: e.target.value } })} /></Field>
        <Field label="SEO description"><textarea rows={3} maxLength={320} className="field" value={s.seoSettings.description} onChange={(e) => set({ seoSettings: { ...s.seoSettings, description: e.target.value } })} /></Field>
      </section>
      <section className={section}>
        <h2 className="text-lg font-extrabold sm:col-span-2">Feature Visibility</h2>
        <Toggle checked={s.featureSettings.showGallery} onChange={(v) => set({ featureSettings: { ...s.featureSettings, showGallery: v } })} label="Show homepage gallery" />
        <Toggle checked={s.featureSettings.showTestimonials} onChange={(v) => set({ featureSettings: { ...s.featureSettings, showTestimonials: v } })} label="Show homepage testimonials" />
        <Toggle checked={s.featureSettings.showMobileCta} onChange={(v) => set({ featureSettings: { ...s.featureSettings, showMobileCta: v } })} label="Show mobile call / book bar" />
      </section>
    </form>
  );
}
