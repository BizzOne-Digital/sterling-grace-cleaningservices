"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Badge, Empty, Field, Modal, PageTitle, Spinner, Toggle, api, useConfirm, useToast } from "@/components/admin/ui";
import { SafeImage } from "@/components/shared/safe-image";
import { ServiceIcon } from "@/components/shared/icons";
import type { ServiceIcon as IconName } from "@/config/site";
import { slugify } from "@/lib/utils";

type Svc = {
  _id?: string; title: string; slug: string; shortDescription: string; description: string; image: string; icon: IconName;
  features: string[]; isActive: boolean; sortOrder: number; seoTitle: string; seoDescription: string;
};
const blank: Svc = { title: "", slug: "", shortDescription: "", description: "", image: "", icon: "sparkles", features: [], isActive: true, sortOrder: 0, seoTitle: "", seoDescription: "" };
const ICONS: IconName[] = ["home", "building", "sparkles", "box", "hardhat", "settings"];

export function ServicesManager() {
  const toast = useToast();
  const { confirm, dialog } = useConfirm();
  const [items, setItems] = useState<Svc[] | null>(null);
  const [editing, setEditing] = useState<Svc | null>(null);

  const load = useCallback(() => api<{ items: Svc[] }>("/api/services").then((r) => setItems(r.items)).catch((e) => toast("error", e.message)), [toast]);
  useEffect(() => { load(); }, [load]);

  async function patch(s: Svc, body: Partial<Svc>) {
    try { await api(`/api/services/${s._id}`, { method: "PATCH", json: body }); } catch (e) { toast("error", (e as Error).message); }
  }

  async function move(i: number, dir: -1 | 1) {
    if (!items) return;
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
    await Promise.all(next.map((s, idx) => (s.sortOrder !== idx ? patch(s, { sortOrder: idx }) : null)));
    toast("success", "Order updated");
    load();
  }

  async function remove(s: Svc) {
    if (!(await confirm("Delete service?", `"${s.title}" will be removed from the website.`))) return;
    try { await api(`/api/services/${s._id}`, { method: "DELETE" }); toast("success", "Service deleted"); load(); } catch (e) { toast("error", (e as Error).message); }
  }

  return (
    <>
      <PageTitle
        title="Services"
        text="Services shown on the website. If none exist here, the website shows the default proposed services. Run the seed script to import them."
        action={<button type="button" className="btn-primary" onClick={() => setEditing({ ...blank, sortOrder: items?.length ?? 0 })}><Plus className="h-5 w-5" aria-hidden />Add Service</button>}
      />
      {!items ? <Spinner /> : items.length === 0 ? <Empty>No services in the database yet.</Empty> : (
        <ul className="space-y-3">
          {items.map((s, i) => (
            <li key={s._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-3 sm:flex-nowrap">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-sage"><SafeImage src={s.image} alt="" fill sizes="96px" className="object-cover" /></div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-heading font-bold text-forest"><ServiceIcon name={s.icon} className="h-4 w-4" />{s.title}</p>
                <p className="truncate text-sm text-muted">/services/{s.slug}</p>
              </div>
              <Toggle checked={s.isActive} label={s.isActive ? "Visible" : "Hidden"} onChange={async (v) => { await patch(s, { isActive: v }); load(); }} />
              <div className="flex gap-1">
                <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-sage disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${s.title} up`}><ArrowUp className="h-4 w-4" /></button>
                <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-sage disabled:opacity-30" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${s.title} down`}><ArrowDown className="h-4 w-4" /></button>
                <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-sage" onClick={() => setEditing(s)} aria-label={`Edit ${s.title}`}><Pencil className="h-4 w-4" /></button>
                <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" onClick={() => remove(s)} aria-label={`Delete ${s.title}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <ServiceEditor initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      {dialog}
    </>
  );
}

function ServiceEditor({ initial, onClose, onSaved }: { initial: Svc; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [s, setS] = useState<Svc>(initial);
  const [features, setFeatures] = useState(initial.features.join("\n"));
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Svc>(k: K, v: Svc[K]) => setS((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { _id, ...body } = s;
    const payload = { ...body, features: features.split("\n").map((f) => f.trim()).filter(Boolean) };
    try {
      await api(_id ? `/api/services/${_id}` : "/api/services", { method: _id ? "PATCH" : "POST", json: payload });
      toast("success", "Service saved");
      onSaved();
    } catch (err) { toast("error", (err as Error).message); }
    setBusy(false);
  }

  return (
    <Modal title={initial._id ? "Edit Service" : "Add Service"} onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Field label="Title"><input required className="field" value={s.title} onChange={(e) => { set("title", e.target.value); if (!initial._id) set("slug", slugify(e.target.value)); }} /></Field>
        <Field label="Slug"><input required className="field" value={s.slug} onChange={(e) => set("slug", slugify(e.target.value))} /></Field>
        <Field label="Icon">
          <select className="field" value={s.icon} onChange={(e) => set("icon", e.target.value as IconName)}>{ICONS.map((i) => <option key={i}>{i}</option>)}</select>
        </Field>
        <div className="flex items-end"><Toggle checked={s.isActive} onChange={(v) => set("isActive", v)} label="Show on website" /></div>
        <Field label="Short description" className="sm:col-span-2"><textarea rows={2} maxLength={300} className="field" value={s.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></Field>
        <Field label="Detailed description" className="sm:col-span-2"><textarea rows={5} className="field" value={s.description} onChange={(e) => set("description", e.target.value)} /></Field>
        <Field label="Features / cleaning scope (one per line)" className="sm:col-span-2"><textarea rows={4} className="field" value={features} onChange={(e) => setFeatures(e.target.value)} /></Field>
        <div className="sm:col-span-2"><ImageUploader label="Service image" folder="pages" value={s.image} onChange={(v) => set("image", v)} /></div>
        <Field label="SEO title"><input className="field" maxLength={160} value={s.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} /></Field>
        <Field label="SEO description"><input className="field" maxLength={320} value={s.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} /></Field>
        <div className="flex justify-end gap-2 sm:col-span-2">
          {!s.isActive && <span className="mr-auto self-center"><Badge value="hidden" /></span>}
          <button type="button" className="btn-outline min-h-11" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary min-h-11" disabled={busy}>{busy ? "Saving..." : "Save Service"}</button>
        </div>
      </form>
    </Modal>
  );
}
