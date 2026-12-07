"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";
import type { z } from "zod";
import { FREQUENCIES, PROPERTY_TYPES } from "@/config/site";
import { bookingSchema, todayISO } from "@/lib/validation";
import { CheckboxField, FormAlert, Honeypot, SelectField, TextAreaField, TextField, postJson } from "@/components/shared/form-fields";

type In = z.input<typeof bookingSchema>;
type Out = z.output<typeof bookingSchema>;

export function BookingForm({ services, timeSlots, initialService }: { services: { title: string; slug: string }[]; timeSlots: string[]; initialService?: string }) {
  const [serverError, setServerError] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<In, unknown, Out>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { service: initialService ?? "", email: "", additionalDetails: "", website: "" },
    mode: "onTouched",
  });

  const onSubmit = async (data: Out) => {
    setServerError("");
    const res = await postJson("/api/bookings", data).catch(() => null);
    if (!res) return setServerError("We could not reach the server. Please check your connection and try again.");
    if (res.ok) {
      setReference(String(res.body.referenceNumber));
      reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (res.body.fields) for (const [k, v] of Object.entries(res.body.fields)) setError(k as Path<In>, { message: v });
    setServerError(res.body.error || "Something went wrong. Please try again or call us.");
  };

  if (reference) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-8 text-center sm:p-12" role="status">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald" strokeWidth={1.5} aria-hidden />
        <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">Request Received</h2>
        <p className="mx-auto mt-4 max-w-lg leading-relaxed text-muted">
          Thank you for requesting a cleaning appointment with Sterling Grace Cleaning Services. We have received your request and will contact you to confirm availability and pricing.
        </p>
        <p className="mt-6 inline-block rounded-xl bg-sage px-5 py-3 font-heading font-bold text-forest">Reference: {reference}</p>
        <p className="mt-3 text-sm text-muted">Please keep this reference for your records. Your appointment is not confirmed until we contact you.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" className="btn-outline" onClick={() => setReference(null)}>Submit Another Request</button>
          <Link href="/" className="btn-primary">Back to Home</Link>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card relative space-y-6 p-6 sm:p-9" aria-describedby="booking-required">
      <div>
        <h2 className="text-2xl font-extrabold">Appointment Request</h2>
        <p id="booking-required" className="mt-1 text-sm text-muted">Fields marked <span className="text-red-700">*</span> are required.</p>
      </div>
      {serverError && <FormAlert type="error">{serverError}</FormAlert>}
      <Honeypot {...register("website")} />

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-heading text-sm font-bold tracking-[0.14em] text-emerald uppercase">Your Details</legend>
        <TextField label="Full Name" required autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
        <TextField label="Phone Number" required type="tel" autoComplete="tel" inputMode="tel" error={errors.phone?.message} {...register("phone")} />
        <TextField label="Email Address" type="email" autoComplete="email" className="sm:col-span-2" error={errors.email?.message} {...register("email")} />
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-heading text-sm font-bold tracking-[0.14em] text-emerald uppercase">Service & Property</legend>
        <SelectField label="Service Type" required options={services.map((s) => ({ value: s.title, label: s.title }))} placeholder="Choose a service" error={errors.service?.message} {...register("service")} />
        <SelectField label="Property Type" required options={[...PROPERTY_TYPES]} placeholder="Choose property type" error={errors.propertyType?.message} {...register("propertyType")} />
        <TextField label="Property Address" required autoComplete="street-address" className="sm:col-span-2" error={errors.propertyAddress?.message} {...register("propertyAddress")} />
        <TextField label="City" required autoComplete="address-level2" error={errors.city?.message} {...register("city")} />
        <TextField label="ZIP Code" required autoComplete="postal-code" inputMode="numeric" error={errors.zipCode?.message} {...register("zipCode")} />
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-heading text-sm font-bold tracking-[0.14em] text-emerald uppercase">Preferred Schedule</legend>
        <TextField label="Preferred Date" required type="date" min={todayISO()} error={errors.preferredDate?.message} {...register("preferredDate")} />
        <SelectField label="Preferred Time" required options={timeSlots} placeholder="Choose a time" error={errors.preferredTime?.message} {...register("preferredTime")} />
        <SelectField label="Cleaning Frequency" required className="sm:col-span-2" options={[...FREQUENCIES]} placeholder="Choose frequency" error={errors.frequency?.message} {...register("frequency")} />
        <TextAreaField label="Additional Details" className="sm:col-span-2" placeholder="Rooms, special requests, access notes, or anything else we should know." error={errors.additionalDetails?.message} {...register("additionalDetails")} />
      </fieldset>

      <CheckboxField
        label={<>I agree that Sterling Grace Cleaning Services may contact me about this request. See our <Link href="/privacy" className="font-semibold text-emerald underline">privacy information</Link>.</>}
        error={errors.consent?.message}
        {...register("consent")}
      />

      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <CalendarCheck className="h-5 w-5" aria-hidden />}
        {isSubmitting ? "Sending Request..." : "Request Appointment"}
      </button>
    </form>
  );
}
