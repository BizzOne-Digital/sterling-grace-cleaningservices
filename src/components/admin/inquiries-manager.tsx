"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCheck, Mail, MailOpen, Phone, Search, Trash2 } from "lucide-react";
import { Badge, Empty, PageTitle, Pager, Spinner, api, useConfirm, useToast } from "@/components/admin/ui";
import { formatDate, cn } from "@/lib/utils";
import { toTelHref } from "@/lib/phone";

type Q = { _id: string; fullName: string; phone: string; email: string; subject: string; message: string; status: string; createdAt: string };

export function InquiriesManager() {
  const toast = useToast();
  const { confirm, dialog } = useConfirm();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: Q[]; pages: number } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ q, status, page: String(page) });
    api<{ items: Q[]; pages: number }>(`/api/contact?${qs}`).then(setData).catch((e) => toast("error", e.message));
  }, [q, status, page, toast]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  async function setStat(item: Q, s: string, msg?: string) {
    try { await api(`/api/contact/${item._id}`, { method: "PATCH", json: { status: s } }); if (msg) toast("success", msg); load(); } catch (e) { toast("error", (e as Error).message); }
  }
  async function remove(item: Q) {
    if (!(await confirm("Delete message?", `The message from ${item.fullName} will be permanently deleted.`))) return;
    try { await api(`/api/contact/${item._id}`, { method: "DELETE" }); toast("success", "Message deleted"); load(); } catch (e) { toast("error", (e as Error).message); }
  }

  return (
    <>
      <PageTitle title="Contact Inquiries" />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1"><span className="sr-only">Search</span><Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden /><input className="field pl-9" placeholder="Search messages" value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} /></label>
        <select className="field sm:w-48" aria-label="Filter by status" value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
          <option value="">All</option><option value="unread">Unread</option><option value="read">Read</option><option value="resolved">Resolved</option>
        </select>
      </div>
      {!data ? <Spinner /> : data.items.length === 0 ? <Empty>No messages found.</Empty> : (
        <ul className="space-y-3">
          {data.items.map((m) => {
            const open = openId === m._id;
            return (
              <li key={m._id} className={cn("rounded-2xl border bg-white", m.status === "unread" ? "border-leaf" : "border-line")}>
                <button type="button" aria-expanded={open} className="flex w-full flex-wrap items-center gap-3 p-4 text-left" onClick={() => { setOpenId(open ? null : m._id); if (!open && m.status === "unread") setStat(m, "read"); }}>
                  <span className={cn("font-heading text-forest", m.status === "unread" ? "font-extrabold" : "font-semibold")}>{m.fullName}</span>
                  <span className="text-muted">{m.subject}</span>
                  <span className="ml-auto flex items-center gap-3 text-sm text-muted"><Badge value={m.status} />{formatDate(m.createdAt)}</span>
                </button>
                {open && (
                  <div className="border-t border-line p-4">
                    <p className="whitespace-pre-line">{m.message}</p>
                    <div className="mt-4 flex flex-wrap gap-2 text-sm">
                      <a href={toTelHref(m.phone)} className="btn-outline min-h-10 px-3"><Phone className="h-4 w-4" aria-hidden />{m.phone}</a>
                      {m.email && <a href={`mailto:${m.email}`} className="btn-outline min-h-10 px-3"><Mail className="h-4 w-4" aria-hidden />{m.email}</a>}
                      {m.status !== "unread" && <button type="button" className="btn-outline min-h-10 px-3" onClick={() => setStat(m, "unread", "Marked unread")}><MailOpen className="h-4 w-4" aria-hidden />Mark Unread</button>}
                      {m.status !== "resolved" && <button type="button" className="btn-primary min-h-10 px-3" onClick={() => setStat(m, "resolved", "Marked resolved")}><CheckCheck className="h-4 w-4" aria-hidden />Mark Resolved</button>}
                      <button type="button" className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" onClick={() => remove(m)} aria-label="Delete message"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {data && <Pager page={page} pages={data.pages} onPage={setPage} />}
      {dialog}
    </>
  );
}
