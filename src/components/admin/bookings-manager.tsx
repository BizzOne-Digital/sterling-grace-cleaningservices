"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Phone, Search, Trash2 } from "lucide-react";
import { BOOKING_STATUSES } from "@/config/site";
import { formatDate } from "@/lib/utils";
import { toTelHref } from "@/lib/phone";
import { Badge, Empty, Field, Modal, PageTitle, Pager, Spinner, api, useConfirm, useToast } from "@/components/admin/ui";

type Booking = {
  _id: string; referenceNumber: string; fullName: string; phone: string; email: string; service: string;
  propertyType: string; propertyAddress: string; city: string; zipCode: string; preferredDate: string; preferredTime: string;
  frequency: string; additionalDetails: string; status: string; adminNotes: string; confirmedDate?: string; confirmedTime?: string; createdAt: string;
};

export function BookingsManager() {
  const params = useSearchParams();
  const toast = useToast();
  const { confirm, dialog } = useConfirm();
  const [filters, setFilters] = useState({ q: "", status: params.get("status") || "", service: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: Booking[]; pages: number; total: number } | null>(null);
  const [services, setServices] = useState<string[]>([]);
  const [selected, setSelected] = useState<Booking | null>(null);

  const load = useCallback(async () => {
    const qs = new URLSearchParams({ ...filters, page: String(page) });
    try {
      setData(await api(`/api/bookings?${qs}`));
    } catch (e) {
      toast("error", (e as Error).message);
    }
  }, [filters, page, toast]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    api<{ items: { title: string }[] }>("/api/services").then((r) => setServices(r.items.map((s) => s.title))).catch(() => {});
  }, []);

  const set = (k: keyof typeof filters, v: string) => { setPage(1); setFilters((f) => ({ ...f, [k]: v })); };

  async function remove(b: Booking) {
    if (!(await confirm("Delete booking?", `This permanently deletes ${b.referenceNumber} for ${b.fullName}.`))) return;
    try {
      await api(`/api/bookings/${b._id}`, { method: "DELETE" });
      toast("success", "Booking deleted");
      setSelected(null);
      load();
    } catch (e) { toast("error", (e as Error).message); }
  }

  return (
    <>
      <PageTitle title="Bookings" text={data ? `${data.total} appointment request${data.total === 1 ? "" : "s"}` : undefined} />
      <div className="mb-5 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 xl:grid-cols-5">
        <label className="relative xl:col-span-2">
          <span className="sr-only">Search</span>
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className="field pl-9" placeholder="Search name, phone, email, reference, city" value={filters.q} onChange={(e) => set("q", e.target.value)} />
        </label>
        <select className="field" aria-label="Filter by status" value={filters.status} onChange={(e) => set("status", e.target.value)}>
          <option value="">All statuses</option>
          {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="field" aria-label="Filter by service" value={filters.service} onChange={(e) => set("service", e.target.value)}>
          <option value="">All services</option>
          {services.map((s) => <option key={s}>{s}</option>)}
        </select>
        <div className="flex gap-2">
          <input type="date" className="field px-2" aria-label="Preferred date from" value={filters.from} onChange={(e) => set("from", e.target.value)} />
          <input type="date" className="field px-2" aria-label="Preferred date to" value={filters.to} onChange={(e) => set("to", e.target.value)} />
        </div>
      </div>

      {!data ? <Spinner /> : data.items.length === 0 ? <Empty>No bookings match these filters.</Empty> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-sage/60 text-xs tracking-wide text-muted uppercase">
              <tr><th className="p-3">Reference</th><th className="p-3">Customer</th><th className="p-3">Service</th><th className="p-3">Preferred</th><th className="p-3">Status</th><th className="p-3">Received</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.items.map((b) => (
                <tr key={b._id} className="cursor-pointer hover:bg-ivory" onClick={() => setSelected(b)}>
                  <td className="p-3"><button type="button" className="font-semibold text-emerald underline-offset-2 hover:underline" onClick={() => setSelected(b)}>{b.referenceNumber}</button></td>
                  <td className="p-3"><span className="font-semibold">{b.fullName}</span><br /><span className="text-muted">{b.phone}</span></td>
                  <td className="p-3">{b.service}</td>
                  <td className="p-3">{formatDate(b.preferredDate)}<br /><span className="text-muted">{b.preferredTime}</span></td>
                  <td className="p-3"><Badge value={b.status} /></td>
                  <td className="p-3 text-muted">{formatDate(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager page={page} pages={data.pages} onPage={setPage} />}
      {selected && <BookingDetail booking={selected} onClose={() => setSelected(null)} onSaved={(b) => { setSelected(b); load(); }} onDelete={() => remove(selected)} />}
      {dialog}
    </>
  );
}

function BookingDetail({ booking, onClose, onSaved, onDelete }: { booking: Booking; onClose: () => void; onSaved: (b: Booking) => void; onDelete: () => void }) {
  const toast = useToast();
  const [form, setForm] = useState({
    status: booking.status,
    adminNotes: booking.adminNotes || "",
    confirmedDate: booking.confirmedDate ? booking.confirmedDate.slice(0, 10) : "",
    confirmedTime: booking.confirmedTime || "",
  });
  const [busy, setBusy] = useState(false);

  async function save(patch: Partial<typeof form> = {}) {
    setBusy(true);
    try {
      const r = await api<{ item: Booking }>(`/api/bookings/${booking._id}`, { method: "PATCH", json: { ...form, ...patch } });
      setForm((f) => ({ ...f, ...patch }));
      toast("success", "Booking updated");
      onSaved(r.item);
    } catch (e) { toast("error", (e as Error).message); }
    setBusy(false);
  }

  const rows: [string, string][] = [
    ["Phone", booking.phone], ["Email", booking.email || "Not provided"], ["Service", booking.service], ["Property type", booking.propertyType],
    ["Address", `${booking.propertyAddress}, ${booking.city} ${booking.zipCode}`], ["Preferred", `${formatDate(booking.preferredDate)} at ${booking.preferredTime}`],
    ["Frequency", booking.frequency], ["Received", formatDate(booking.createdAt)],
  ];

  return (
    <Modal title={`${booking.fullName} · ${booking.referenceNumber}`} onClose={onClose}>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge value={booking.status} />
        <a href={toTelHref(booking.phone)} className="btn-outline min-h-9 px-3 text-sm"><Phone className="h-4 w-4" aria-hidden />Call</a>
      </div>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="font-medium break-words">{v}</dd></div>)}
      </dl>
      {booking.additionalDetails && <div className="mt-4 rounded-xl bg-ivory p-4 text-sm whitespace-pre-line"><p className="mb-1 text-muted">Customer details</p>{booking.additionalDetails}</div>}

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" disabled={busy} className="btn-primary min-h-10 px-4 text-sm" onClick={() => save({ status: "Confirmed", confirmedDate: form.confirmedDate || booking.preferredDate.slice(0, 10), confirmedTime: form.confirmedTime || booking.preferredTime })}>Confirm</button>
        <button type="button" disabled={busy} className="btn-outline min-h-10 px-4 text-sm" onClick={() => save({ status: "Completed" })}>Mark Completed</button>
        <button type="button" disabled={busy} className="btn-outline min-h-10 px-4 text-sm" onClick={() => save({ status: "Cancelled" })}>Cancel Booking</button>
      </div>

      <div className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
        <Field label="Status">
          <select className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Confirmed / rescheduled date"><input type="date" className="field" value={form.confirmedDate} onChange={(e) => setForm({ ...form, confirmedDate: e.target.value })} /></Field>
        <Field label="Confirmed time"><input className="field" placeholder="e.g. 10:00 AM" value={form.confirmedTime} onChange={(e) => setForm({ ...form, confirmedTime: e.target.value })} /></Field>
        <Field label="Internal notes (never shown to customers)" className="sm:col-span-3"><textarea rows={4} className="field" value={form.adminNotes} onChange={(e) => setForm({ ...form, adminNotes: e.target.value })} /></Field>
      </div>
      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <button type="button" onClick={onDelete} className="btn min-h-11 border border-red-200 px-4 text-sm text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" aria-hidden />Delete</button>
        <button type="button" disabled={busy} onClick={() => save()} className="btn-primary min-h-11 px-5 text-sm">Save Changes</button>
      </div>
    </Modal>
  );
}
