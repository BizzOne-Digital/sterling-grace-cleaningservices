"use client";

import { useState } from "react";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import type { z } from "zod";
import { contactSchema } from "@/lib/validation";
import { FormAlert, Honeypot, TextAreaField, TextField, postJson } from "@/components/shared/form-fields";

type In = z.input<typeof contactSchema>;
type Out = z.output<typeof contactSchema>;

export function ContactForm() {
  const [status, setStatus] = useState<{ type: "error" | "success"; msg: string } | null>(null);
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<In, unknown, Out>({
    resolver: zodResolver(contactSchema),
    defaultValues: { email: "", website: "" },
    mode: "onTouched",
  });

  const onSubmit = async (data: Out) => {
    setStatus(null);
    const res = await postJson("/api/contact", data).catch(() => null);
    if (res?.ok) {
      reset();
      return setStatus({ type: "success", msg: "Thank you for your message. We have received it and will get back to you as soon as possible." });
    }
    if (res?.body.fields) for (const [k, v] of Object.entries(res.body.fields)) setError(k as Path<In>, { message: v });
    setStatus({ type: "error", msg: res?.body.error || "We could not send your message. Please try again or call us." });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card relative grid gap-5 p-6 sm:grid-cols-2 sm:p-9">
      <h2 className="text-2xl font-extrabold sm:col-span-2">Send Us a Message</h2>
      {status && <div className="sm:col-span-2"><FormAlert type={status.type}>{status.msg}</FormAlert></div>}
      <Honeypot {...register("website")} />
      <TextField label="Full Name" required autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
      <TextField label="Phone Number" required type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
      <TextField label="Email Address" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField label="Subject" required error={errors.subject?.message} {...register("subject")} />
      <TextAreaField label="Message" required rows={5} className="sm:col-span-2" error={errors.message?.message} {...register("message")} />
      <div className="sm:col-span-2">
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Send className="h-5 w-5" aria-hidden />}
          {isSubmitting ? "Sending..." : "Send Message"}
        </button>
      </div>
    </form>
  );
}
