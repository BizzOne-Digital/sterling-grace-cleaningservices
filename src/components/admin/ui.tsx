"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- API helper ---------- */
export async function api<T = Record<string, unknown>>(url: string, init?: RequestInit & { json?: unknown }) {
  const res = await fetch(url, {
    ...init,
    headers: init?.json !== undefined ? { "Content-Type": "application/json", ...init?.headers } : init?.headers,
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
    cache: "no-store",
  });
  if (res.status === 401) {
    window.location.replace("/admin/login"); // full reload clears stale client state
    throw new Error("Session expired");
  }
  const body = (await res.json().catch(() => ({}))) as T & { error?: string; fields?: Record<string, string> };
  if (!res.ok) {
    const detail = body.fields ? ` (${Object.entries(body.fields).map(([k, v]) => `${k}: ${v}`).join("; ")})` : "";
    throw new Error((body.error || "Request failed") + detail);
  }
  return body;
}

/* ---------- Toasts ---------- */
type Toast = { id: number; type: "success" | "error"; msg: string };
const ToastCtx = createContext<(type: Toast["type"], msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((type: Toast["type"], msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, type, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed right-4 bottom-4 z-[80] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role={t.type === "error" ? "alert" : "status"} className={cn("flex items-start gap-3 rounded-xl px-4 py-3 text-sm text-white shadow-lift", t.type === "success" ? "bg-forest" : "bg-red-700")}>
            {t.type === "success" ? <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> : <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />}
            <span className="flex-1">{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Confirm dialog ---------- */
export function useConfirm() {
  const [state, setState] = useState<{ title: string; body: string; resolve: (v: boolean) => void } | null>(null);
  const confirm = (title: string, body: string) => new Promise<boolean>((resolve) => setState({ title, body, resolve }));
  const close = (v: boolean) => {
    state?.resolve(v);
    setState(null);
  };
  const dialog = state ? (
    <Modal title={state.title} onClose={() => close(false)} size="sm">
      <p className="text-muted">{state.body}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-outline min-h-11 px-4" onClick={() => close(false)}>Cancel</button>
        <button type="button" className="btn min-h-11 bg-red-700 px-4 text-white hover:bg-red-800" onClick={() => close(true)}>Delete</button>
      </div>
    </Modal>
  ) : null;
  return { confirm, dialog };
}

/* ---------- Modal ---------- */
export function Modal({ title, onClose, children, size = "lg" }: { title: string; onClose: () => void; children: React.ReactNode; size?: "sm" | "lg" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input,select,textarea,button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-deep/50 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={cn("max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl", size === "sm" ? "sm:max-w-md" : "sm:max-w-3xl")}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-sage" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Small building blocks ---------- */
export function PageTitle({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-muted" role="status">
      <Loader2 className="h-6 w-6 animate-spin" aria-hidden /> {label}...
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center text-muted">{children}</div>;
}

const badgeColors: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-900",
  Confirmed: "bg-emerald-100 text-emerald-900",
  Rescheduled: "bg-sky-100 text-sky-900",
  Completed: "bg-forest text-white",
  Cancelled: "bg-zinc-200 text-zinc-700",
  pending: "bg-amber-100 text-amber-900",
  approved: "bg-emerald-100 text-emerald-900",
  rejected: "bg-zinc-200 text-zinc-700",
  unread: "bg-amber-100 text-amber-900",
  read: "bg-sky-100 text-sky-900",
  resolved: "bg-emerald-100 text-emerald-900",
};
export function Badge({ value }: { value: string }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize", badgeColors[value] ?? "bg-sage text-forest")}>{value}</span>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-3">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn("relative h-6 w-11 rounded-full transition", checked ? "bg-emerald" : "bg-zinc-300")}>
        <span className={cn("absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition", checked && "translate-x-5")} />
      </button>
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-5 flex items-center justify-end gap-2" aria-label="Pagination">
      <button type="button" className="btn-outline min-h-10 px-4 text-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span className="text-sm text-muted">Page {page} of {pages}</span>
      <button type="button" className="btn-outline min-h-10 px-4 text-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </nav>
  );
}
