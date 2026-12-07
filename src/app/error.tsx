"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="text-3xl font-extrabold">Something went wrong</h1>
      <p className="mt-3 max-w-md text-muted">An unexpected error occurred. Please try again. If the problem continues, call us at (501) 467-1479.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={reset} className="btn-primary"><RotateCcw className="h-5 w-5" aria-hidden />Try Again</button>
        <Link href="/" className="btn-outline">Back to Home</Link>
      </div>
    </main>
  );
}
