import Link from "next/link";
import { CalendarCheck, CalendarClock, CheckCheck, ClipboardList, Mail, MessageSquareQuote } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Booking, ContactInquiry, Testimonial } from "@/models";
import { formatDate } from "@/lib/utils";

async function getStats() {
  await connectDB();
  const [total, pending, confirmed, completed, unread, reviews, recent] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: "Pending" }),
    Booking.countDocuments({ status: "Confirmed" }),
    Booking.countDocuments({ status: "Completed" }),
    ContactInquiry.countDocuments({ status: "unread" }),
    Testimonial.countDocuments({ status: "pending" }),
    Booking.find().sort({ createdAt: -1 }).limit(6).select("referenceNumber fullName service preferredDate status").lean(),
  ]);
  return { total, pending, confirmed, completed, unread, reviews, recent };
}

export default async function Dashboard() {
  const s = await getStats();
  const cards = [
    { label: "Total appointment requests", value: s.total, icon: ClipboardList, href: "/admin/bookings" },
    { label: "Pending bookings", value: s.pending, icon: CalendarClock, href: "/admin/bookings?status=Pending", warn: s.pending > 0 },
    { label: "Confirmed bookings", value: s.confirmed, icon: CalendarCheck, href: "/admin/bookings?status=Confirmed" },
    { label: "Completed bookings", value: s.completed, icon: CheckCheck, href: "/admin/bookings?status=Completed" },
    { label: "Unread contact inquiries", value: s.unread, icon: Mail, href: "/admin/inquiries", warn: s.unread > 0 },
    { label: "Pending testimonials", value: s.reviews, icon: MessageSquareQuote, href: "/admin/testimonials", warn: s.reviews > 0 },
  ];
  return (
    <>
      <h1 className="mb-6 text-2xl font-extrabold sm:text-3xl">Dashboard</h1>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition hover:shadow-soft">
              <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.warn ? "bg-amber-100 text-amber-800" : "bg-sage text-forest"}`}><c.icon className="h-6 w-6" aria-hidden /></span>
              <span>
                <span className="block font-heading text-3xl font-extrabold text-forest">{c.value}</span>
                <span className="text-sm text-muted">{c.label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-8 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-extrabold">Latest Requests</h2><Link href="/admin/bookings" className="text-sm font-semibold text-emerald">View all</Link></div>
        {s.recent.length === 0 ? <p className="text-muted">No appointment requests yet.</p> : (
          <ul className="divide-y divide-line">
            {s.recent.map((b) => (
              <li key={String(b._id)} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span><span className="font-semibold">{b.fullName}</span> <span className="text-muted">&middot; {b.service}</span></span>
                <span className="text-muted">{formatDate(b.preferredDate)} &middot; {b.referenceNumber} &middot; <span className="font-semibold text-ink">{b.status}</span></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
