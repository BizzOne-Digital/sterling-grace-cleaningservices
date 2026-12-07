import Link from "next/link";
import { Home, Search } from "lucide-react";
import { Logo } from "@/components/shared/logo";

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 flex-col items-center justify-center bg-sage/50 px-6 py-24 text-center">
      <Link href="/" aria-label="Home"><Logo /></Link>
      <p className="mt-12 font-heading text-[clamp(4rem,12vw,8rem)] leading-none font-extrabold text-forest">404</p>
      <h1 className="mt-4 text-3xl font-extrabold">This page could not be found</h1>
      <p className="mt-3 max-w-md text-muted">The page may have moved, or the link may be incorrect. Let us help you find your way.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-primary"><Home className="h-5 w-5" aria-hidden />Back to Home</Link>
        <Link href="/services" className="btn-outline"><Search className="h-5 w-5" aria-hidden />View Services</Link>
      </div>
    </main>
  );
}
