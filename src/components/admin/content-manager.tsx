"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Field, PageTitle, Spinner, api, useToast } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const PAGES = [
  { id: "home", label: "Homepage" },
  { id: "about", label: "About" },
  { id: "faq", label: "FAQ" },
  { id: "pricing", label: "Pricing" },
  { id: "contact", label: "Contact" },
  { id: "footer", label: "Footer" },
] as const;

type Faq = { q: string; a: string };
type Values = Record<string, string | Faq[]>;

const labelize = (k: string) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

export function ContentManager() {
  const toast = useToast();
  const [page, setPage] = useState<(typeof PAGES)[number]["id"]>("home");
  const [defaults, setDefaults] = useState<Values | null>(null);
  const [values, setValues] = useState<Values>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ defaults: Values; sections: Values }>(`/api/content/${page}`)
      .then((r) => { setDefaults(r.defaults); setValues({ ...r.defaults, ...r.sections }); })
      .catch((e) => toast("error", e.message));
  }, [page, toast]);

  async function save() {
    setBusy(true);
    try {
      await api(`/api/content/${page}`, { method: "PUT", json: values });
      toast("success", "Content saved and published");
    } catch (e) { toast("error", (e as Error).message); }
    setBusy(false);
  }

  return (
    <>
      <PageTitle title="Website Content" text="Edit headings, text and images. Empty fields fall back to the default copy." />
      <div className="mb-5 flex flex-wrap gap-2" role="tablist">
        {PAGES.map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={page === p.id} onClick={() => { if (p.id !== page) { setDefaults(null); setPage(p.id); } }} className={cn("min-h-10 rounded-xl px-4 text-sm font-semibold", page === p.id ? "bg-forest text-white" : "bg-white text-ink hover:bg-sage")}>{p.label}</button>
        ))}
      </div>
      {!defaults ? <Spinner /> : (
        <div className="grid gap-5 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 sm:p-7">
          {Object.keys(defaults).map((k) => {
            const v = values[k];
            if (Array.isArray(v)) return <FaqEditor key={k} items={v} onChange={(items) => setValues({ ...values, [k]: items })} />;
            if (/image/i.test(k)) return <ImageUploader key={k} label={labelize(k)} folder="pages" value={String(v ?? "")} onChange={(url) => setValues({ ...values, [k]: url })} />;
            const long = String(defaults[k]).length > 90;
            return (
              <Field key={k} label={labelize(k)} className={long ? "sm:col-span-2" : ""}>
                {long ? <textarea rows={4} className="field" value={String(v ?? "")} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
                  : <input className="field" value={String(v ?? "")} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />}
              </Field>
            );
          })}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" className="btn-outline min-h-11" onClick={() => setValues({ ...defaults })}>Reset to Defaults</button>
            <button type="button" className="btn-primary min-h-11" disabled={busy} onClick={save}>{busy ? "Saving..." : "Save & Publish"}</button>
          </div>
        </div>
      )}
    </>
  );
}

function FaqEditor({ items, onChange }: { items: Faq[]; onChange: (i: Faq[]) => void }) {
  const update = (i: number, patch: Partial<Faq>) => onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  return (
    <div className="space-y-4 sm:col-span-2">
      {items.map((it, i) => (
        <div key={i} className="rounded-xl border border-line p-4">
          <div className="mb-2 flex items-center justify-between"><span className="text-sm font-bold text-muted">Question {i + 1}</span>
            <button type="button" className="flex h-9 w-9 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" onClick={() => onChange(items.filter((_, idx) => idx !== i))} aria-label={`Remove question ${i + 1}`}><Trash2 className="h-4 w-4" /></button>
          </div>
          <input className="field mb-2" aria-label="Question" value={it.q} onChange={(e) => update(i, { q: e.target.value })} />
          <textarea rows={3} className="field" aria-label="Answer" value={it.a} onChange={(e) => update(i, { a: e.target.value })} />
        </div>
      ))}
      <button type="button" className="btn-outline min-h-10 text-sm" onClick={() => onChange([...items, { q: "", a: "" }])}><Plus className="h-4 w-4" aria-hidden />Add Question</button>
    </div>
  );
}
