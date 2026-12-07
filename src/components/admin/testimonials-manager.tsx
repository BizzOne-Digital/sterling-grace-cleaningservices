"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Pencil, Star, Trash2, X } from "lucide-react";
import { Badge, Empty, Field, Modal, PageTitle, Spinner, Toggle, api, useConfirm, useToast } from "@/components/admin/ui";
import { formatDate, cn } from "@/lib/utils";

type T = { _id: string; customerName: string; service: string; rating: number; review: string; consentToPublish: boolean; status: string; isFeatured: boolean; isPublished: boolean; createdAt: string };

export function TestimonialsManager() {
  const toast = useToast();
  const { confirm, dialog } = useConfirm();
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState<T[] | null>(null);
  const [editing, setEditing] = useState<T | null>(null);

  const load = useCallback(() => {
    api<{ items: T[] }>(`/api/testimonials?status=${status}`).then((r) => setItems(r.items)).catch((e) => toast("error", e.message));
  }, [status, toast]);
  useEffect(() => { load(); }, [load]);

  async function patch(t: T, body: Partial<T>, msg: string) {
    try { await api(`/api/testimonials/${t._id}`, { method: "PATCH", json: body }); toast("success", msg); load(); } catch (e) { toast("error", (e as Error).message); }
  }
  async function remove(t: T) {
    if (!(await confirm("Remove review?", `The review from ${t.customerName} will be permanently deleted.`))) return;
    try { await api(`/api/testimonials/${t._id}`, { method: "DELETE" }); toast("success", "Review removed"); load(); } catch (e) { toast("error", (e as Error).message); }
  }

  return (
    <>
      <PageTitle title="Testimonials" text="Reviews only appear on the website when approved, published, and submitted with consent." />
      <div className="mb-5 flex gap-2">
        {["pending", "approved", "rejected", ""].map((s) => (
          <button key={s || "all"} type="button" onClick={() => { if (s !== status) { setItems(null); setStatus(s); } }} className={cn("min-h-10 rounded-xl px-4 text-sm font-semibold capitalize", status === s ? "bg-forest text-white" : "bg-white hover:bg-sage")}>{s || "All"}</button>
        ))}
      </div>
      {!items ? <Spinner /> : items.length === 0 ? <Empty>No reviews in this list.</Empty> : (
        <ul className="space-y-4">
          {items.map((t) => (
            <li key={t._id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-heading font-bold text-forest">{t.customerName}</p>
                <span className="flex" aria-label={`${t.rating} stars`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn("h-4 w-4", n <= t.rating ? "fill-gold text-gold" : "text-line")} aria-hidden />)}</span>
                <Badge value={t.status} />
                {t.isPublished && <Badge value="published" />}
                {!t.consentToPublish && <span className="text-xs font-semibold text-red-700">No publishing consent</span>}
                <span className="ml-auto text-sm text-muted">{t.service} &middot; {formatDate(t.createdAt)}</span>
              </div>
              <p className="mt-3 leading-relaxed whitespace-pre-line">{t.review}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {t.status !== "approved" && <button type="button" className="btn-primary min-h-10 px-4 text-sm" onClick={() => patch(t, { status: "approved", isPublished: t.consentToPublish }, "Review approved")}><Check className="h-4 w-4" aria-hidden />Approve</button>}
                {t.status !== "rejected" && <button type="button" className="btn-outline min-h-10 px-4 text-sm" onClick={() => patch(t, { status: "rejected" }, "Review rejected")}><X className="h-4 w-4" aria-hidden />Reject</button>}
                {t.status === "approved" && (
                  <>
                    <Toggle checked={t.isPublished} label="Published" onChange={(v) => patch(t, { isPublished: v }, v ? "Review published" : "Review unpublished")} />
                    <Toggle checked={t.isFeatured} label="Featured" onChange={(v) => patch(t, { isFeatured: v }, "Review updated")} />
                    <button type="button" className="btn-outline min-h-10 px-3 text-sm" onClick={() => setEditing(t)}><Pencil className="h-4 w-4" aria-hidden />Edit</button>
                  </>
                )}
                <button type="button" className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" onClick={() => remove(t)} aria-label="Remove review"><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <EditReview t={editing} onClose={() => setEditing(null)} onSave={(body) => { patch(editing, body, "Review updated"); setEditing(null); }} />}
      {dialog}
    </>
  );
}

function EditReview({ t, onClose, onSave }: { t: T; onClose: () => void; onSave: (b: Partial<T>) => void }) {
  const [name, setName] = useState(t.customerName);
  const [review, setReview] = useState(t.review);
  return (
    <Modal title="Edit Review" onClose={onClose} size="sm">
      <p className="mb-4 text-sm text-muted">Only correct obvious typos or formatting. Do not change the meaning of a customer review.</p>
      <Field label="Customer name"><input className="field" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Review" className="mt-4"><textarea rows={6} className="field" value={review} onChange={(e) => setReview(e.target.value)} /></Field>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn-outline min-h-11" onClick={onClose}>Cancel</button>
        <button type="button" className="btn-primary min-h-11" onClick={() => onSave({ customerName: name, review })}>Save</button>
      </div>
    </Modal>
  );
}
