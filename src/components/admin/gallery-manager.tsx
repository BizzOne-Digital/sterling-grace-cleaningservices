"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Empty, Field, Modal, PageTitle, Spinner, Toggle, api, useConfirm, useToast } from "@/components/admin/ui";
import { SafeImage } from "@/components/shared/safe-image";

type Item = { _id?: string; title: string; image: string; altText: string; category: string; sortOrder: number; isActive: boolean };

export function GalleryManager() {
  const toast = useToast();
  const { confirm, dialog } = useConfirm();
  const [items, setItems] = useState<Item[] | null>(null);
  const [editing, setEditing] = useState<Item | null>(null);
  const load = useCallback(() => api<{ items: Item[] }>("/api/gallery").then((r) => setItems(r.items)).catch((e) => toast("error", e.message)), [toast]);
  useEffect(() => { load(); }, [load]);

  const patch = (it: Item, body: Partial<Item>) => api(`/api/gallery/${it._id}`, { method: "PATCH", json: body }).catch((e) => toast("error", e.message));

  async function move(i: number, dir: -1 | 1) {
    if (!items) return;
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
    await Promise.all(next.map((s, idx) => (s.sortOrder !== idx ? patch(s, { sortOrder: idx }) : null)));
    load();
  }

  async function remove(it: Item) {
    if (!(await confirm("Delete image?", `"${it.title}" will be removed from the gallery.`))) return;
    try { await api(`/api/gallery/${it._id}`, { method: "DELETE" }); toast("success", "Image deleted"); load(); } catch (e) { toast("error", (e as Error).message); }
  }

  return (
    <>
      <PageTitle title="Gallery" text="When the gallery is empty, the website shows default branded photos." action={<button type="button" className="btn-primary" onClick={() => setEditing({ title: "", image: "", altText: "", category: "General", sortOrder: items?.length ?? 0, isActive: true })}><Plus className="h-5 w-5" aria-hidden />Add Image</button>} />
      {!items ? <Spinner /> : items.length === 0 ? <Empty>No gallery images yet.</Empty> : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((it, i) => (
            <li key={it._id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="relative aspect-[16/10] bg-sage"><SafeImage src={it.image} alt={it.altText} fill sizes="400px" className="object-cover" /></div>
              <div className="p-4">
                <p className="font-heading font-bold text-forest">{it.title}</p>
                <p className="text-sm text-muted">{it.category}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <Toggle checked={it.isActive} label={it.isActive ? "Visible" : "Hidden"} onChange={async (v) => { await patch(it, { isActive: v }); load(); }} />
                  <div className="flex">
                    <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-sage disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move earlier"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-sage disabled:opacity-30" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move later"><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-sage" onClick={() => setEditing(it)} aria-label={`Edit ${it.title}`}><Pencil className="h-4 w-4" /></button>
                    <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" onClick={() => remove(it)} aria-label={`Delete ${it.title}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <GalleryEditor initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      {dialog}
    </>
  );
}

function GalleryEditor({ initial, onClose, onSaved }: { initial: Item; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [it, setIt] = useState(initial);
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!it.image) return toast("error", "Please upload an image");
    setBusy(true);
    const { _id, ...body } = it;
    try {
      await api(_id ? `/api/gallery/${_id}` : "/api/gallery", { method: _id ? "PATCH" : "POST", json: body });
      toast("success", "Gallery updated");
      onSaved();
    } catch (err) { toast("error", (err as Error).message); }
    setBusy(false);
  }
  return (
    <Modal title={initial._id ? "Edit Image" : "Add Image"} onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><ImageUploader label="Image" folder="gallery" value={it.image} onChange={(v) => setIt({ ...it, image: v })} /></div>
        <Field label="Title"><input required className="field" value={it.title} onChange={(e) => setIt({ ...it, title: e.target.value })} /></Field>
        <Field label="Category"><input className="field" value={it.category} onChange={(e) => setIt({ ...it, category: e.target.value })} /></Field>
        <Field label="Alt text (describe the image)" className="sm:col-span-2"><input required minLength={3} className="field" value={it.altText} onChange={(e) => setIt({ ...it, altText: e.target.value })} /></Field>
        <Toggle checked={it.isActive} onChange={(v) => setIt({ ...it, isActive: v })} label="Show on website" />
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-outline min-h-11" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary min-h-11" disabled={busy}>{busy ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </Modal>
  );
}
