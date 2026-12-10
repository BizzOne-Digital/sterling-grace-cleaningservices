"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Menu, Phone, X } from "lucide-react";
import { NAV_LINKS } from "@/config/site";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

export function Header({ phone, phoneHref }: { phone: string; phoneHref: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close on route change.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && drawerRef.current) {
        const items = drawerRef.current.querySelectorAll<HTMLElement>("a,button");
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow] duration-300",
        scrolled ? "bg-ivory/95 shadow-[0_6px_24px_-12px_rgb(7_61_38/0.25)] backdrop-blur" : "bg-ivory/80",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className={cn("container-x relative flex items-center justify-center gap-6 py-3 transition-[height] duration-300 sm:justify-between sm:py-0", scrolled ? "sm:h-[78px]" : "sm:h-[84px] lg:h-[96px]")}>
        <Link href="/" aria-label="Sterling Grace Cleaning Services, home" className="shrink-0">
          <Logo stacked priority className="sm:hidden" />
          <Logo priority className="hidden sm:inline-flex" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7 xl:gap-9">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="nav-link" aria-current={isActive(l.href) ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2 sm:static sm:translate-y-0">
          <Link href="/booking" className="btn-primary hidden sm:inline-flex">
            <CalendarDays className="h-[18px] w-[18px]" aria-hidden />
            Book Appointment
          </Link>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl text-forest hover:bg-sage lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 top-0 z-40 bg-deep/40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.div
              id="mobile-nav"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col bg-ivory p-6 shadow-2xl lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-8 flex items-center justify-between">
                <Logo compact />
                <button type="button" onClick={() => setOpen(false)} className="inline-flex h-12 w-12 items-center justify-center rounded-xl text-forest hover:bg-sage" aria-label="Close menu">
                  <X className="h-6 w-6" />
                </button>
              </div>
              <nav aria-label="Mobile">
                <ul className="space-y-1">
                  {NAV_LINKS.map((l, i) => (
                    <motion.li key={l.href} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                      <Link
                        href={l.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(l.href) ? "page" : undefined}
                        className={cn("flex min-h-12 items-center rounded-xl px-4 font-heading text-lg font-semibold", isActive(l.href) ? "bg-sage text-emerald" : "text-ink hover:bg-sage")}
                      >
                        {l.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div className="mt-auto space-y-3 pt-8">
                <Link href="/booking" onClick={() => setOpen(false)} className="btn-primary w-full">
                  <CalendarDays className="h-5 w-5" aria-hidden /> Book Appointment
                </Link>
                <a href={phoneHref} className="btn-outline w-full">
                  <Phone className="h-5 w-5" aria-hidden /> Call {phone}
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
