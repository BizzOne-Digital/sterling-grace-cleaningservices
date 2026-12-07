"use client";

import { useState } from "react";
import { Controller, useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send, Star } from "lucide-react";
import type { z } from "zod";
import { testimonialSchema } from "@/lib/validation";
import { CheckboxField, FormAlert, Honeypot, SelectField, TextAreaField, TextField, postJson } from "@/components/shared/form-fields";
import { cn } from "@/lib/utils";

type In = z.input<typeof testimonialSchema>;
type Out = z.output<typeof testimonialSchema>;

export function FeedbackForm({ services }: { services: string[] }) {
  const [status, setStatus] = useState<{ type: "error" | "success"; msg: string } | null>(null);
  const { register, control, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<In, unknown, Out>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: { service: "", rating: 0, website: "" },
  });

  const onSubmit = async (data: Out) => {
    setStatus(null);
    const res = await postJson("/api/testimonials", data).catch(() => null);
    if (res?.ok) {
      reset();
      return setStatus({ type: "success", msg: "Thank you for your feedback. Reviews are checked by our team before they appear on the website." });
    }
    if (res?.body.fields) for (const [k, v] of Object.entries(res.body.fields)) setError(k as Path<In>, { message: v });
    setStatus({ type: "error", msg: res?.body.error || "We could not submit your review. Please try again." });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card relative grid gap-5 p-6 sm:grid-cols-2 sm:p-9">
      {status && <div className="sm:col-span-2"><FormAlert type={status.type}>{status.msg}</FormAlert></div>}
      <Honeypot {...register("website")} />
      <TextField label="Your Name" required autoComplete="name" error={errors.customerName?.message} {...register("customerName")} />
      <SelectField label="Service Received" options={services} placeholder="Choose a service" error={errors.service?.message} {...register("service")} />
      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <fieldset className="sm:col-span-2">
            <legend className="field-label">Rating <span className="text-red-700" aria-hidden>*</span></legend>
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="cursor-pointer rounded-lg p-1.5 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-leaf">
                  <input type="radio" name="rating" value={n} checked={Number(field.value) === n} onChange={() => field.onChange(n)} className="sr-only" />
                  <Star className={cn("h-8 w-8 transition", Number(field.value) >= n ? "fill-gold text-gold" : "text-line hover:text-gold/60")} aria-hidden />
                  <span className="sr-only">{n} star{n > 1 ? "s" : ""}</span>
                </label>
              ))}
            </div>
            {errors.rating && <p className="field-error" role="alert">{errors.rating.message}</p>}
          </fieldset>
        )}
      />
      <TextAreaField label="Your Review" required rows={5} className="sm:col-span-2" error={errors.review?.message} {...register("review")} />
      <div className="sm:col-span-2">
        <CheckboxField label="I consent to Sterling Grace Cleaning Services publishing my name and review on this website." error={errors.consentToPublish?.message} {...register("consentToPublish")} />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Send className="h-5 w-5" aria-hidden />}
          {isSubmitting ? "Submitting..." : "Submit Review"}
        </button>
      </div>
    </form>
  );
}
