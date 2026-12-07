import { connectDB } from "@/lib/db";
import { isAllowedFolder, isValidStoredFilename } from "@/lib/uploads";
import { StoredUpload } from "@/models";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ folder: string; filename: string }> };

const notFound = () => new Response("Not found", { status: 404, headers: { "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" } });

export async function GET(_req: Request, { params }: Ctx) {
  const { folder, filename } = await params;
  // Whitelisted folder + strict UUID filename: rejects traversal, slashes and odd names.
  if (!isAllowedFolder(folder) || !isValidStoredFilename(filename)) return notFound();
  try {
    await connectDB();
    const doc = await StoredUpload.findOne({ folder, filename }).select("+data mimeType size").lean();
    if (!doc?.data) return notFound();
    const data = doc.data as unknown as { buffer?: ArrayBuffer } & Uint8Array;
    const bytes = data instanceof Uint8Array ? data : new Uint8Array((data as { buffer: ArrayBuffer }).buffer);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
      },
    });
  } catch {
    return notFound();
  }
}
