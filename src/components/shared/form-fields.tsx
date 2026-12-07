"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

type Base = { label: string; error?: string; hint?: string; required?: boolean; className?: string };

function Wrap({ id, label, error, hint, required, className, children }: Base & { id: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label} {required ? <span className="text-red-700" aria-hidden>*</span> : <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

const aria = (id: string, error?: string, hint?: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-err` : hint ? `${id}-hint` : undefined,
});

export const TextField = forwardRef<HTMLInputElement, Base & React.InputHTMLAttributes<HTMLInputElement>>(function TextField(
  { label, error, hint, required, className, ...props },
  ref,
) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <input ref={ref} id={id} className="field" aria-required={required} {...aria(id, error, hint)} {...props} />
    </Wrap>
  );
});

export const SelectField = forwardRef<HTMLSelectElement, Base & React.SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { value: string; label: string })[]; placeholder?: string }>(
  function SelectField({ label, error, hint, required, className, options, placeholder, ...props }, ref) {
    const id = useId();
    return (
      <Wrap id={id} label={label} error={error} hint={hint} required={required} className={className}>
        <select ref={ref} id={id} className={cn("field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23073D26%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_14px_center] bg-no-repeat pr-10")} aria-required={required} {...aria(id, error, hint)} {...props}>
          <option value="">{placeholder ?? "Select an option"}</option>
          {options.map((o) => {
            const v = typeof o === "string" ? { value: o, label: o } : o;
            return <option key={v.value} value={v.value}>{v.label}</option>;
          })}
        </select>
      </Wrap>
    );
  },
);

export const TextAreaField = forwardRef<HTMLTextAreaElement, Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextAreaField(
  { label, error, hint, required, className, ...props },
  ref,
) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <textarea ref={ref} id={id} rows={4} className="field resize-y" aria-required={required} {...aria(id, error, hint)} {...props} />
    </Wrap>
  );
});

export const CheckboxField = forwardRef<HTMLInputElement, { label: React.ReactNode; error?: string } & React.InputHTMLAttributes<HTMLInputElement>>(function CheckboxField(
  { label, error, ...props },
  ref,
) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[15px] text-ink">
        <input ref={ref} id={id} type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-forest" {...aria(id, error)} {...props} />
        <span>{label}</span>
      </label>
      {error && <p id={`${id}-err`} className="field-error" role="alert">{error}</p>}
    </div>
  );
});

/** Hidden honeypot field to catch automated spam. */
export function Honeypot(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Website<input type="text" tabIndex={-1} autoComplete="off" {...props} /></label>
    </div>
  );
}

export function FormAlert({ type, children }: { type: "error" | "success"; children: React.ReactNode }) {
  return (
    <div role={type === "error" ? "alert" : "status"} className={cn("rounded-xl border px-4 py-3 text-[15px]", type === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-leaf/40 bg-sage text-forest")}>
      {children}
    </div>
  );
}

/** POST JSON and map server field errors back onto the form. */
export async function postJson(url: string, data: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body: body as { error?: string; fields?: Record<string, string>; [k: string]: unknown } };
}
