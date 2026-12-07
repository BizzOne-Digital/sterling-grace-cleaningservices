"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { Logo } from "@/components/shared/logo";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
    }).catch(() => null);
    if (res?.ok) {
      router.replace("/admin/dashboard");
      router.refresh();
      return;
    }
    const body = await res?.json().catch(() => ({}));
    setError(body?.error || "Unable to sign in. Please try again.");
    setBusy(false);
  }

  return (
    <main id="main" className="flex min-h-dvh items-center justify-center bg-sage p-4">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-[22px] bg-white p-8 shadow-lift sm:p-10">
        <Logo className="mb-8" />
        <h1 className="flex items-center gap-2 text-2xl font-extrabold"><LockKeyhole className="h-6 w-6 text-emerald" aria-hidden />Admin Sign In</h1>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        <label className="mt-6 block"><span className="field-label">Email</span><input name="email" type="email" required autoComplete="username" className="field" /></label>
        <label className="mt-4 block"><span className="field-label">Password</span><input name="password" type="password" required autoComplete="current-password" className="field" /></label>
        <button type="submit" disabled={busy} className="btn-primary mt-7 w-full">{busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}{busy ? "Signing in..." : "Sign In"}</button>
      </form>
    </main>
  );
}
