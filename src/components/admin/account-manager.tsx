"use client";

import { useState } from "react";
import { Field, PageTitle, api, useToast } from "@/components/admin/ui";

export function AccountManager() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return toast("error", "New passwords do not match");
    setBusy(true);
    try {
      await api("/api/auth/password", { method: "POST", json: { currentPassword: form.currentPassword, newPassword: form.newPassword } });
      toast("success", "Password changed. Other sessions have been signed out.");
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) { toast("error", (err as Error).message); }
    setBusy(false);
  }

  return (
    <>
      <PageTitle title="Account Settings" />
      <form onSubmit={save} className="max-w-lg space-y-4 rounded-2xl border border-line bg-white p-6 sm:p-8">
        <h2 className="text-lg font-extrabold">Change Password</h2>
        <Field label="Current password"><input type="password" required autoComplete="current-password" className="field" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} /></Field>
        <Field label="New password (min. 10 characters)"><input type="password" required minLength={10} autoComplete="new-password" className="field" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} /></Field>
        <Field label="Confirm new password"><input type="password" required minLength={10} autoComplete="new-password" className="field" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} /></Field>
        <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Saving..." : "Update Password"}</button>
      </form>
    </>
  );
}
