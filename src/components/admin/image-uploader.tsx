"use client";

import { useId, useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { SafeImage } from "@/components/shared/safe-image";
import { useToast } from "@/components/admin/ui";
import type { UploadFolder } from "@/config/site";
import { cn } from "@/lib/utils";

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const TARGET_BYTES = 3.5 * 1024 * 1024; // stays under Vercel's 4.5MB request limit
const MAX_DIM = 2400;

/** Resize/compress large images in the browser before upload. GIFs are sent as-is. */
async function prepare(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_DIM / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= TARGET_BYTES) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const q of [0.86, 0.78, 0.68, 0.55]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", q));
    if (blob && blob.size <= TARGET_BYTES) return blob;
  }
  throw new Error("Image is too large even after compression");
}

/**
 * Reusable uploader. Calls onChange with the new URL; the parent saves it to content.
 * Uploads replaced before the parent saves are discarded server-side when unreferenced.
 */
export function ImageUploader({ value, onChange, folder = "pages", label = "Image" }: { value: string; onChange: (url: string) => void; folder?: UploadFolder; label?: string }) {
  const toast = useToast();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<string | null>(null); // uploaded in this session, not yet saved

  const discard = (url: string | null) => {
    if (url) fetch(`/api/upload?url=${encodeURIComponent(url)}`, { method: "DELETE" }).catch(() => {});
  };

  async function upload(file: File) {
    setError("");
    if (!ACCEPT.includes(file.type)) return setError("Please choose a JPEG, PNG, WebP or GIF image.");
    if (file.size > 8 * 1024 * 1024 && file.type === "image/gif") return setError("GIFs must be under 8MB.");
    setBusy(true);
    try {
      const blob = await prepare(file);
      const fd = new FormData();
      fd.append("file", blob, file.name);
      fd.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Upload failed");
      discard(pending.current);
      pending.current = body.url;
      onChange(body.url);
      toast("success", "Image uploaded. Remember to save your changes.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Upload failed";
      setError(msg);
      toast("error", msg);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="field-label">{label}</span>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) upload(f); }}
        className={cn("relative overflow-hidden rounded-xl border-2 border-dashed transition", drag ? "border-emerald bg-sage" : "border-line bg-ivory")}
      >
        {value ? (
          <div className="relative aspect-[16/9]">
            <SafeImage src={value} alt={`${label} preview`} fill sizes="400px" className="object-cover" />
          </div>
        ) : (
          <label htmlFor={inputId} className="flex aspect-[16/9] cursor-pointer flex-col items-center justify-center gap-2 p-4 text-center text-sm text-muted">
            <UploadCloud className="h-8 w-8 text-emerald" aria-hidden />
            Drag an image here or <span className="font-semibold text-emerald underline">browse</span>
            <span className="text-xs">JPEG, PNG, WebP or GIF. Up to 8MB.</span>
          </label>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80" role="status">
            <Loader2 className="h-7 w-7 animate-spin text-forest" aria-hidden /><span className="sr-only">Uploading</span>
          </div>
        )}
      </div>
      <input ref={inputRef} id={inputId} type="file" accept={ACCEPT.join(",")} className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="btn-outline min-h-10 px-3 text-sm">
          {value ? <RefreshCw className="h-4 w-4" aria-hidden /> : <ImagePlus className="h-4 w-4" aria-hidden />}
          {value ? "Replace" : "Upload"}
        </button>
        {value && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (pending.current === value) { discard(value); pending.current = null; }
              onChange("");
            }}
            className="btn min-h-10 border border-red-200 px-3 text-sm text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden /> Remove
          </button>
        )}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
