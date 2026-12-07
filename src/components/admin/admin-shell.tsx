"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, ExternalLink, Images, LayoutDashboard, LogOut, Mail, Menu, MessageSquareQuote, Settings, Sparkles, FileText, UserCog, X } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ToastProvider } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/admin/services", label: "Services", icon: Sparkles },
  { href: "/admin/content", label: "Website Content", icon: FileText },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/inquiries", label: "Contact Inquiries", icon: Mail },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
  { href: "/admin/account", label: "Account Settings", icon: UserCog },
];

export function AdminShell({ name, children }: { name: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    setLeaving(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  }

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <ul className="space-y-1">
        {links.map((l) => {
          const active = pathname.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition", active ? "bg-white/12 text-white" : "text-white/75 hover:bg-white/8 hover:text-white")}>
                <l.icon className={cn("h-5 w-5", active && "text-leaf")} aria-hidden />
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <Link href="/" target="_blank" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] text-white/75 hover:bg-white/8 hover:text-white">
          <ExternalLink className="h-5 w-5" aria-hidden /> View Website
        </Link>
        <button type="button" onClick={logout} disabled={leaving} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[15px] text-white/75 hover:bg-white/8 hover:text-white">
          <LogOut className="h-5 w-5" aria-hidden /> {leaving ? "Signing out..." : "Logout"}
        </button>
      </div>
    </nav>
  );

  return (
    <ToastProvider>
      <div className="flex min-h-dvh bg-[#F4F7F3]">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-deep p-5 lg:flex">
          <Link href="/admin/dashboard" className="mb-8"><Logo variant="white" className="[&_svg]:h-10 [&_span:first-child]:text-lg" /></Link>
          {nav}
        </aside>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-deep/50" onClick={() => setOpen(false)} aria-hidden />
            <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-deep p-5" role="dialog" aria-modal="true" aria-label="Admin menu">
              <button type="button" onClick={() => setOpen(false)} className="mb-6 ml-auto flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10" aria-label="Close menu"><X className="h-6 w-6" /></button>
              {nav}
            </aside>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-8">
            <button type="button" onClick={() => setOpen(true)} className="flex h-11 w-11 items-center justify-center rounded-lg text-forest hover:bg-sage lg:hidden" aria-label="Open menu"><Menu className="h-6 w-6" /></button>
            <p className="ml-auto text-sm text-muted">Signed in as <span className="font-semibold text-ink">{name}</span></p>
          </header>
          <main id="main" className="flex-1 p-4 sm:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
