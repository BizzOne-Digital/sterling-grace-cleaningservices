import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { fieldErrors } from "@/lib/validation";

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

export const fail = (error: string, status = 400, extra?: Record<string, unknown>) => json({ error, ...extra }, status);

type Parsed<T> = { ok: true; data: T } | { ok: false; error: Response };

export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<Parsed<T>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { ok: false, error: fail("Invalid request body") };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { ok: false, error: fail("Please check the highlighted fields", 422, { fields: fieldErrors(parsed.error) }) };
  return { ok: true, data: parsed.data };
}

/** Wraps a handler so unexpected errors never leak stack traces. */
export function safe<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      console.error("[api]", e instanceof Error ? e.message : e);
      const msg = e instanceof Error && e.message === "Database is not configured" ? "Service temporarily unavailable" : "Something went wrong. Please try again.";
      return fail(msg, 500);
    }
  };
}

export const isObjectId = (id: string) => /^[a-f0-9]{24}$/i.test(id);
